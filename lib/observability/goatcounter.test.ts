import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PRODUCTION_ORIGIN } from "@/lib/site";
import { trackGameEvent, trackPageView } from "./goatcounter";

const request = vi.fn<(url: URL, options: RequestInit) => Promise<void>>();

beforeEach(() => {
  request.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("window", { location: { origin: PRODUCTION_ORIGIN } });
  vi.stubGlobal("navigator", {});
});

afterEach(() => vi.unstubAllGlobals());

it("reports an aggregate table path and omits the browser referrer and credentials", () => {
  trackPageView("/fi-FI/game/private-table");
  expect(request).toHaveBeenCalledExactlyOnceWith(
    new URL("https://aiholdem.goatcounter.com/count?p=%2Ffi-FI%2Fgame%2F%5BgameId%5D"),
    { cache: "no-store", mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true },
  );
});

it.each(["/replay/private-token", "/fi-FI/replay/private-token", "/unknown/private"])(
  "does not report %s",
  path => {
    trackPageView(path);
    expect(request).not.toHaveBeenCalled();
  },
);

it.each(["hand_started", "hand_completed"] as const)("sends %s as a GoatCounter event", event => {
  trackGameEvent(event);
  const [url] = request.mock.calls[0];
  expect([...url.searchParams]).toEqual([["p", event], ["e", "true"]]);
});

it("skips previews and respects Do Not Track", () => {
  vi.stubGlobal("window", { location: { origin: "http://localhost:3001" } });
  trackGameEvent("hand_started");
  vi.stubGlobal("window", { location: { origin: PRODUCTION_ORIGIN } });
  vi.stubGlobal("navigator", { doNotTrack: "1" });
  trackPageView("/");
  expect(request).not.toHaveBeenCalled();
});

it("handles an unavailable analytics endpoint", async () => {
  request.mockRejectedValueOnce(new TypeError("network unavailable"));
  trackGameEvent("hand_completed");
  await Promise.resolve();
  expect(request).toHaveBeenCalledOnce();
});
