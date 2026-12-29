import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReplayViewer } from "@/components/poker/ReplayViewer";
import { allIn, foldEnding, showdown, sidePots } from "./table-fixtures";

const meta = { title: "Replay", component: ReplayViewer, args: { keyboardScope: "page" },
  argTypes: { replay: { control: false }, viewer: { control: false } },
} satisfies Meta<typeof ReplayViewer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const InteractivePlayback: Story = {
  args: { replay: showdown, viewer: {
    seat: 0,
    handCategories: showdown.frames.map(frame => frame.board.length && frame.kind !== "result" ? "one-pair" : null),
  } },
};
export const AllInRunout: Story = { name: "All-in runout", args: { replay: allIn } };
export const FoldEnding: Story = { args: { replay: foldEnding } };
export const Showdown: Story = { args: { replay: showdown } };
const historicalViewer = {
  ...showdown,
  participants: showdown.participants.map(participant => ({ ...participant, controller: "human" as const })),
  frames: showdown.frames.map(frame => ({ ...frame, players: frame.players.map(player => ({
    ...player, cards: player.seat === 1 ? ["Js", "Jh"] : frame.kind === "result" ? player.cards : null,
  })) })),
};

export const HistoricalViewer: Story = {
  args: { replay: historicalViewer, viewer: {
    seat: 1,
    handCategories: historicalViewer.frames.map(frame =>
      frame.board.length && frame.kind !== "result" ? "three-of-a-kind" : null),
  } },
};
export const LegacySharedLink: Story = { args: { replay: {
  ...foldEnding,
  bigBlind: undefined,
  participants: foldEnding.participants.map(({ seat, name }) => ({ seat, name })),
} } };
export const SidePotPlayback: Story = { args: { replay: sidePots } };
