import { expect, test } from "@playwright/test";

test("Dino Valley is playable, teaches a word, and awards persistent coins", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /进入恐龙山谷/ }).click();
  await expect(page.getByRole("heading", { name: "恐龙山谷", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "显示题目" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#dino-request-caption")).toBeHidden();
  await page.getByRole("button", { name: "显示题目" }).click();
  await expect(page.getByText(/Please find the egg/)).toBeVisible();
  await page.getByRole("button", { name: "egg", exact: true }).click();
  await expect(page.getByText(/找到了 egg/)).toBeVisible();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  await page.goto("/");
  const dinoQuest = page.locator(".world-quest-card").filter({ hasText: "恐龙山谷小帮手" });
  await expect(dinoQuest.getByText("1 / 3")).toBeVisible();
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
