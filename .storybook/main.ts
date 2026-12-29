import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  framework: {
    name: "@storybook/react-vite",
    options: { builder: { viteConfigPath: fileURLToPath(new URL("./vite.config.mts", import.meta.url)) } },
  },
  stories: ["../stories/**/*.stories.tsx"],
  typescript: { reactDocgen: false },
};

export default config;
