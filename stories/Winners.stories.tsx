import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReplayTable } from "@/components/poker/ReplayTable";
import { allIn, showdown, sidePots, splitPot } from "./table-fixtures";

const meta = { title: "Winners", component: ReplayTable,
  argTypes: { replay: { control: false }, viewer: { control: false } },
} satisfies Meta<typeof ReplayTable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PotWinner: Story = { args: { replay: showdown, index: showdown.frames.length - 1 } };
export const SplitPot: Story = { args: { replay: splitPot, index: 1 } };
export const SidePots: Story = { args: { replay: sidePots, index: 1 } };
export const GameWinner: Story = { args: { replay: allIn, index: allIn.frames.length - 1 } };
