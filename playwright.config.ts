import type { PlaywrightTestConfig } from "@playwright/test";

const baseURL = process.env.CI ? "http://localhost:4173" : undefined;

export default {
  webServer: process.env.CI
    ? { command: "npm run build && npm run preview", port: 4173 }
    : { command: "npm run dev", port: 5173 },

  testDir: "e2e",
  ...(baseURL ? { use: { baseURL } } : {}),
} as PlaywrightTestConfig;
