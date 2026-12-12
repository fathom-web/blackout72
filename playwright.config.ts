import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: "http://127.0.0.1:4173",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "npx vite preview --bypass-lock --host 127.0.0.1",
    port: 4173,
  },
  workers: 1,
});
