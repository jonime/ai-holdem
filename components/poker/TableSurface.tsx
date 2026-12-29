import type { CSSProperties } from "react";
import { AmountDisplayProvider, AmountText, useAmounts } from "./AmountDisplay";
import { useI18n } from "./I18nProvider";
import { PlayingCard } from "./PlayingCard";
import { Seat, type SeatProps } from "./Seat";
import { seatPositions } from "./seat-position";
import styles from "./TableSurface.module.css";

type TableSeat = Omit<SeatProps, "dealerSeat" | "smallBlindSeat" | "bigBlindSeat" |
  "handActive" | "isViewer" | "showCurrentHand">;

export function TableSurface({
  board, pot, bigBlind, seats, viewerSeat, dealerSeat, smallBlindSeat, bigBlindSeat,
  handActive, showCurrentHand = true,
}: Readonly<{
  board: readonly string[];
  pot: number;
  bigBlind?: number;
  seats: readonly TableSeat[];
  viewerSeat?: number;
  dealerSeat: number | null;
  smallBlindSeat: number | null;
  bigBlindSeat: number | null;
  handActive: boolean;
  showCurrentHand?: boolean;
}>) {
  const { t } = useI18n();
  const { format, mode } = useAmounts(bigBlind ?? null);
  const positions = seatPositions(seats.map(({ player }) => ({ id: String(player.seat), seat: player.seat })),
    viewerSeat === undefined ? undefined : String(viewerSeat));

  return <AmountDisplayProvider value={{ mode, bigBlind }}>
    <div className={styles.felt} data-table-surface data-seat-count={seats.length}>
      <div className={styles.centerTable}>
        <div className={styles.pot}>
          {t("table.pot")}{" "}
          <strong><AmountText>{format(pot)}</AmountText></strong>
        </div>
        <div className={styles.communityCards} data-table-board>
          {Array.from({ length: 5 }, (_, index) =>
            <PlayingCard key={`${board[index] ?? ""}-${index}`} card={board[index]} />)}
        </div>
      </div>
      <div className={styles.positionedSeats}>
        {seats.map(seat => {
          const number = seat.player.seat;
          const position = positions.get(String(number))!;
          const style = {
            "--seat-x": `${position.x}%`, "--seat-y": `${position.y}%`,
            "--mobile-x": `${position.mobileX}%`, "--mobile-y": `${position.mobileY}%`,
          } as CSSProperties;
          return <div key={number} className={styles.seatPosition} data-table-seat={number} style={style}>
            <Seat {...seat} isViewer={number === viewerSeat} handActive={handActive}
              showCurrentHand={showCurrentHand} dealerSeat={dealerSeat}
              smallBlindSeat={smallBlindSeat} bigBlindSeat={bigBlindSeat} />
          </div>;
        })}
      </div>
    </div>
  </AmountDisplayProvider>;
}
