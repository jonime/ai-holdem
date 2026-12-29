import type { PokerStreet, PublicPokerPlayer } from "./types";

export function findGameWinnerId(
  players: readonly Pick<PublicPokerPlayer, "id" | "stack" | "status">[],
  street: PokerStreet | null,
): string | null {
  if (street !== "complete") {
    return null;
  }

  const remainingPlayers = players.filter(
    (player) =>
      (player.status === "claimed" || player.status === "bot") &&
      player.stack > 0,
  );
  return remainingPlayers.length === 1 ? remainingPlayers[0].id : null;
}
