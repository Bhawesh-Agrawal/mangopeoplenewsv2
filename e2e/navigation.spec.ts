import { test, expect } from "@playwright/test"

test("404 page shows for unknown routes", async ({ page }) => {
  const response = await page.goto("/this-path-does-not-exist-12345")
  expect(response?.status()).toBe(404)
})

test("login page loads", async ({ page }) => {
  await page.goto("/login")
  await expect(page).toHaveTitle(/Login/i)
})

test("register page loads", async ({ page }) => {
  await page.goto("/register")
  await expect(page).toHaveTitle(/Register|Sign Up/i)
})

test("about page loads", async ({ page }) => {
  await page.goto("/about")
  await expect(page.locator("h1").or(page.locator("h2")).first()).toBeVisible()
})

test("contact page loads", async ({ page }) => {
  await page.goto("/contact")
  await expect(page.locator("h1").or(page.locator("h2")).first()).toBeVisible()
})

test("privacy page loads", async ({ page }) => {
  await page.goto("/privacy")
  await expect(page).toHaveTitle(/Privacy/i)
})

test("legacy privacy-policy redirects to privacy", async ({ page }) => {
  await page.goto("/privacy-policy")
  await expect(page).toHaveURL("/privacy")
})

test("legacy terms-and-conditions redirects to terms", async ({ page }) => {
  await page.goto("/terms-and-conditions")
  await expect(page).toHaveURL("/terms")
})

test("admin page redirects to login when not authenticated", async ({ page }) => {
  await page.goto("/admin")
  await expect(page).toHaveURL(/\/login/)
})
