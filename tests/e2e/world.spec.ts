import { expect, test } from "@playwright/test";

test("the root route enters the 3D island as the single game home", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/adventure$/);
  await expect(page.locator(".adventure-shell")).toHaveAttribute("data-ready", "true", { timeout: 15000 });
  await expect(page.getByRole("heading", { name: "奇趣英语岛 · 3D 冒险" })).toBeVisible();
  await expect(page.getByLabel("可探索的3D冒险世界")).toBeVisible();
  await expect(page.getByRole("link", { name: "家长中心 ↗" })).toBeVisible();
});

test("companion adoption and follow selection stay inside the island and persist", async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() => {
    if (localStorage.getItem("ke-english.progress.v1")) return;
    localStorage.setItem("ke-english.progress.v1", JSON.stringify({
      version: 1, coins: 23, completedOrders: 0, learningEvents: [],
      walletTransactions: [{ id: "activity_reward:test-seed", amount: 23, type: "activity_reward", referenceId: "test-seed", createdAt: "2026-12-29T00:00:00.000Z" }],
      ownedPetIds: [],
    }));
  });
  await page.goto("/");
  await expect(page).toHaveURL(/\/adventure$/);
  await expect(page.locator(".adventure-shell")).toHaveAttribute("data-ready", "true", { timeout: 15000 });
  await page.getByRole("button", { name: "🎒 游戏菜单" }).click();
  await page.getByRole("button", { name: "🐾 伙伴" }).click();
  await expect(page.getByText("金币：🪙 23")).toBeVisible();
  await page.getByRole("button", { name: "领养 · 3 金币" }).click();
  await expect(page.getByText("Clover 加入了你的冒险队伍！")).toBeVisible();
  await expect(page.getByText("金币：🪙 20")).toBeVisible();
  await page.getByLabel("选择跟随伙伴").selectOption("rabbit");
  await expect(page.getByText("Clover 正在 3D 岛屿中跟随你。")).toBeVisible();
  await page.reload();
  await expect(page.locator(".adventure-shell")).toHaveAttribute("data-ready", "true", { timeout: 15000 });
  await page.getByRole("button", { name: "🎒 游戏菜单" }).click();
  await page.getByRole("button", { name: "🐾 伙伴" }).click();
  await expect(page.getByLabel("选择跟随伙伴")).toHaveValue("rabbit");
  await expect(page.getByText("🪙 20 金币")).toBeVisible();
});
