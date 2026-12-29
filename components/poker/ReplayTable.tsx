import type { HandReplay } from "@/lib/http/replay-contracts";
import type { ReplayData } from "@/lib/http/share-contracts";
import type { LatestPlayerAction } from "./types";
import { TableSurface } from "./TableSurface";

export function ReplayTable({ replay, viewer, index, showCurrentHand }: {
  replay: ReplayData;
  viewer?: HandReplay["viewer"];
  index: number;
  showCurrentHand?: boolean;
}) {
  const frame = replay.frames[index];
  const handActive = frame.kind !== "result";
  const actions = new Map<number, LatestPlayerAction>();
  if (handActive) {
    for (let step = index; step >= 0 && replay.frames[step].street === frame.street; step--) {
      const action = replay.frames[step].action;
      if (action && !actions.has(action.actorSeat)) {
        actions.set(action.actorSeat, { action: action.type, amount: action.amount });
      }
    }
  }

  return <TableSurface board={frame.board} pot={frame.pot} bigBlind={replay.bigBlind}
    viewerSeat={viewer?.seat} dealerSeat={replay.dealerSeat}
    smallBlindSeat={replay.smallBlindSeat} bigBlindSeat={replay.bigBlindSeat}
    handActive={handActive} showCurrentHand={showCurrentHand}
    seats={frame.players.map(player => {
      const participant = replay.participants.find(p => p.seat === player.seat);
      const awardBreakdown = handActive ? [] : replay.pots.flatMap((pot, index) => pot.awards
        .filter(award => award.seat === player.seat && award.amount > 0)
        .map(award => ({ pot: index + 1, amount: award.amount })));
      const winnerAmount = awardBreakdown.reduce((total, award) => total + award.amount, 0);
      return {
        player: {
          seat: player.seat,
          name: participant?.name ?? "",
          controller: participant?.controller,
          status: participant?.controller === "bot" ? "bot" : "claimed",
          inHand: true,
          leaving: false,
          folded: player.folded,
          allIn: player.allIn,
          stack: player.stack,
          committedStreet: player.bet,
          holeCards: player.cards,
          bestHand: player.bestHand ?? null,
          currentHandCategory: player.seat === viewer?.seat ? viewer.handCategories[index] ?? null : null,
        },
        active: player.seat === frame.nextActorSeat,
        latestAction: actions.get(player.seat) ?? null,
        winner: winnerAmount > 0,
        winnerAmount: winnerAmount || null,
        awardBreakdown,
        gameWinner: !handActive && player.seat === replay.gameWinnerSeat,
      };
    })}
  />;
}
