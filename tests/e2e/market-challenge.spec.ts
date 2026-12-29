import { expect, test } from "@playwright/test";

async function fillFirstBasket(page: import("@playwright/test").Page) {
  for (const fruit of ["apple", "apple", "banana", "banana", "banana"]) {
    await page.getByRole("button", { name: `增加 ${fruit}` }).click();
  }
}

test("market challenge requires a multi-item basket, exact change and persists its reward", async ({ page }) => {
  await page.goto("/fruit-shop");
  await expect(page.getByRole("heading", { name: /水果节采购行动/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "显示英文" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#market-order-caption")).toBeHidden();

  await fillFirstBasket(page);
  await page.getByRole("button", { name: "找零 8 金币" }).click();
  await page.getByRole("button", { name: "核对订单与找零" }).click();

  await expect(page.getByText(/收银成功/)).toBeVisible();
  await expect(page.getByText(/获得 5 枚金币/)).toBeVisible();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(saved.learningEvents.filter((event: { vocabularyId: string; correct: boolean }) => ["fruit_apple", "fruit_banana"].includes(event.vocabularyId) && event.correct)).toHaveLength(2);
  expect(saved.walletTransactions.filter((item: { type: string; referenceId: string }) => item.type === "activity_reward" && item.referenceId.startsWith("market-order:"))).toHaveLength(1);

  await page.reload();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
  await page.getByRole("button", { name: "增加 pear" }).click();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/采购单还差一点/)).toBeVisible();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("1 / 4 个准备任务")).toBeVisible();
});

test("market challenge gives a second hint without punishment", async ({ page }) => {
  await page.goto("/fruit-shop");
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/采购单还差一点/)).toBeVisible();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/小提示：/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
});

test("market challenge teaches budget planning and change without penalizing mistakes", async ({ page }) => {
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
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/超过 12 金币预算/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
  await page.getByRole("button", { name: "减少 apple" }).click();
  await page.getByRole("button", { name: "找零 8 金币" }).click();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/收银成功/)).toBeVisible();
  await expect(page.getByLabel("5 枚金币")).toBeVisible();
});

test("market cashier gives a progressive hint when the basket is right but change is wrong", async ({ page }) => {
  await page.goto("/fruit-shop");
  await fillFirstBasket(page);
  await page.getByRole("button", { name: "找零 6 金币" }).click();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/购物篮准备正确/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/找零 = 付款金额 - 商品总价/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
});
