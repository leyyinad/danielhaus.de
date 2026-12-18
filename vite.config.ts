import adapter from "@sveltejs/adapter-node";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { svelteTesting } from "@testing-library/svelte/vite";
import { playwright } from "@vitest/browser-playwright";
import browserslist from "browserslist";
import { browserslistToTargets } from "lightningcss";
import glsl from "vite-plugin-glsl";

export default {
  plugins: [
    enhancedImages(),
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter(),
    }),
    glsl(),
  ],

  css: {
    transformer: "lightningcss",
    lightningcss: {
      targets: browserslistToTargets(browserslist(">= 0.25% and not dead")),
    },
  },

  build: {
    cssMinify: "lightningcss",
    sourcemap: true,
  },

  test: {
    expect: { requireAssertions: true },
    coverage: {
      provider: "v8",
      include: ["src/lib/**/*.{js,ts,svelte}"],
      exclude: ["src/lib/index.ts", "src/lib/**/*.svelte"],
      reporter: ["text", "html"],
      reportsDirectory: "coverage",
    },
    projects: [
      {
        extends: "./vite.config.ts",
        plugins: [svelteTesting()],

        test: {
          name: "client",
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: "chromium", headless: true }],
          },
          include: [
            "src/**/*.svelte.{test,spec}.{js,ts}",
            "src/**/*.browser.{test,spec}.{js,ts}",
          ],
          exclude: ["src/lib/server/**"],
        },
      },
      {
        extends: "./vite.config.ts",
        test: {
          name: "server",
          environment: "node",
          include: ["src/**/*.{test,spec}.{js,ts}"],
          exclude: [
            "src/**/*.svelte.{test,spec}.{js,ts}",
            "src/**/*.browser.{test,spec}.{js,ts}",
          ],
        },
      },
    ],
  },
};
