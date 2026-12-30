import { expect, test } from "@playwright/test";

test("Dino Valley is playable, teaches a word, and awards persistent coins", async ({ page }) => {
  await page.goto("/dino-valley");
  await expect(page.locator("h1")).toContainText("恐龙山谷");
  await expect(page.getByRole("button", { name: "显示题目" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#dino-request-caption")).toBeHidden();
  await page.getByRole("button", { name: "显示题目" }).click();
  await expect(page.getByText(/Please find the egg/)).toBeVisible();
  await page.getByRole("button", { name: "egg", exact: true }).click();
  await expect(page.getByText(/找到了 egg/)).toBeVisible();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  await page.goto("/adventure");
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.getByRole("button",{name:"📜 任务"}).click();
  await expect(page.getByText("主线：奇趣水果节")).toBeVisible();
  await page.goto("/parents");
  await page.getByLabel("3 + 4 等于多少？").fill("7");
  await page.getByRole("button", { name: "进入家长中心" }).click();
  await expect(page.getByText(/egg/)).toBeVisible();
});

test("wrong Dino Valley choice gives a gentle hint without losing coins", async ({ page }) => {
  await page.goto("/dino-valley");
  await page.getByRole("button", { name: "leaf", exact: true }).click();
  await expect(page.getByText(/再听一次/)).toBeVisible();
  await page.getByRole("button", { name: "leaf", exact: true }).click();
  await expect(page.getByText(/小提示/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
});
