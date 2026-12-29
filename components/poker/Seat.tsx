import { useAmounts, AmountText } from "./AmountDisplay";
import { SeatRoleBadge } from "./SeatRoleBadge";
import { PlayingCard } from "@/components/poker/PlayingCard";
import type { LatestPlayerAction } from "./types";
import type { PokerHandCategory } from "@/lib/poker/types";
import type { ReactNode } from "react";
import { describeSeatStatus } from "@/components/poker/view-model";
import { useI18n } from "@/components/poker/I18nProvider";
import styles from "@/components/poker/Seat.module.css";

export type SeatPlayer = Readonly<{
  seat: number;
  name: string;
  controller?: "human" | "bot";
  status: "open" | "claimed" | "bot";
  stack: number;
  committedStreet: number;
  inHand: boolean;
  folded: boolean;
  allIn: boolean;
  leaving: boolean;
  holeCards: readonly string[] | null;
  bestHand?: PokerHandCategory | null;
  currentHandCategory?: PokerHandCategory | null;
}>;

export type SeatProps = Readonly<{
  player: SeatPlayer;
  isViewer: boolean;
  showCurrentHand: boolean;
  handActive: boolean;
  countdown?: ReactNode;
  active: boolean;
  winner: boolean;
  winnerAmount: number | null;
  awardBreakdown?: readonly { pot: number; amount: number }[];
  latestAction: LatestPlayerAction | null;
  dealerSeat: number | null;
  smallBlindSeat: number | null;
  bigBlindSeat: number | null;
  gameWinner: boolean;
  onAboutBot?: (opener: HTMLButtonElement) => void;
}>;

export function Seat({
  player, isViewer, showCurrentHand, handActive, countdown, active, winner,
  winnerAmount, awardBreakdown, latestAction, dealerSeat, smallBlindSeat, bigBlindSeat,
  gameWinner, onAboutBot,
}: SeatProps) {
  const { dictionary, locale, t } = useI18n();
  const { format, spoken } = useAmounts();
  const isOpen = player.status === "open";
  const showLiveCategory = isViewer && handActive && showCurrentHand;
  const category = player.bestHand ?? (showLiveCategory ? player.currentHandCategory : null);
  const hasWagerBadge = latestAction?.action === "bet" || latestAction?.action === "raise";
  const wagerReplacesStatus = hasWagerBadge && player.inHand && !player.leaving &&
    !player.folded && !player.allIn && !active;
  const status = player.bestHand || wagerReplacesStatus ? null : describeSeatStatus(
    { leaving: player.leaving, inHand: player.inHand, folded: player.folded,
      allIn: player.allIn, stack: player.stack, active,
      isViewer: isViewer && player.controller === "human" },
    latestAction, dictionary.seat, dictionary.actions, locale, format,
  );
  const isYourTurn = isViewer && player.controller === "human" && active && handActive &&
    player.inHand && !player.leaving && !player.folded && !player.allIn && !player.bestHand;
  const award = winner && winnerAmount !== null ? `+${format(winnerAmount)}` : null;
  const isBusted = player.stack === 0 && !player.inHand;

  if (isOpen) {
    return (
      <section className={`${styles.seat} ${styles.openSeat}`}>
        <div className={styles.seatHeading}>
          <span className={styles.seatLabel}>
            {t("seat.seat", { seat: player.seat + 1 })}
          </span>
        </div>
        <span className={styles.currentHand} data-hand-category-slot aria-hidden="true" />
        <span className={styles.seatStatus} data-seat-status>{t("seat.openSeat")}</span>
      </section>
    );
  }

  return (
    <section role="group" aria-label={player.name}
      data-seat-folded={player.folded} data-seat-winner={winner} data-seat-active={active}
      className={`${styles.seat} ${player.controller === "human" ? styles.humanSeat : ""} ${player.folded ? styles.foldedSeat : ""} ${isBusted ? styles.bustedSeat : ""} ${active ? styles.activeSeat : ""} ${winner ? styles.winnerSeat : ""}`}
    >
      <span className={styles.seatNumber}>{player.seat + 1}</span>
      <div className={styles.seatHeading}>
        {player.controller === "bot" && onAboutBot ? <button type="button" className={`${styles.seatLabel} ${styles.botName}`}
          title={player.name} aria-label={t("botInformation.open", { name: player.name })} aria-haspopup="dialog"
          onClick={event => onAboutBot(event.currentTarget)}>
          <span>{player.name}</span>
        </button> : <span title={player.name} className={styles.seatLabel}>{player.name}</span>}
      </div>
      <SeatRoleBadge seat={player.seat} dealerSeat={dealerSeat} smallBlindSeat={smallBlindSeat} bigBlindSeat={bigBlindSeat} />
      {winner || gameWinner ? (
        <span className={styles.winnerBadge}>
          {gameWinner ? dictionary.seat.gameWinner : dictionary.seat.potWinner}
        </span>
      ) : null}
      {countdown}
      <strong><span className="sr-only">{t("replay.stack")}: </span><span data-seat-stack><AmountText>{format(player.stack)}</AmountText></span></strong>
      <span className="sr-only">{t("replay.bet")}: {spoken(player.committedStreet)}</span>
      {handActive && player.committedStreet > 0 && !hasWagerBadge ? <span className={styles.committedBet} data-seat-bet={player.committedStreet}>
        {t("replay.bet")} <AmountText>{format(player.committedStreet)}</AmountText>
      </span> : null}
      {hasWagerBadge ? (
        <span className={styles.actionBadge}>
          {latestAction.action.toUpperCase()}{" "}
          <AmountText>{format(latestAction.amount ?? 0)}</AmountText>
        </span>
      ) : null}
      <div className={styles.holeCards}>
        {player.holeCards ? (
          player.holeCards.map((card) => <PlayingCard key={card} card={card} />)
        ) : (
          <>
            <PlayingCard hidden />
            <PlayingCard hidden />
          </>
        )}
      </div>
      <span
        className={styles.currentHand}
        data-hand-category-slot
        data-current-hand={showLiveCategory && !player.bestHand ? true : undefined}
        role={category && !player.bestHand ? "group" : undefined}
        aria-hidden={!category ? true : undefined}
        aria-label={category && !player.bestHand ? t("seat.currentHand", { category: dictionary.seat.handCategories[category] }) : undefined}
      >
        {category ? player.bestHand ? dictionary.seat.handCategories[category]
          : <span aria-hidden="true">{dictionary.seat.handCategories[category]}</span> : null}
      </span>
      {status || award ? (
        <span className={`${styles.seatStatus} ${isYourTurn ? styles.yourTurnStatus : ""}`} data-seat-status>
          {status ? <AmountText>{status}</AmountText> : null}
          {status && award ? " " : null}
          {award ? <span className={styles.winnerAmount}
            role={awardBreakdown ? "group" : undefined}
            aria-label={awardBreakdown && winnerAmount !== null
              ? t("result.award", { player: player.name, amount: spoken(winnerAmount) }) : undefined}
            title={awardBreakdown?.map(({ pot, amount }) => `${t("replay.pot")} ${pot}: ${format(amount)}`).join(" · ")}
          ><AmountText>{award}</AmountText></span> : null}
        </span>
      ) : null}
    </section>
  );
}
