import { telemetryPage } from "./page-path";

type PerformanceEvent = {
  type: "vital";
  url: string;
  route?: string;
};

export function redactPerformanceEvent(event: PerformanceEvent): PerformanceEvent | null {
  try {
    const url = new URL(event.url);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const page = telemetryPage(url.pathname);
    if (!page) return null;
    return {
      type: event.type,
      url: `${url.origin}${page.path}`,
      route: page.route,
    };
  } catch {
    return null;
  }
}
