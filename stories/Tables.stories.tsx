import type { Meta, StoryObj } from "@storybook/react-vite";
import { TableSurface } from "@/components/poker/TableSurface";
import { board, player } from "./seat-preview";

type TableArgs = { count: number; street: "preflop" | "flop" | "turn" | "river" | "complete"; name: string; stack: number };

const meta = { title: "Tables",
  args: { count: 6, street: "flop", name: "Maya", stack: 2500 },
  argTypes: {
    count: { control: "select", options: [2, 3, 4, 5, 6] },
    street: { control: "select", options: ["preflop", "flop", "turn", "river", "complete"] },
    stack: { control: { type: "number", min: 0, step: 50 } },
  },
  render: ({ count, street, name, stack }) => {
    const complete = street === "complete";
    const preflop = street === "preflop";
    return <TableSurface board={board.slice(0, { preflop: 0, flop: 3, turn: 4, river: 5, complete: 5 }[street])}
      pot={preflop ? 150 : 600} bigBlind={100} viewerSeat={0}
      dealerSeat={0} smallBlindSeat={count === 2 ? 0 : 1} bigBlindSeat={count === 2 ? 1 : 2}
      handActive={!complete} seats={Array.from({ length: count }, (_, seat) => ({
        player: player(seat, seat === 0 ? {
          name, stack, holeCards: ["Ac", "Ah"], currentHandCategory: preflop ? null : "one-pair",
          bestHand: complete ? "one-pair" : null,
        } : {
          controller: seat % 2 ? "bot" : "human", status: seat % 2 ? "bot" : "claimed", folded: complete,
        }),
        active: !complete && seat === 0, latestAction: null, winner: complete && seat === 0,
        winnerAmount: complete && seat === 0 ? 600 : null, gameWinner: false,
      }))} />;
  },
} satisfies Meta<TableArgs>;
export default meta;
type Story = StoryObj<TableArgs>;

export const TwoPlayers: Story = { args: { count: 2 } };
export const ThreePlayers: Story = { args: { count: 3 } };
export const FourPlayers: Story = { args: { count: 4 } };
export const FivePlayers: Story = { args: { count: 5 } };
export const SixPlayers: Story = { args: { count: 6 } };
export const Preflop: Story = { args: { street: "preflop" } };
export const Flop: Story = { args: { street: "flop" } };
export const Turn: Story = { args: { street: "turn" } };
export const River: Story = { args: { street: "river" } };
export const CompletedHand: Story = { args: { street: "complete" } };
