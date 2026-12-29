import type { Meta, StoryObj } from "@storybook/react-vite";
import { PokerTable } from "@/components/poker/PokerTable";
import { ReplayViewer } from "@/components/poker/ReplayViewer";
import type { Game, PublicPokerPlayer } from "@/components/poker/types";
import { player } from "./seat-preview";
import { showdown } from "./table-fixtures";

const meta = { title: "Replay/Live and replay comparison" } satisfies Meta;
export default meta;

const start = showdown.frames[0];
const players: PublicPokerPlayer[] = start.players.map((framePlayer, index) => {
  const participant = showdown.participants[index];
  return {
    ...player(framePlayer.seat, {
      name: participant.name, stack: framePlayer.stack, committedStreet: framePlayer.bet,
      holeCards: framePlayer.cards,
    }),
    controller: participant.controller ?? "human",
    id: String(framePlayer.seat), playerToken: null, isHost: false, bot: null,
    aiDifficulty: null, botProfileId: null, winningHand: null, cardsRevealed: false,
  };
});

const game: Game = {
  id: "gallery", status: "playing", version: 1, viewerIsHost: false,
  poker: {
    viewerHandResult: null, humanTurnSeconds: null, seatCount: 2, startingStack: 2500,
    handNumber: 1, smallBlind: 50, bigBlind: 100, street: start.street,
    dealerSeat: showdown.dealerSeat, smallBlindSeat: showdown.smallBlindSeat, bigBlindSeat: showdown.bigBlindSeat,
    currentActorId: "0", communityCards: start.board, pot: start.pot,
    completionReason: null, winnerIds: [], winnerAmounts: {}, botsShowUncontestedWins: false,
    legalActions: [], players,
  },
};

export const EquivalentFrame: StoryObj = {
  render: () => <>
    <section aria-label="Live">
      <PokerTable game={game} linearSeats={players} seatRows={{ top: [], bottom: [] }}
        human={players[0]} viewerToken={null} isSpectator canStartNextHand={false}
        creatingQuickPlay={false} quickPlayCreationError={false} onNewQuickPlay={() => {}}
        isHumanTurn={false} sizedAction={undefined} amount="" loading={false}
        setAmount={() => {}} onClaimFirstOpenSeat={() => {}} onStandUp={() => {}}
        onSubmitAction={() => {}} onBeginNextHand={() => {}} onRevealCards={() => {}}
        feedCollapsed onToggleFeed={() => {}} latestActions={{}} />
    </section>
    <section className="comparison-replay" aria-label="Replay">
      <ReplayViewer replay={showdown} viewer={{ seat: 0, handCategories: [] }} />
    </section>
  </>,
};
