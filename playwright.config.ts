import { defineConfig } from "@playwright/test";

/** Runs against the production build, on its own port so it never touches dev data. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 2,
  retries: 1,
  timeout: 60_000,
  use: { baseURL: "http://localhost:3100", channel: "chrome" },
  webServer: {
    command: "npm run build && npm run start -- -p 3100",
    url: "http://localhost:3100/fr",
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
