import type { Meta } from "@storybook/react-vite";
import { Seat, type SeatPlayer } from "@/components/poker/Seat";
import { CountdownBadge } from "@/components/poker/TurnCountdown";

export const board = ["2c", "Jd", "7h", "3s", "9c"];
export const names = ["Maya", "Rin", "Jules", "Ari", "Sam", "Noor"];
export const categories = ["high-card", "one-pair", "two-pair", "three-of-a-kind", "straight",
  "flush", "full-house", "four-of-a-kind", "straight-flush"] as const;
const cards = [..."23456789TJQKA"].flatMap(rank => [..."cdhs"].map(suit => rank + suit));

export const player = (seat: number, patch: Partial<SeatPlayer> = {}): SeatPlayer => ({
  seat, name: names[seat], controller: "human", stack: 2500, status: "claimed",
  inHand: true, folded: false, leaving: false, allIn: false, committedStreet: 0,
  currentHandCategory: null, bestHand: null, holeCards: null, ...patch,
});

export type SeatArgs = Readonly<{
  name: string;
  stack: number;
  bet: number;
  controller: "human" | "bot";
  status: "seated" | "empty" | "waiting" | "leaving" | "eliminated" | "folded" | "all-in";
  role: "none" | "dealer" | "small blind" | "big blind";
  action: "none" | "check" | "call" | "bet" | "raise" | "fold";
  active: boolean;
  viewer: boolean;
  cardOne: string;
  cardTwo: string;
  category: "none" | typeof categories[number];
  result: boolean;
  award: number;
  gameWinner: boolean;
  seconds: number;
}>;

export const defaults: SeatArgs = {
  name: "Maya", stack: 2500, bet: 0, controller: "human", status: "seated",
  role: "none", action: "none", active: false, viewer: false, cardOne: "hidden",
  cardTwo: "hidden", category: "none", result: false, award: 0, gameWinner: false, seconds: 0,
};

export function SeatExample(args: SeatArgs) {
  const category = args.category === "none" ? null : args.category;
  return <Seat player={player(0, {
    name: args.name, stack: args.status === "eliminated" ? 0 : args.stack,
    controller: args.controller,
    status: args.status === "empty" ? "open" : args.controller === "bot" ? "bot" : "claimed",
    inHand: !["empty", "waiting", "eliminated"].includes(args.status),
    committedStreet: args.bet, leaving: args.status === "leaving",
    folded: args.status === "folded", allIn: args.status === "all-in",
    holeCards: args.cardOne === "hidden" || args.cardTwo === "hidden" ? null : [args.cardOne, args.cardTwo],
    currentHandCategory: args.result ? null : category, bestHand: args.result ? category : null,
  })}
  isViewer={args.viewer} showCurrentHand handActive={!args.result} active={args.active}
  latestAction={args.action === "none" ? null : { action: args.action, amount: args.bet }}
  winner={args.award > 0} winnerAmount={args.award || null} gameWinner={args.gameWinner}
  dealerSeat={args.role === "dealer" ? 0 : null} smallBlindSeat={args.role === "small blind" ? 0 : null}
  bigBlindSeat={args.role === "big blind" ? 0 : null}
  countdown={args.seconds > 0 ? <CountdownBadge seconds={args.seconds} /> : undefined}
  />;
}

export const seatMeta = {
  render: args => <div className="seat-gallery"><SeatExample {...args} /></div>,
  args: defaults,
  argTypes: {
    name: { control: "text" },
    stack: { control: { type: "number", min: 0, step: 50 } },
    bet: { control: { type: "number", min: 0, step: 50 } },
    controller: { control: "radio", options: ["human", "bot"] },
    status: { control: "select", options: ["seated", "empty", "waiting", "leaving", "eliminated", "folded", "all-in"] },
    role: { control: "select", options: ["none", "dealer", "small blind", "big blind"] },
    action: { control: "select", options: ["none", "check", "call", "bet", "raise", "fold"] },
    cardOne: { control: "select", options: ["hidden", ...cards] },
    cardTwo: { control: "select", options: ["hidden", ...cards] },
    category: { control: "select", options: ["none", ...categories] },
    active: { control: "boolean" }, viewer: { control: "boolean" }, result: { control: "boolean" },
    award: { control: { type: "number", min: 0 } }, gameWinner: { control: "boolean" },
    seconds: { control: { type: "number", min: 0, max: 90 } },
  },
} satisfies Omit<Meta<SeatArgs>, "title">;
