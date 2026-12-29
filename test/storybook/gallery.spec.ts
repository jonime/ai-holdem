import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const iframe = (id: string, globals = "") => `iframe.html?id=${id}&viewMode=story&globals=${globals}`;
const viewports = [
  { width: 1440, height: 900 }, { width: 1024, height: 768 },
  { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 },
];

test("loads a shareable story and its controls at the Pages path without app requests", async ({ page }) => {
  const errors: string[] = [];
  const assetFailures: string[] = [];
  const outsideGallery: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => { if (!response.ok() && response.status() !== 304) assetFailures.push(response.url()); });
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && (
      url.origin !== "http://127.0.0.1:6106" ||
      !url.pathname.startsWith("/ai-holdem/") || url.pathname.includes("/api/")
    )) outsideGallery.push(request.url());
  });
  await page.goto("?path=/story/player-actions--all-in&globals=theme:dark;language:de-DE;amount:bigBlinds;colours:four-colour;viewport:phone&args=cardOne:Ah;cardTwo:Ac");
  const frame = page.frameLocator("#storybook-preview-iframe");
  await expect(frame.locator("html")).toHaveAttribute("lang", "de-DE");
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(frame.locator("[data-card-colours]")).toHaveAttribute("data-card-colours", "four-colour");
  await expect(frame.locator("[data-seat-status]")).toHaveText(/All-in/i);
  await expect(frame.locator("[data-seat-stack]")).toContainText("0 BB");
  await expect(frame.locator("[data-suit=c]")).toHaveCSS("color", "rgb(33, 99, 62)");
  await expect(page.locator("#storybook-preview-iframe")).toHaveCSS("width", "390px");
  await expect(page.getByRole("tab", { name: /Controls/ })).toBeVisible();
  expect(errors).toEqual([]);
  expect(assetFailures).toEqual([]);
  expect(outsideGallery).toEqual([]);
});

test("uses identical markup and relative seat geometry in live play and replay", async ({ page }) => {
  await page.goto(iframe("replay-live-and-replay-comparison--equivalent-frame"));
  const surfaces = page.locator("[data-table-surface]");
  await expect(surfaces).toHaveCount(2);
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const measurements = await surfaces.evaluateAll(nodes => nodes.map(surface => {
      const root = surface.getBoundingClientRect();
      return Array.from(surface.querySelectorAll("[data-table-seat], [data-table-board]"), node => {
        const { x, y, width, height } = node.getBoundingClientRect();
        const plaque = node.querySelector("[data-seat-active]") ?? node;
        const { backgroundColor, borderColor, outlineColor } = getComputedStyle(plaque);
        return { x: x - root.x, y: y - root.y, width, height, backgroundColor, borderColor, outlineColor,
          markup: node.innerHTML };
      });
    }));
    expect(measurements[0]).toEqual(measurements[1]);
  }
});

test("positions two to six seats without overlap in both themes and every viewport", async ({ page }) => {
  for (const [index, count] of ["two", "three", "four", "five", "six"].entries()) {
    for (const theme of ["light", "dark"]) {
      await page.goto(iframe(`tables--${count}-players`, `theme:${theme}`));
      const seats = page.locator("[data-table-seat]");
      await expect(seats).toHaveCount(index + 2);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        const boxes = await seats.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
        for (const [i, a] of boxes.entries()) {
          for (const b of boxes.slice(i + 1)) {
            expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top,
              `${count} seats at ${viewport.width} × ${viewport.height}`).toBe(true);
          }
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      }
    }
  }
});

test("plays runouts, keeps the owned seat at the bottom, and opens an accessible award breakdown", async ({ page }) => {
  await page.goto(iframe("replay--interactive-playback"));
  await expect(page.locator("[data-table-seat='0']")).toHaveCSS("--seat-y", "84%");
  await expect(page.locator("[data-seat-active='true']")).toHaveAttribute("aria-label", "Maya");
  await expect(page.getByRole("img", { name: "Hidden card" })).toHaveCount(2);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-seat-active='true']")).toHaveAttribute("aria-label", "Rin");
  await expect(page.locator("[data-replay-announcement]")).toContainText("Maya calls");
  await page.getByRole("button", { name: "Flop", exact: true }).click();
  await expect(page.getByRole("group", { name: "Current hand: Pair" })).toBeVisible();

  await page.goto(iframe("replay--historical-viewer"));
  await expect(page.locator("[data-table-seat='1']")).toHaveCSS("--seat-y", "84%");
  await expect(page.locator("[data-table-seat='0']")).toHaveCSS("--seat-y", "16%");

  await page.goto(iframe("replay--all-in-runout"));
  await expect(page.locator("[data-table-seat='0']")).toHaveCSS("--seat-y", "84%");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.locator("[data-replay-frame]")).toHaveAttribute("data-replay-frame", "1", { timeout: 5000 });
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "River", exact: true }).click();
  await expect(page.locator("[data-table-board] [role=img]")).toHaveCount(5);
  await expect(page.locator("[data-seat-active='true']")).toHaveCount(0);

  await page.goto(iframe("replay--side-pot-playback"));
  await page.getByRole("button", { name: "Result", exact: true }).click();
  await page.locator("summary").click();
  await expect(page.locator("details")).toContainText("Pot 2");
  await expect(page.locator("details")).toContainText("Rin wins 800");
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(accessibility.violations).toEqual([]);

  await page.goto(iframe("winners--split-pot"));
  await expect(page.locator("[data-seat-winner='true']")).toHaveCount(2);
  await page.goto(iframe("replay--legacy-shared-link", "amount:bigBlinds"));
  await expect(page.locator("[data-seat-stack]").first()).toContainText("chips");
});
