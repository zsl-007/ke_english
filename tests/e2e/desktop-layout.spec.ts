import { expect, test } from "@playwright/test";

test("desktop layout stays within common PC viewport widths", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only layout check");

  await page.goto("/fruit-shop");
  await expect(page.getByRole("heading", { name: /阳光水果店/ })).toBeVisible();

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
    await expect(page.getByRole("heading", { name: "我的伙伴" })).toBeVisible();
  }
});

test("desktop players can complete an order using the keyboard", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only keyboard check");

  await page.goto("/fruit-shop");
  const apple = page.getByRole("button", { name: "apple", exact: true });
  await apple.focus();
  await expect(apple).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByText(/太棒了！apple 送达成功/i)).toBeVisible();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
});
