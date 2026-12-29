import "server-only";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import { findGameWinnerId } from "./table-winner";
import { evaluateVisibleCards, pokerEngineAdapter as engine } from "./adapter";
import { parseBotHandContext } from "@/lib/supabase/bot-context-parser";
import { replayResponseSchema, type HandReplay, type ReplayFrame, type ReplayUnavailableCode } from "@/lib/http/replay-contracts";

export class ReplayOutcome extends Error {
  constructor(readonly code: ReplayUnavailableCode) { super(code); }
}
const recordSchema = z.object({ gameId: z.uuid(), handNumber: z.number().int().positive(), status: z.enum(["playing", "complete", "error"]),
  initialState: z.unknown(), finalState: z.unknown(), revealedIds: z.array(z.string()),
  actions: z.array(z.object({ sequence: z.number().int().positive(), street: z.string(), actorSeat: z.number().int(),
    action: z.string(), amount: z.number().int().nonnegative().nullable(), stateBefore: z.unknown() })),
});

/** The read dependency returns a single statement snapshot; no current assignments participate. */
export function reconstructHandReplay(raw: unknown, gameId: string, handNumber: number) {
  if (raw === null) throw new ReplayOutcome("REPLAY_MISSING");
  try {
    const row = recordSchema.parse(raw);
    if (row.gameId !== gameId || row.handNumber !== handNumber) throw new Error();
    if (row.status === "playing") throw new ReplayOutcome("REPLAY_UNFINISHED");
    if (row.status !== "complete") throw new Error();
    const history = parseBotHandContext({ ...row, version: 0 });
    if (!history.initialState || !history.finalState) throw new Error();
    const initial = history.initialState;
    const final = history.finalState;
    const start = engine.decisionView(initial);
    if (start.handNumber !== handNumber || start.street !== "preflop" ||
        engine.snapshot(final).handNumber !== handNumber || engine.snapshot(final).street !== "complete") throw new Error();
    if (!isDeepStrictEqual(engine.replayStart(initial).engineState, initial.engineState)) throw new Error();
    const participants = start.players.map(p => {
      const config = initial.config.players.find(c => c.id === p.id && c.seat === p.seat);
      if (!config) throw new Error();
      return { seat: p.seat, name: config.name, controller: config.controller === "human" ? "human" : "bot" };
    });
    const frames: ReplayFrame[] = [{ kind: "start", street: start.street, board: start.communityCards, pot: start.pot,
      nextActorSeat: start.currentActorSeat, action: null, players: start.players.map(p => ({ seat: p.seat, stack: p.stack,
        bet: p.committedStreet, folded: p.folded, allIn: p.allIn, cards: null })) }];
    const leavingByFrame: ReadonlySet<string>[] = [new Set()];
    let state = initial;
    for (const [index, item] of history.actions.entries()) {
      const persisted = row.actions[index];
      if (item.sequence !== index + 1 || !item.stateBefore || !item.action ||
          !isDeepStrictEqual(state.engineState, item.stateBefore.engineState)) throw new Error();
      const view = engine.decisionView(item.stateBefore);
      const actor = view.players.find(p => p.seat === view.currentActorSeat);
      if (!actor || actor.seat !== persisted.actorSeat || view.street !== persisted.street ||
          !start.players.some(p => p.id === actor.id && p.seat === actor.seat)) throw new Error();
      // Ownership/name changes in later config never affect historical projection.
      const transition = engine.replayTransition(item.stateBefore, actor.id, item.action);
      const action = { sequence: item.sequence, actorSeat: actor.seat, type: item.action.type,
        amount: item.action.type === "call" ? engine.getLegalActions(item.stateBefore).find(a => a.type === "call")?.amount ?? null : "amount" in item.action ? item.action.amount ?? null : null };
      const leaving = new Set(item.stateBefore.config.players.filter(p => p.leaving).map(p => p.id));
      for (const frame of transition.frames) {
        frames.push({ ...frame, action: frame.kind === "action" ? action : null,
          players: frame.players.map(p => ({ seat: p.seat, stack: p.stack, bet: p.bet, folded: p.folded, allIn: p.allIn, cards: null })) });
        leavingByFrame.push(leaving);
      }
      state = transition.after;
    }
    if (!isDeepStrictEqual(state.engineState, final.engineState)) throw new Error();
    const publicFinal = engine.publicProjection({ ...final, config: initial.config }, null, row.revealedIds);
    const end = engine.decisionView(final);
    frames.push({ kind: "result", street: "complete", board: publicFinal.communityCards, pot: publicFinal.pot,
      nextActorSeat: null, action: null, players: start.players.map(p => {
        const numeric = end.players.find(e => e.id === p.id && e.seat === p.seat);
        const visible = publicFinal.players.find(e => e.id === p.id && e.seat === p.seat);
        if (!numeric || !visible) throw new Error();
        return { seat: p.seat, stack: numeric.stack, bet: numeric.committedStreet,
          folded: numeric.folded, allIn: numeric.allIn, cards: visible.holeCards,
          ...(visible.holeCards && visible.bestHand ? { bestHand: visible.bestHand } : {}) };
      }) });
    const finalAssignments = engine.publicProjection(final, null);
    const winnerId = findGameWinnerId(finalAssignments.players, finalAssignments.street);
    const gameWinnerSeat = start.players.find(p => p.id === winnerId)?.seat;
    const replay = replayResponseSchema.parse({ replay: { gameId, handNumber, bigBlind: initial.config.bigBlind, dealerSeat: start.buttonSeat,
      smallBlindSeat: start.smallBlindSeat, bigBlindSeat: start.bigBlindSeat, participants, frames, ...(gameWinnerSeat === undefined ? {} : { gameWinnerSeat }), pots: engine.replayPots(final) } }).replay;
    const holdings = start.players.map(p => {
      const config = initial.config.players.find(c => c.id === p.id && c.seat === p.seat)!;
      const cards = [...engine.heroCards(initial, p.id)];
      if (cards.length !== 2) throw new Error();
      return { id: p.id, seat: p.seat, controller: config.controller, token: config.playerToken, cards };
    });
    return { replay, holdings, leavingByFrame };
  } catch (error) {
    if (error instanceof ReplayOutcome) throw error;
    throw new ReplayOutcome("REPLAY_UNAVAILABLE");
  }
}

/** Only this projection gives an in-game viewer their own cards before settlement. */
export function projectHandReplay(source: ReturnType<typeof reconstructHandReplay>, token: string | null): HandReplay {
  const owners = source.holdings.filter(p => token !== null && p.controller === "human" && p.token === token);
  if (owners.length > 1) throw new ReplayOutcome("REPLAY_UNAVAILABLE");
  const owner = owners[0];
  if (!owner) return source.replay;
  const handCategories = source.replay.frames.map((frame, index) => {
    const player = frame.players.find(p => p.seat === owner.seat);
    return frame.street !== "complete" && frame.board.length >= 3 && player && !player.folded &&
      !source.leavingByFrame[index]?.has(owner.id)
      ? evaluateVisibleCards(owner.cards, frame.board).category : null;
  });
  return replayResponseSchema.parse({ replay: { ...source.replay, viewer: { seat: owner.seat, handCategories },
    frames: source.replay.frames.map(frame => ({ ...frame,
      players: frame.players.map(p => ({ ...p, cards: p.seat === owner.seat ? owner.cards : p.cards })),
    })) } }).replay;
}
export async function getHandReplay(read: () => Promise<unknown>, gameId: string, handNumber: number, token: string | null): Promise<HandReplay> {
  return projectHandReplay(reconstructHandReplay(await read(), gameId, handNumber), token);
}
