import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  publicDir: false,
  envDir: false,
  plugins: [{
    name: "gallery-game-dictionaries",
    enforce: "pre",
    transform(source, id) {
      // The gallery loads the same public translation strings that Next supplies to I18nProvider.
      if (/\/lib\/i18n\/dictionaries\/game\/[^/]+\.ts$/.test(id)) {
        return source.replace(/^import "server-only";\r?\n/, "");
      }
    },
  }, {
    name: "gallery-font-license",
    apply: "build",
    async generateBundle() {
      const license = await readFile(new URL("../node_modules/@fontsource/space-grotesk/LICENSE", import.meta.url), "utf8");
      this.emitFile({ type: "asset", fileName: "space-grotesk-license.txt", source: license });
    },
  }],
  resolve: { alias: { "@": fileURLToPath(new URL("../", import.meta.url)) } },
});
