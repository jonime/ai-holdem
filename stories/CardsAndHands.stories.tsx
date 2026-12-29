import type { StoryObj } from "@storybook/react-vite";
import { seatMeta, type SeatArgs } from "./seat-preview";

const meta = { ...seatMeta, title: "Cards and hands" };
export default meta;
type Story = StoryObj<SeatArgs>;

export const HiddenCards: Story = {};
export const VisibleCards: Story = { args: { cardOne: "Ac", cardTwo: "Qd" } };
export const CurrentHand: Story = { args: { ...VisibleCards.args, viewer: true, category: "one-pair" } };
export const Showdown: Story = { args: { cardOne: "Js", cardTwo: "Jh", category: "three-of-a-kind", result: true } };
