import { expect, test } from "@playwright/test";

test("shopper can finish an order and earn coins", async ({ page }) => {
  await page.goto("/fruit-shop");
  await expect(page.getByRole("heading", { name: /阳光水果店/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "返回冒险地图", exact: true })).toHaveAttribute("href", "/");
  await expect(page.getByRole("button", { name: "显示题目" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#customer-order-caption")).toBeHidden();
  await page.getByRole("button", { name: "显示题目" }).click();
  await expect(page.getByRole("button", { name: "隐藏题目" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("group", { name: "选择正确的水果" })).toBeVisible();
  await expect(page.getByText(/Hello! I want an apple, please/)).toBeVisible();

  await page.getByRole("button", { name: "apple", exact: true }).click();
  await expect(page.getByText(/太棒了！apple 送达成功/i)).toBeVisible();
  await expect(page.getByRole("group", { name: "选择正确的水果" }).getByRole("button", { name: "下一位顾客" })).toBeVisible();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  // The compact mobile header may visually hide this badge; its accessible state must persist.
  await expect(page.locator('[aria-label="已完成 1 单"]')).toHaveAttribute("aria-label", "已完成 1 单");
});

test("wrong answer does not reduce coins", async ({ page }) => {
  await page.goto("/fruit-shop");
  await expect(page.getByRole("heading", { name: /阳光水果店/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "显示题目" })).toBeVisible();
  await expect(page.locator("#customer-order-caption")).toBeHidden();

  await page.getByRole("button", { name: "banana", exact: true }).click();
  await expect(page.getByText(/再试一次|找找/i)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
  await expect(page.getByText(/已练习单词：\s*1/)).toBeVisible();
});

test("shopper can adopt a companion with earned coins", async ({ page }) => {
  await page.goto("/fruit-shop");
  await page.getByRole("button", { name: "apple", exact: true }).click();
  await page.getByRole("group", { name: "选择正确的水果" }).getByRole("button", { name: "下一位顾客" }).click();
  await page.getByRole("button", { name: "banana", exact: true }).click();
  await expect(page.getByLabel("6 枚金币")).toBeVisible();

  await page.getByRole("button", { name: /领养 · 6 枚金币/ }).click();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
  await expect(page.getByText("✓ 已领养")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
  await expect(page.getByText("✓ 已领养")).toBeVisible();
});

test("shopper can complete five different orders in one visit", async ({ page }) => {
  await page.goto("/fruit-shop");
  const fruits = ["apple", "banana", "orange", "grapes", "pear"];

  for (const [index, fruit] of fruits.entries()) {
    await expect(page.getByRole("group", { name: "选择正确的水果" }).getByRole("button")).toHaveCount(4);
    await page.getByRole("button", { name: fruit, exact: true }).click();
    await expect(page.getByText(/太棒了！/i)).toBeVisible();
    if (index < fruits.length - 1) {
      await page.getByRole("group", { name: "选择正确的水果" }).getByRole("button", { name: "下一位顾客" }).click();
    }
  }

  await expect(page.getByLabel("15 枚金币")).toBeVisible();
  await expect(page.locator('[aria-label="已完成 5 单"]')).toHaveAttribute("aria-label", "已完成 5 单");
  await expect(page.getByText(/已练习单词：\s*5/)).toBeVisible();
});


test("all playable locations expose a visible return-to-map link at the top", async ({ page }) => {
  for (const route of ["/fruit-shop", "/dino-valley", "/block-workshop", "/parrot-post"]) {
    await page.goto(route);
    const mapLink = page.getByRole("link", { name: "顶部返回冒险地图" });
    await expect(mapLink).toBeVisible();
    await expect(mapLink).toHaveAttribute("href", "/");
  }
});
