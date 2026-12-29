import type { StoryObj } from "@storybook/react-vite";
import { seatMeta, type SeatArgs } from "./seat-preview";

const meta = { ...seatMeta, title: "Edge cases" };
export default meta;
type Story = StoryObj<SeatArgs>;

export const LongName: Story = { args: { name: "Maximiliana Fernández–Vanderstraeten", role: "dealer" } };
export const LargeStack: Story = { args: { stack: 987_654_321, role: "small blind" } };
export const OverlappingBadges: Story = { args: {
  ...LongName.args, action: "raise", bet: 15_000, stack: 0, status: "all-in", role: "big blind",
  cardOne: "Ah", cardTwo: "Ac",
} };
export const LongTranslations: Story = {
  globals: { language: "de-DE" },
  args: { ...LongName.args, status: "leaving", viewer: true, category: "four-of-a-kind" },
};
