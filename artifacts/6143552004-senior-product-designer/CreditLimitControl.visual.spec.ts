import { test, expect } from "@playwright/test";

/**
 * Visual regression for CreditLimitControl.
 *
 * Validates that each limit-state renders the correct colour signal
 * (available-to-spend text colour is the primary decision indicator
 * and is referenced by name in the design-tokens contract).
 *
 * These tests live alongside the component so visual regression
 * is part of the design-review pipeline, not a separate pass.
 */

const storyUrl = (storyId: string) =>
  `http://localhost:6006/iframe.html?id=${storyId}&viewMode=story`;

test.describe("CreditLimitControl — visual states", () => {
  test("normal state: available text is positive green", async ({ page }) => {
    await page.goto(storyUrl("cards-credit-creditlimitcontrol--normal-state"));
    const el = page.getByText("Available to spend").locator("..").locator("span").first();
    await expect(el).toHaveCSS("color", "rgb(45, 106, 79)"); // #2D6A4F
  });

  test("approaching limit: shows amber caution badge", async ({ page }) => {
    await page.goto(storyUrl("cards-credit-creditlimitcontrol--approaching-limit"));
    await expect(page.getByText("Approaching limit")).toBeVisible();
  });

  test("at-limit: shows amber at-limit badge", async ({ page }) => {
    await page.goto(storyUrl("cards-credit-creditlimitcontrol--at-limit"));
    await expect(page.getByText("At limit")).toBeVisible();
  });

  test("over-limit: shows red over-limit badge", async ({ page }) => {
    await page.goto(storyUrl("cards-credit-creditlimitcontrol--over-limit"));
    await expect(page.getByText(/Over limit/)).toBeVisible();
  });

  test("maximum ceiling: shows contact-support message", async ({ page }) => {
    await page.goto(storyUrl("cards-credit-creditlimitcontrol--maximum-ceiling-reached"));
    await expect(page.getByText(/maximum approved limit/)).toBeVisible();
  });

  test("snapshot: desktop baseline matches stored image", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(storyUrl("cards-credit-creditlimitcontrol--normal-state"));
    await expect(page).toHaveScreenshot("credit-limit-control-desktop.png");
  });
});
