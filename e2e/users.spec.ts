import { test, expect } from "@playwright/test"

/**
 * E2E happy-path: Users list → User details
 *
 * Covers:
 *  1. The /users page loads and shows a table of users.
 *  2. Pagination controls appear (10 users → 2 pages of 5).
 *  3. Clicking the first user's "Manage" button navigates to their detail page.
 *  4. The details page shows the user's name and activity tabs.
 *  5. "Back" navigation returns to the list.
 */

test.describe("Users – happy path (list → details)", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/users")
    })

    // ----------------------------------------------------------------
    // 1. List page renders
    // ----------------------------------------------------------------
    test("renders the Users Directory heading", async ({ page }) => {
        await expect(page.getByRole("heading", { name: /users directory/i })).toBeVisible()
    })

    test("shows at least one user row in the table", async ({ page }) => {
        // Wait for the server component to stream in
        const firstRow = page.locator("table tbody tr").first()
        await expect(firstRow).toBeVisible({ timeout: 15_000 })
    })

    // ----------------------------------------------------------------
    // 2. Pagination
    // ----------------------------------------------------------------
    test("shows pagination controls when there are more than 5 users", async ({ page }) => {
        // The API returns 10 users, so page 2 should exist
        await expect(page.locator("#pagination-page-2")).toBeVisible({ timeout: 15_000 })
    })

    test("navigating to page 2 shows the next batch of users", async ({ page }) => {
        await page.locator("#pagination-page-2").click()
        // URL should reflect ?page=2
        await expect(page).toHaveURL(/page=2/)
        // Should still show rows
        const rows = page.locator("table tbody tr")
        await expect(rows.first()).toBeVisible()
    })

    // ----------------------------------------------------------------
    // 3. List → Details navigation
    // ----------------------------------------------------------------
    test("clicking Manage navigates to the user details page", async ({ page }) => {
        // Make sure table is loaded
        await page.locator("table tbody tr").first().waitFor({ timeout: 15_000 })

        // Click the first Manage button
        const manageBtn = page.locator("table tbody tr").first().getByRole("button", { name: /manage/i })
        await manageBtn.click()

        // We should now be on a /users/<id> page
        await expect(page).toHaveURL(/\/users\/\d+/, { timeout: 10_000 })
    })

    // ----------------------------------------------------------------
    // 4. Details page content
    // ----------------------------------------------------------------
    test("details page shows the user heading and activity tabs", async ({ page }) => {
        await page.locator("table tbody tr").first().waitFor({ timeout: 15_000 })
        await page.locator("table tbody tr").first().getByRole("button", { name: /manage/i }).click()

        await expect(page.getByRole("heading", { name: /user details/i })).toBeVisible({ timeout: 10_000 })

        // The page should have tabs for Posts and Tasks (label uses "Tasks", not "Todos")
        await expect(page.getByRole("tab", { name: /posts/i })).toBeVisible({ timeout: 10_000 })
        await expect(page.getByRole("tab", { name: /tasks/i })).toBeVisible({ timeout: 10_000 })
    })

    // ----------------------------------------------------------------
    // 5. Back navigation
    // ----------------------------------------------------------------
    test("the Back to list link returns to /users", async ({ page }) => {
        await page.locator("table tbody tr").first().waitFor({ timeout: 15_000 })
        await page.locator("table tbody tr").first().getByRole("button", { name: /manage/i }).click()
        await page.waitForURL(/\/users\/\d+/, { timeout: 10_000 })

        // Find a link that goes back to /users
        const backLink = page.getByRole("link", { name: /back/i })
        await backLink.click()

        await expect(page).toHaveURL(/\/users$/, { timeout: 10_000 })
        await expect(page.getByRole("heading", { name: /users directory/i })).toBeVisible()
    })
})
