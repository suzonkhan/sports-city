import { defineConfig, devices } from "@playwright/test";

// Uses the installed Google Chrome, so no browser download is needed.
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3100", channel: "chrome" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "node node_modules/next/dist/bin/next start -p 3100",
    // A throwaway value for the test server only.
    env: { STAFF_PASSCODE: "e2e-only-passcode" },
    url: "http://localhost:3100",
    reuseExistingServer: false,
  },
});
