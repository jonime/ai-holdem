import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:6106/ai-holdem/";

export default defineConfig({
  testDir: "./test/storybook",
  workers: 1,
  use: {
    baseURL,
    browserName: "chromium",
    launchOptions: { executablePath: process.env.STORYBOOK_CHROMIUM_PATH },
  },
  webServer: {
    command: "vite preview --outDir storybook-static --host 127.0.0.1 --port 6106 --strictPort --base /ai-holdem/",
    url: baseURL,
  },
});
