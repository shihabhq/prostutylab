import { defineConfig, devices } from "@playwright/test";

// Run against a running admin:  npm run build && npm run start   (then)   npx playwright test
export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: process.env.E2E_ADMIN_URL ?? "http://localhost:3001", trace: "retain-on-failure" },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"] } }],
});
