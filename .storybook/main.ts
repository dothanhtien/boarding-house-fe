import type { StorybookConfig } from "@storybook/nextjs";

const config: StorybookConfig = {
  framework: "@storybook/nextjs",
  stories: ["../src/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-themes",
  ],
  staticDirs: ["../public"],
  core: { disableTelemetry: true },
  // Storybook ignores the webpack() of next.config.ts, so repeat its SVGR rule
  webpackFinal(config) {
    const rules = config.module?.rules ?? [];
    for (const rule of rules) {
      if (
        rule &&
        typeof rule === "object" &&
        rule.test instanceof RegExp &&
        rule.test.test(".svg")
      ) {
        rule.exclude = /\.svg$/;
      }
    }
    rules.push({ test: /\.svg$/, use: ["@svgr/webpack"] });
    return config;
  },
};

export default config;
