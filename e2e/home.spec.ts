import { expect, test } from "@playwright/test";

test("serves the default locale home page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("navigates from the public home page to hotel discovery", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("link", { name: "Browse hotels" }).click();
  await expect(page).toHaveURL(/\/en\/hotels$/);
  await expect(
    page.getByRole("heading", { name: "Hotels and guesthouses" }),
  ).toBeVisible();
});
