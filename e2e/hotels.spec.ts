import { expect, test } from "@playwright/test";

const locales = [
  { id: "en", dir: "ltr" },
  { id: "fa", dir: "rtl" },
  { id: "ps", dir: "rtl" },
] as const;

for (const { id, dir } of locales) {
  test(`hotel directory and stay controls work on mobile in ${id}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${id}/hotels`);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    const hotel = page.locator('article h2 a[href*="/hotels/"]').first();
    await expect(hotel).toBeVisible();
    await expect(
      page.locator("form").filter({ has: page.locator('select[name="province"]') }),
    ).toBeVisible();
    await hotel.focus();
    await expect(hotel).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#stay")).toBeVisible();
    await expect(page.locator("#stay input[type=date]")).toHaveCount(2);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.locator("body").evaluate((body) => body.scrollWidth),
    ).toBeLessThanOrEqual(391);
  });
}

test("selected nights and guests carry through to sign-in and sign-up", async ({
  page,
}) => {
  await page.goto("/en/hotels");
  await page.locator('article h2 a[href*="/hotels/"]').first().click();
  await expect(page).toHaveURL(/\/en\/hotels\/[^/?]+$/);
  const hotelPath = new URL(page.url()).pathname;
  const calendar = page.getByRole("region", { name: "Availability", exact: true });
  const nextMonth = calendar.getByRole("button", { name: "Next month" });
  await nextMonth.click();
  const days = calendar.locator('button[aria-pressed="false"]:enabled');
  await days.first().click();
  await expect(calendar.locator('button[aria-pressed="true"]')).toHaveCount(1);
  const dates = page.locator('#stay input[type="date"]');
  const checkIn = await dates.first().inputValue();
  const checkoutDay = new Date(checkIn + "T00:00:00Z");
  checkoutDay.setUTCDate(checkoutDay.getUTCDate() + 1);
  const checkOut = checkoutDay.toISOString().slice(0, 10);
  await dates.last().fill(checkOut);
  await page.locator("#stay button[type=submit]").click();
  await expect(page).toHaveURL(/\/en\/auth\/sign-in\?next=/);
  const next = new URL(page.url()).searchParams.get("next");
  expect(next).toBe(
    `${hotelPath}?checkIn=${checkIn}&checkOut=${checkOut}&guestCount=1#stay`,
  );
  await page.locator('a[href*="/auth/sign-up?next="]').click();
  await expect(page).toHaveURL(/\/en\/auth\/sign-up\?next=/);
  expect(new URL(page.url()).searchParams.get("next")).toBe(next);
  if (!next) throw new Error("The booking return path is missing.");
  await page.goto(next);
  await expect(page.locator('#stay input[type="date"]').first()).toHaveValue(checkIn);
  await expect(page.locator('#stay input[type="date"]').last()).toHaveValue(checkOut);
});

test("search keeps the name when optional hotel filters are blank", async ({ page }) => {
  await page.goto("/en/hotels");
  const titles = page.locator("article h2 a");
  const title = await titles.first().innerText();
  await page.getByRole("searchbox").fill(title);
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/\?q=/);
  await expect(titles).toHaveCount(1);
  await expect(titles.first()).toHaveText(title);
});

test("hotel preview requires an administrator session", async ({ page }) => {
  await page.goto("/en/hotels");
  const hotel = await page
    .locator('article h2 a[href*="/hotels/"]')
    .first()
    .getAttribute("href");
  await page.goto(`${hotel}?preview=1`);
  await expect(page).toHaveURL(/\/en\/auth\/sign-in$/);
  await expect(page.getByText("Administrator preview")).toHaveCount(0);
});
