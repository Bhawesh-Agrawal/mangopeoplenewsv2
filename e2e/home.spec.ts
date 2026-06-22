import { test, expect } from "@playwright/test"

test("homepage loads with correct title", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveTitle(/Mango People News/)
})

test("navbar is visible on homepage", async ({ page }) => {
  await page.goto("/")
  const nav = page.locator("nav").first()
  await expect(nav).toBeVisible()
})

test("footer is visible on homepage", async ({ page }) => {
  await page.goto("/")
  const footer = page.locator("footer")
  await expect(footer).toBeVisible()
})

test("navbar has navigation links", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Home", exact: true })).toBeVisible()
})

test("navbar spacing utilities override global component defaults", async ({ page }) => {
  await page.goto("/")

  const primaryNav = page.getByRole("navigation", { name: "Primary" })
  const homeLink = primaryNav.getByRole("link", { name: "Home", exact: true })

  await expect(primaryNav).toHaveCSS("gap", "4px")
  await expect(homeLink).toHaveCSS("padding-left", "16px")
  await expect(homeLink).toHaveCSS("padding-right", "16px")
  await expect(homeLink).toHaveCSS("padding-top", "12px")
})

test("page has a search trigger", async ({ page }) => {
  await page.goto("/")
  // Look for search icon or button
  const searchBtn = page.getByLabel("Search").or(page.locator("[aria-label='Search']")).first()
  await expect(searchBtn).toBeVisible()
})

test("navbar brand link navigates to home", async ({ page }) => {
  await page.goto("/")
  const brand = page.locator("nav a").first()
  await brand.click()
  await expect(page).toHaveURL("/")
})

test("theme toggle works", async ({ page }) => {
  await page.goto("/")
  const html = page.locator("html")
  const initialClass = await html.getAttribute("class")
  // Click theme toggle button
  const themeBtn = page.getByLabel(/toggle theme|dark mode|light mode/i).or(
    page.locator("button").filter({ has: page.locator(".lucide-moon, .lucide-sun") }),
  ).first()
  if (await themeBtn.isVisible()) {
    await themeBtn.click()
    await page.waitForTimeout(200)
    const newClass = await html.getAttribute("class")
    expect(newClass).not.toBe(initialClass)
  }
})
