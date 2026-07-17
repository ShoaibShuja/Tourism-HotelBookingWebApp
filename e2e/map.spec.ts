import { expect, test } from "@playwright/test";

const hotelSlug = process.env.E2E_HOTEL_SLUG;

test.describe("interactive listing map", () => {
  test.skip(!hotelSlug, "Set E2E_HOTEL_SLUG to a seeded active hotel.");

  test("loads only after activation and keeps attribution visible", async ({ page }) => {
    await page.goto(`/en/hotels/${hotelSlug}`);
    await expect(page.locator(".maplibregl-map")).toHaveCount(0);
    await page.getByRole("button", { name: "Load interactive map" }).click();
    await expect(page.locator(".maplibregl-map")).toBeVisible();
    await expect(page.locator(".maplibregl-ctrl-attrib")).toBeVisible();
  });
});
