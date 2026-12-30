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
  await page.goto("/adventure");
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.getByRole("button",{name:"📜 任务"}).click();
  await expect(page.getByText("主线：奇趣水果节")).toBeVisible();
  await page.goto("/fruit-shop");
  await expect(page.getByText(/早市开张/)).toBeVisible();
  const revisited = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(revisited.coins).toBe(5);
  expect(revisited.walletTransactions.filter((item: { referenceId: string }) => item.referenceId === "market-shift:morning-rush")).toHaveLength(0);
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


test("a full market shift survives refresh and awards its shift bonus exactly once", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/fruit-shop");
  await expect(page.getByText(/早市开张/)).toBeVisible();

  await fillFirstBasket(page);
  await page.getByRole("button", { name: "找零 8 金币" }).click();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/今日订单 1\/3/)).toBeVisible();

  await page.reload();
  await expect(page.getByText("第二章 · 花园派对")).toBeVisible();
  await expect(page.getByText(/今日订单 1\/3/)).toBeVisible();
  for (const fruit of ["pear", "strawberry", "strawberry", "strawberry", "strawberry"]) {
    await page.getByRole("button", { name: `增加 ${fruit}` }).click();
  }
  await page.getByRole("button", { name: "找零 6 金币" }).click();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/今日订单 2\/3/)).toBeVisible();

  await page.reload();
  await expect(page.getByText("第三章 · 果汁摊开张")).toBeVisible();
  for (const fruit of ["orange", "orange", "orange", "mango", "mango"]) {
    await page.getByRole("button", { name: `增加 ${fruit}` }).click();
  }
  await page.getByRole("button", { name: "找零 6 金币" }).click();
  await page.getByRole("button", { name: "核对订单与找零" }).click();
  await expect(page.getByText(/早市开张全部完成/)).toBeVisible();
  await expect(page.getByText(/再获得 8 枚金币/)).toBeVisible();

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  const marketOrders = saved.walletTransactions.filter((item: { type: string; referenceId: string }) => item.type === "activity_reward" && item.referenceId.startsWith("market-order:"));
  const shiftBonuses = saved.walletTransactions.filter((item: { type: string; referenceId: string }) => item.type === "activity_reward" && item.referenceId === "market-shift:morning-rush");
  expect(marketOrders.map((item: { referenceId: string }) => item.referenceId)).toEqual([
    "market-order:festival-picnic",
    "market-order:garden-party",
    "market-order:smoothie-stand",
  ]);
  expect(shiftBonuses).toHaveLength(1);
  expect(saved.coins).toBe(23);

  await page.reload();
  await expect(page.getByText(/夏日集市/)).toBeVisible();
  const afterReload = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(afterReload.walletTransactions.filter((item: { referenceId: string }) => item.referenceId === "market-shift:morning-rush")).toHaveLength(1);
  await page.goto("/adventure");
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.getByRole("button",{name:"📜 任务"}).click();
  await expect(page.getByText("主线：奇趣水果节")).toBeVisible();
  await page.goto("/fruit-shop");
  await expect(page.getByText(/夏日集市/)).toBeVisible();
  const revisited = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(revisited.coins).toBe(23);
  expect(revisited.walletTransactions.filter((item: { referenceId: string }) => item.referenceId === "market-shift:morning-rush")).toHaveLength(1);

  await page.goto("/adventure");
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.getByRole("button",{name:"🎏 装饰"}).click();
  const awning = page.locator(".adventure-collection-grid article").filter({ hasText: "晨光遮阳棚" });
  await expect(awning.getByRole("button", { name: "装备" })).toBeEnabled();
  await awning.getByRole("button", { name: "装备" }).click();
  await expect(awning.getByRole("button", { name: "正在展示" })).toBeDisabled();
  await page.reload();
  await expect(page.locator("canvas")).toBeVisible();
});
