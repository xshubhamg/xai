import { expect, test } from "@playwright/test"

/**
 * Smoke tests for the public surfaces. These run without a Convex deployment — they
 * only assert that the marketing and auth pages render. Full auth flows need real
 * Convex credentials and are covered by the backend integration tests.
 */
test.describe("public surfaces", () => {
  test("the landing page renders a hero", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  })

  test("the sign-in page renders the credential form", async ({ page }) => {
    await page.goto("/sign-in")
    await expect(page.getByLabel("Email")).toBeVisible()
    await expect(page.getByLabel("Password")).toBeVisible()
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible()
  })

  test("sign-in links through to sign-up", async ({ page }) => {
    await page.goto("/sign-in")
    await page.getByRole("link", { name: "Create one" }).click()

    await expect(page).toHaveURL(/\/sign-up$/)
    await expect(page.getByLabel("Name")).toBeVisible()
  })
})
