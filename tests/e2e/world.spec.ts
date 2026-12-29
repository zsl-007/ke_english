import { expect, test } from "@playwright/test";

test("world home introduces the island and links to the playable fruit town", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /欢迎来到奇趣英语岛/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "冒险地图" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "水果镇" })).toBeVisible();
  await expect(page.getByText("现在开放").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /进入恐龙山谷/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "恐龙山谷", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /进入鹦鹉邮局/ })).toBeVisible();
  await page.getByRole("link", { name: /进入水果镇/ }).click();
  await expect(page.getByRole("heading", { name: /阳光水果店/ })).toBeVisible();
});

test("player can customize and keep their explorer profile", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "装扮角色" }).click();
  await page.getByLabel("给角色起个名字").fill("小柯");
  await page.locator(".world-avatar-picker button").nth(1).click();
  await page.getByRole("button", { name: "保存角色" }).click();
  await expect(page.getByRole("heading", { name: "小柯" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "小柯" })).toBeVisible();
  await expect(page.locator(".world-player-avatar")).toHaveText("🧑🏽‍🌾");
});

test("world quests reflect learning and companion progress", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("0 / 6 项已完成")).toBeVisible();
  await expect(page.getByRole("heading", { name: "主线故事：奇趣水果节" })).toBeVisible();
  await expect(page.getByText("0 / 4 个准备任务")).toBeVisible();
  await page.goto("/fruit-shop");
  await page.getByRole("button", { name: "apple", exact: true }).click();
  await page.goto("/");
  await expect(page.getByText("0 / 6 项已完成")).toBeVisible();
  await expect(page.getByText("1 / 3", { exact: true })).toBeVisible();
  await expect(page.getByText("1 / 5", { exact: true })).toBeVisible();
  await expect(page.getByText("已认识 0 / 3 位伙伴")).toBeVisible();
});


test("player can adopt a pet with coins and choose it as a 3D travel companion", async ({ page }) => {
  await page.addInitScript(() => {
    // Seed only once: addInitScript runs again on each full-page navigation.
    if (localStorage.getItem("ke-english.progress.v1")) return;
    localStorage.setItem("ke-english.progress.v1", JSON.stringify({
      version: 1, coins: 23, completedOrders: 0, learningEvents: [],
      walletTransactions: [{ id: "activity_reward:test-seed", amount: 23, type: "activity_reward", referenceId: "test-seed", createdAt: "2026-12-29T00:00:00.000Z" }],
      ownedPetIds: [],
    }));
  });
  await page.goto("/");
  await expect(page.getByText("🪙 23 金币")).toBeVisible();
  await page.getByRole("button", { name: "领养 · 3 金币" }).click();
  await expect(page.getByText("太好啦！Clover 加入了你的冒险队伍！")).toBeVisible();
  await expect(page.getByText("🪙 20 金币")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(saved.coins).toBe(20);
  expect(saved.ownedPetIds).toContain("rabbit");
  expect(saved.walletTransactions.filter((item: { type: string; referenceId: string }) => item.type === "pet_purchase" && item.referenceId === "rabbit")).toHaveLength(1);
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  const adventureResponse = await page.goto("/adventure");
  await expect(page.getByRole("heading", { name: "奇趣英语岛 · 3D 冒险" })).toBeVisible();
  const wallet = page.getByText("🪙 20 金币");
  await expect(wallet, `Adventure response: ${adventureResponse?.status()}; body: ${(await page.locator("body").innerText()).slice(0, 1800)}; browser errors: ${browserErrors.join(" | ")}; stored progress: ${await page.evaluate(() => localStorage.getItem("ke-english.progress.v1"))}`).toBeVisible();
  await expect(page.locator('select[aria-label="选择跟随宠物"] option[value="rabbit"]')).toHaveCount(1);
  await page.getByLabel("选择跟随宠物").selectOption("rabbit");
  await expect(page.getByText("Clover 正在身边陪你探索。")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("选择跟随宠物")).toHaveValue("");
  await page.getByLabel("选择跟随宠物").selectOption("rabbit");
  await expect(page.getByText("Clover 正在身边陪你探索。")).toBeVisible();
});

test("adopting a pet is blocked when the wallet balance is insufficient", async ({ page }) => {
  await page.goto("/");
  const rabbit = page.locator(".world-companion-card").filter({ hasText: "Clover" });
  await expect(rabbit.getByRole("button")).toBeDisabled();
  await expect(rabbit.getByRole("button")).toHaveText("还差 3 金币");
});
