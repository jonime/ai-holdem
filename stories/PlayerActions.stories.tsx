import type { StoryObj } from "@storybook/react-vite";
import { seatMeta, type SeatArgs } from "./seat-preview";

const meta = { ...seatMeta, title: "Player actions" };
export default meta;
type Story = StoryObj<SeatArgs>;

export const YourTurn: Story = { args: { active: true, viewer: true, cardOne: "As", cardTwo: "Ah" } };
export const Thinking: Story = { args: { active: true, controller: "bot" } };
export const Countdown: Story = { args: { active: true, viewer: true, seconds: 8 } };
export const Check: Story = { args: { action: "check" } };
export const Call: Story = { args: { action: "call", bet: 100 } };
export const Bet: Story = { args: { action: "bet", bet: 200 } };
export const Raise: Story = { args: { action: "raise", bet: 350 } };
export const Fold: Story = { args: { status: "folded", action: "fold" } };
export const AllIn: Story = { name: "All-in", args: { status: "all-in", stack: 0, action: "raise", bet: 2500, role: "big blind" } };
