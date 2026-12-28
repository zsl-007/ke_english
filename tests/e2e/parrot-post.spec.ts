import { expect, test } from "@playwright/test";

test("Parrot Post sends a contextual reply, records learning, and awards persistent coins", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /进入鹦鹉邮局/ }).click();
  await expect(page.getByRole("heading", { name: /^鹦鹉邮局/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "显示题目" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#parrot-request-caption")).toBeHidden();
  await page.getByRole("button", { name: "显示题目" }).click();
  await expect(page.getByText(/Your friend is here/)).toBeVisible();
  await page.getByRole("button", { name: "Hello!", exact: true }).click();
  await expect(page.getByText(/回信送达/)).toBeVisible();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(saved.learningEvents.some((event: { vocabularyId: string; correct: boolean }) => event.vocabularyId === "parrot_hello" && event.correct)).toBe(true);
  expect(saved.walletTransactions.filter((item: { type: string; referenceId: string }) => item.type === "activity_reward" && item.referenceId.includes(":parrot:"))).toHaveLength(1);
  await page.reload();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  await page.goto("/");
  await expect(page.locator(".world-quest-card").filter({ hasText: "鹦鹉邮局送信员" }).getByText("1 / 4")).toBeVisible();
  await page.goto("/parents");
  await page.getByLabel("3 + 4 等于多少？").fill("7");
  await page.getByRole("button", { name: "进入家长中心" }).click();
  await expect(page.getByText(/Hello!/)).toBeVisible();
});

test("wrong Parrot Post reply gives progressive hints without losing coins", async ({ page }) => {
  await page.goto("/parrot-post");
  await page.getByRole("button", { name: "Goodbye!", exact: true }).click();
  await expect(page.getByText(/再听一遍/)).toBeVisible();
  await page.getByRole("button", { name: "Goodbye!", exact: true }).click();
  await expect(page.getByText(/小提示/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
});
