import type { PlaywrightTestConfig } from "@playwright/test";

import { devices } from "@playwright/test";

const { screen: deviceScreen, ...desktopChrome } = devices[
  "Desktop Chrome"
] as (typeof devices)[string] & { screen?: unknown };
void deviceScreen;

const port = Number(process.env.E2E_PORT ?? 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("E2E_PORT must be a valid TCP port");
}
const baseURL = `http://localhost:${port}`;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
const config: PlaywrightTestConfig = {
  expect: {
    /**
     * Maximum time expect() should wait for the condition to be met.
     * For example in `await expect(locator).toHaveText();`
     */
    timeout: 5000,
  },
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: Boolean(process.env.CI),
  /* Folder for test artifacts such as screenshots, videos, traces, etc. */
  outputDir: "test-results/",
  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: {
        ...desktopChrome,
      },
    },
  ],
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: "html",
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 1,
  testDir: "./src/test/e2e",
  /* Maximum time one test can run for. */
  timeout: 30 * 1000,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Maximum time each action such as `click()` can take. Defaults to 0 (no limit). */
    actionTimeout: 0,
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
  },
  webServer: {
    command: `PORT=${port} pnpm run dev`,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5000 },
    timeout: 120000,
    url: baseURL,
  },
  workers: 1,
};

export default config;
