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

test("keeps the image-led home page usable on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/en");

  await expect(
    page.getByRole("img", {
      name: "A green valley beneath mountains in Afghanistan's central highlands",
    }),
  ).toBeVisible();
  await expect(page.getByLabel("Start your search")).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test("preserves right-to-left home page direction", async ({ page }) => {
  await page.goto("/fa");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("remembers dark mode across reloads and public routes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");

  await page.getByRole("button", { name: "Use dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Use light mode" })).toBeVisible();

  await page.goto("/en/contact");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
