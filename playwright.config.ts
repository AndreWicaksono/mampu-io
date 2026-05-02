import { defineConfig, devices } from "@playwright/test"

/**
 * Playwright E2E configuration.
 * Uses the system Chromium from Nix (`chromium-browser`) so no
 * separate browser download is needed.
 *
 * Run:
 *   npx playwright test           # headless
 *   npx playwright test --headed  # watch the browser
 *   npx playwright show-report    # open HTML report
 */
export default defineConfig({
    testDir: "./e2e",
    /* Maximum time per test */
    timeout: 30_000,
    /* Retry on CI */
    retries: process.env.CI ? 2 : 0,
    /* Parallel by default */
    fullyParallel: true,
    /* Reporter */
    reporter: [["html", { open: "never" }], ["list"]],
    /* Global settings for all projects */
    use: {
        baseURL: "http://localhost:3000",
        trace: "on-first-retry",
        screenshot: "only-on-failure",
    },
    projects: [
        {
            name: "chromium",
            use: {
                ...devices["Desktop Chrome"],
                channel: undefined,
                launchOptions: {
                    // Point to the system Chromium installed by Nix
                    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || "/home/andre/.nix-profile/bin/chromium-browser",
                    // Required flags for running without a sandbox in some envs
                    args: ["--no-sandbox", "--disable-setuid-sandbox"],
                },
            },
        },
    ],
    /* Start the Next.js dev server before running tests */
    webServer: {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
    },
})
