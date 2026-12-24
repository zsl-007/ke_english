import { expect, test } from "@playwright/test";

test("desktop layout stays within common PC viewport widths", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only layout check");

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Sunny Fruit Shop/ })).toBeVisible();

  for (const width of [1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(
      dimensions.document,
      `Unexpected horizontal overflow at ${width}px viewport width`,
    ).toBeLessThanOrEqual(dimensions.viewport);
    await expect(page.getByRole("button", { name: "apple", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Companion Garden" })).toBeVisible();
  }
});

test("desktop players can complete an order using the keyboard", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only keyboard check");

  await page.goto("/");
  const apple = page.getByRole("button", { name: "apple", exact: true });
  await apple.focus();
  await expect(apple).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByText(/Wonderful! apple delivered/i)).toBeVisible();
  await expect(page.getByLabel("3 coins")).toBeVisible();
});
