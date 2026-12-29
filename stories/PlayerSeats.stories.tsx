import type { StoryObj } from "@storybook/react-vite";
import { SeatExample, seatMeta, type SeatArgs } from "./seat-preview";

const meta = { ...seatMeta, title: "Player seats" };
export default meta;
type Story = StoryObj<SeatArgs>;

export const Human: Story = { args: { role: "dealer" } };
export const Bot: Story = { args: { name: "Rin", controller: "bot" } };
export const Empty: Story = { args: { status: "empty" } };
export const Waiting: Story = { args: { status: "waiting" } };
export const Leaving: Story = { args: { status: "leaving" } };
export const Eliminated: Story = { args: { status: "eliminated" } };

const examples: ReadonlyArray<{ label: string; patch: Partial<SeatArgs> }> = [
  { label: "Human", patch: Human.args! },
  { label: "Bot", patch: Bot.args! },
  { label: "Empty", patch: Empty.args! },
  { label: "Waiting", patch: Waiting.args! },
  { label: "Leaving", patch: Leaving.args! },
  { label: "Eliminated", patch: Eliminated.args! },
  { label: "Your turn", patch: { active: true, viewer: true, seconds: 8 } },
  { label: "All-in", patch: { status: "all-in", stack: 0, bet: 2500, action: "raise" } },
  { label: "Pot winner", patch: { result: true, award: 1500, cardOne: "As", cardTwo: "Ah", category: "one-pair" } },
];

export const Comparison: Story = {
  name: "Seat comparison",
  render: args => <div className="seat-gallery">{examples.map(({ label, patch }) => <figure key={label}>
    <SeatExample {...args} {...patch} /><figcaption>{label}</figcaption>
  </figure>)}</div>,
};
