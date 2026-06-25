import { defineConfig, devices } from "@playwright/test";

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3200";
const useWebServer = process.env.PLAYWRIGHT_USE_WEBSERVER !== "0";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90_000,
  expect: {
    timeout: 10_000
  },
  retries: 0,
  reporter: [["list"]],
  outputDir: "test-results/playwright",
  use: {
    baseURL: baseUrl,
    headless: true,
    trace: "retain-on-failure"
  },
  webServer: useWebServer
    ? {
        command: "corepack pnpm --filter @postamat/storefront-web-app dev --hostname 127.0.0.1 --port 3200",
        url: "http://127.0.0.1:3200",
        env: {
          CORE_API_BASE_URL: process.env.CORE_API_BASE_URL ?? "http://127.0.0.1:8080",
          NEXT_PUBLIC_CORE_API_BASE_URL:
            process.env.NEXT_PUBLIC_CORE_API_BASE_URL ?? "http://127.0.0.1:8080",
          STOREFRONT_PROVIDER_WEBHOOK_SECRET:
            process.env.STOREFRONT_PROVIDER_WEBHOOK_SECRET ?? "development-storefront-webhook-secret"
        },
        reuseExistingServer: true,
        timeout: 120_000
      }
    : undefined,
  projects: [
    {
      name: "chromium",
      use: { ...devices["Pixel 7"] }
    }
  ]
});
