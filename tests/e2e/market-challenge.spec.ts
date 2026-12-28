import { expect, test } from "@playwright/test";

test("market challenge requires a multi-item basket with exact quantities and persists its reward", async ({ page }) => {
  await page.goto("/fruit-shop");
  await expect(page.getByRole("heading", { name: /水果节采购行动/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "显示英文" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#market-order-caption")).toBeHidden();

  await page.getByRole("button", { name: "增加 apple" }).click();
  await page.getByRole("button", { name: "增加 apple" }).click();
  await page.getByRole("button", { name: "增加 banana" }).click();
  await page.getByRole("button", { name: "增加 banana" }).click();
  await page.getByRole("button", { name: "增加 banana" }).click();
  await page.getByRole("button", { name: "核对采购单" }).click();

  await expect(page.getByText(/采购单完成/)).toBeVisible();
  await expect(page.getByText(/获得 5 枚金币/)).toBeVisible();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(saved.learningEvents.filter((event: { vocabularyId: string; correct: boolean }) => ["fruit_apple", "fruit_banana"].includes(event.vocabularyId) && event.correct)).toHaveLength(2);
  expect(saved.walletTransactions.filter((item: { type: string; referenceId: string }) => item.type === "activity_reward" && item.referenceId.includes(":market:"))).toHaveLength(1);

  await page.reload();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
  await page.getByRole("button", { name: "增加 pear" }).click();
  await page.getByRole("button", { name: "核对采购单" }).click();
  await expect(page.getByText(/采购单还差一点/)).toBeVisible();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("1 / 4 个准备任务")).toBeVisible();
});

test("market challenge gives a second hint without punishment", async ({ page }) => {
  await page.goto("/fruit-shop");
  await page.getByRole("button", { name: "核对采购单" }).click();
  await expect(page.getByText(/采购单还差一点/)).toBeVisible();
  await page.getByRole("button", { name: "核对采购单" }).click();
  await expect(page.getByText(/小提示：/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
});


test("market challenge teaches budget planning without penalizing mistakes", async ({ page }) => {
  await page.goto("/fruit-shop");
  await expect(page.getByText("预算 12 金币")).toBeVisible();
  await page.getByRole("button", { name: "增加 apple" }).click();
  await page.getByRole("button", { name: "增加 apple" }).click();
  await page.getByRole("button", { name: "增加 apple" }).click();
  await page.getByRole("button", { name: "增加 banana" }).click();
  await page.getByRole("button", { name: "增加 banana" }).click();
  await page.getByRole("button", { name: "增加 banana" }).click();
  await expect(page.getByText("预计花费 15 金币")).toBeVisible();
  await expect(page.getByText("超出预算 3 金币")).toBeVisible();
  await page.getByRole("button", { name: "核对采购单" }).click();
  await expect(page.getByText(/超过 12 金币预算/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
  await page.getByRole("button", { name: "减少 apple" }).click();
  await page.getByRole("button", { name: "核对采购单" }).click();
  await expect(page.getByText(/采购单完成/)).toBeVisible();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
});
