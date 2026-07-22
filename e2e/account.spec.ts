import { expect, test } from "@playwright/test";

const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;

test.describe("traveler dashboard", () => {
  test.skip(!email || !password, "Set E2E_USER_EMAIL and E2E_USER_PASSWORD.");

  test("shows dashboard summaries and responsive booking content", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/en/auth/sign-in");
    await page.getByLabel("Email address").fill(email ?? "");
    await page.getByLabel("Password").fill(password ?? "");
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page).toHaveURL(/\/en\/account$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome");
    await expect(page.getByText("All requests")).toBeVisible();
    await expect(page.getByText("Saved places", { exact: true }).first()).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .locator("#mobile-navigation")
      .getByRole("button", { name: "Sign out" })
      .click();
    await expect(page).toHaveURL(/\/en$/);

    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(
      page.locator("#mobile-navigation").getByRole("link", { name: "Sign in" }),
    ).toBeVisible();
  });
});
