import { PRODUCTION_ORIGIN } from "@/lib/site";
import { telemetryPage } from "./page-path";

type GameEvent = "hand_started" | "hand_completed";

function count(path: string, event: boolean) {
  if (typeof window === "undefined" || window.location?.origin !== PRODUCTION_ORIGIN ||
      navigator.doNotTrack === "1") return;

  const url = new URL("https://aiholdem.goatcounter.com/count");
  url.searchParams.set("p", path);
  if (event) url.searchParams.set("e", "true");

  // Keep the request independent of gameplay, including during navigation.
  void fetch(url, {
    cache: "no-store",
    mode: "no-cors",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
  }).catch(() => undefined);
}

export function trackPageView(pathname: string) {
  const page = telemetryPage(pathname);
  if (page) count(page.path, false);
}

export function trackGameEvent(event: GameEvent) {
  count(event, true);
}
