/// <reference types="vite/client" />
import type { Preview } from "@storybook/react-vite";
import "@fontsource/space-grotesk/latin-700.css";
import "@/app/globals.css";
import { I18nProvider } from "@/components/poker/I18nProvider";
import { AmountDisplayProvider } from "@/components/poker/AmountDisplay";
import palette from "@/components/poker/PokerApp.module.css";
import { SUPPORTED_LOCALES, hasLocale } from "@/lib/i18n";
import { LANGUAGE_NAMES } from "@/lib/i18n/languages";
import type { GameDictionary } from "@/lib/i18n/types";
import { useLayoutEffect, type ReactNode } from "react";
import "./preview.css";

const dictionaries = import.meta.glob<GameDictionary>("../lib/i18n/dictionaries/game/*.ts", {
  eager: true, import: "default",
});

function Gallery({ theme, lang, amount, colours, children }: {
  theme: string; lang: string; amount: string; colours: string; children: ReactNode;
}) {
  const locale = hasLocale(lang) ? lang : "en-US";
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = locale;
  }, [theme, locale]);
  return <I18nProvider locale={locale} dictionary={dictionaries[`../lib/i18n/dictionaries/game/${locale}.ts`]}>
    <AmountDisplayProvider value={{ mode: amount === "bigBlinds" ? "bigBlinds" : "chips", bigBlind: 100 }}>
      <main className={`gallery ${palette.cardPalette}`} data-card-colours={colours}>{children}</main>
    </AmountDisplayProvider>
  </I18nProvider>;
}

const preview: Preview = {
  initialGlobals: { theme: "light", language: "en-US", amount: "chips", colours: "classic" },
  globalTypes: {
    theme: { toolbar: { title: "Theme", icon: "mirror", items: ["light", "dark"], dynamicTitle: true } },
    language: { toolbar: { title: "Language", icon: "globe", items: SUPPORTED_LOCALES.map(value => ({
      value, title: LANGUAGE_NAMES[value],
    })), dynamicTitle: true } },
    amount: { toolbar: { title: "Amounts", icon: "circle", items: [
      { value: "chips", title: "Chips" }, { value: "bigBlinds", title: "Big blinds" },
    ], dynamicTitle: true } },
    colours: { toolbar: { title: "Card colours", icon: "paintbrush", items: [
      { value: "classic", title: "Classic" }, { value: "four-colour", title: "Four colours" },
    ], dynamicTitle: true } },
  },
  parameters: {
    layout: "fullscreen",
    viewport: { options: {
      desktop: { name: "Desktop · 1440 × 900", styles: { width: "1440px", height: "900px" }, type: "desktop" },
      phone: { name: "Mobile · 390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" },
      compact: { name: "Small phone · 320 × 568", styles: { width: "320px", height: "568px" }, type: "mobile" },
      landscape: { name: "Short landscape · 844 × 390", styles: { width: "844px", height: "390px" }, type: "mobile" },
    } },
    options: { storySort: { order: ["Player seats", "Player actions", "Cards and hands", "Winners", "Tables", "Edge cases", "Replay"] } },
  },
  decorators: [(Story, { globals }) => <Gallery theme={globals.theme} lang={globals.language}
    amount={globals.amount} colours={globals.colours}><Story /></Gallery>],
};

export default preview;
