import type { ReplayFrame } from "@/lib/http/replay-contracts";
import type { ReplayData } from "@/lib/http/share-contracts";
import { sharedReplaySchema } from "@/lib/http/share-contracts";
import { board, names } from "./seat-preview";

type FramePlayer = ReplayFrame["players"][number];
const holding = ["As", "Ah"];
const opponent = ["Js", "Jh"];

const maya: FramePlayer = { seat: 0, stack: 2450, bet: 50, folded: false, allIn: false, cards: holding };
const rin: FramePlayer = { seat: 1, stack: 2400, bet: 100, folded: false, allIn: false, cards: null };

const start: ReplayFrame = {
  kind: "start", street: "preflop", board: [], pot: 150, nextActorSeat: 0,
  action: null, players: [maya, rin],
};
const matched = [{ ...maya, stack: 2400, bet: 100 }, rin];
const call: ReplayFrame = {
  ...start, kind: "action", pot: 200, nextActorSeat: 1, players: matched,
  action: { sequence: 1, actorSeat: 0, type: "call", amount: 50 },
};
const checked: ReplayFrame = {
  ...call, nextActorSeat: null, action: { sequence: 2, actorSeat: 1, type: "check", amount: null },
};

const streets = ["flop", "turn", "river"] as const;
function deal(players: readonly FramePlayer[], pot: number, cards = board): ReplayFrame[] {
  return streets.map((street, i) => ({
    kind: "street", street, pot, board: cards.slice(0, i + 3), action: null,
    nextActorSeat: players.some(player => player.allIn) ? null : 1,
    players: players.map(player => ({ ...player, bet: 0 })),
  }));
}

const runout = deal(matched, 200);
function result(phase: ReplayFrame, players: readonly FramePlayer[]): ReplayFrame {
  return { ...phase, kind: "result", street: "complete", nextActorSeat: null, action: null, players };
}

const base = {
  bigBlind: 100, dealerSeat: 0, smallBlindSeat: 0, bigBlindSeat: 1,
  participants: [{ seat: 0, name: names[0], controller: "human" }, { seat: 1, name: names[1], controller: "bot" }],
} as const;

function fixture(replay: ReplayData): ReplayData {
  return sharedReplaySchema.parse({ schemaVersion: 1, replay }).replay;
}

export const showdown = fixture({ ...base,
  frames: [start, call, checked, ...runout.flatMap((frame, i) => [
    frame,
    { ...frame, kind: "action" as const, nextActorSeat: 0, action: { sequence: 3 + i * 2, actorSeat: 1, type: "check" as const, amount: null } },
    { ...frame, kind: "action" as const, nextActorSeat: null, action: { sequence: 4 + i * 2, actorSeat: 0, type: "check" as const, amount: null } },
  ]), result(runout[2], [
    { ...runout[2].players[0], bestHand: "one-pair" },
    { ...runout[2].players[1], stack: 2600, cards: opponent, bestHand: "three-of-a-kind" },
  ])],
  pots: [{ amount: 200, awards: [{ seat: 1, amount: 200 }] }],
});

const fold: ReplayFrame = { ...start, kind: "action", nextActorSeat: null,
  action: { sequence: 1, actorSeat: 0, type: "fold", amount: null },
  players: [{ ...maya, folded: true }, rin],
};
export const foldEnding = fixture({ ...base,
  frames: [start, fold, { ...result(fold, [{ ...fold.players[0], bet: 0 }, { ...rin, stack: 2550, bet: 0 }]), pot: 100 }],
  pots: [{ amount: 100, awards: [{ seat: 1, amount: 100 }] }],
});

const stacks = [{ ...maya, stack: 0, bet: 2500, allIn: true }, { ...rin, stack: 0, bet: 2500, allIn: true }];
const allInRunout = deal(stacks, 5000);
export const allIn = fixture({ ...base, gameWinnerSeat: 1,
  frames: [
    start,
    { ...start, kind: "action", pot: 2600, nextActorSeat: 1, players: [stacks[0], rin],
      action: { sequence: 1, actorSeat: 0, type: "raise", amount: 2500 } },
    { ...start, kind: "action", pot: 5000, nextActorSeat: null, players: stacks,
      action: { sequence: 2, actorSeat: 1, type: "call", amount: 2400 } },
    ...allInRunout,
    result(allInRunout[2], [
      { ...allInRunout[2].players[0], bestHand: "one-pair" },
      { ...allInRunout[2].players[1], stack: 5000, cards: opponent, bestHand: "three-of-a-kind" },
    ]),
  ],
  pots: [{ amount: 5000, awards: [{ seat: 1, amount: 5000 }] }],
});

const splitBoard = ["As", "Kd", "Qh", "Jc", "Ts"];
export const splitPot = fixture({ ...base,
  frames: [{ ...start, players: [{ ...maya, cards: ["2c", "3d"] }, rin] }, { ...showdown.frames.at(-1)!, board: splitBoard, players: [
    { ...maya, cards: ["2c", "3d"], stack: 2500, bet: 0, bestHand: "straight" },
    { ...rin, cards: ["4c", "5d"], stack: 2500, bet: 0, bestHand: "straight" },
  ] }],
  pots: [{ amount: 200, awards: [{ seat: 0, amount: 100 }, { seat: 1, amount: 100 }] }],
});

const jules: FramePlayer = { seat: 2, stack: 1800, bet: 0, folded: false, allIn: true, cards: opponent, bestHand: "three-of-a-kind" };
export const sidePots = fixture({ ...base,
  participants: [...base.participants, { seat: 2, name: names[2], controller: "human" }],
  frames: [{ ...start, players: [maya, rin, { ...jules, bestHand: undefined, cards: null, allIn: false, stack: 600 }] },
    { ...showdown.frames.at(-1)!, pot: 2600, players: [
      { ...maya, stack: 1500, bet: 0, bestHand: "one-pair" },
      { ...rin, stack: 2300, bet: 0, cards: ["9s", "9h"], bestHand: "three-of-a-kind" }, jules,
    ] }],
  pots: [{ amount: 1800, awards: [{ seat: 2, amount: 1800 }] },
    { amount: 800, awards: [{ seat: 1, amount: 800 }] }],
});
