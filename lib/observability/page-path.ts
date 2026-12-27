import { hasLocale, removeLocalePrefix } from "@/lib/i18n";

// Table links grant viewing access. Report only known page shapes, with
// placeholders for table IDs and no shared replay paths.
export function telemetryPage(pathname: string) {
  const firstSegment = pathname.split("/")[1];
  const localized = hasLocale(firstSegment);
  const page = localized ? removeLocalePrefix(pathname) : pathname;
  if (!/^\/(?:about|developers|play|join-game|game\/[^/]+)?\/?$/.test(page)) return null;

  const suffix = page.startsWith("/game/") ? "/game/[gameId]" : page.replace(/\/$/, "");
  return {
    path: localized ? `/${firstSegment}${suffix}` : suffix || "/",
    route: localized ? `/[lang]${suffix}` : suffix || "/",
  };
}
