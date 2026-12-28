import { expect, test } from "@playwright/test";

test("Block Workshop builds a requested color and shape, records both words, and awards once", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /进入方块工坊/ }).click();
  await expect(page.getByRole("heading", { name: "方块工坊", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "显示题目" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "显示题目" }).click();
  await expect(page.getByText(/Build a red square/)).toBeVisible();
  await page.getByRole("button", { name: "red square", exact: true }).click();
  await expect(page.getByText(/搭建成功/)).toBeVisible();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ke-english.progress.v1") ?? "{}"));
  expect(saved.learningEvents.filter((event: { vocabularyId: string }) => ["block_red", "shape_square"].includes(event.vocabularyId))).toHaveLength(2);
  expect(saved.walletTransactions.filter((item: { type: string; referenceId: string }) => item.type === "activity_reward" && item.referenceId.includes(":block:"))).toHaveLength(1);
  await page.reload();
  await expect(page.getByLabel("3 枚金币")).toBeVisible();
  await page.goto("/");
  await expect(page.locator(".world-quest-card").filter({ hasText: "方块工坊建造师" }).getByText("2 / 4")).toBeVisible();
});

test("wrong block build gives progressive hints and no coins", async ({ page }) => {
  await page.goto("/block-workshop");
  await page.getByRole("button", { name: "blue circle", exact: true }).click();
  await expect(page.getByText(/再听一次/)).toBeVisible();
  await page.getByRole("button", { name: "blue circle", exact: true }).click();
  await expect(page.getByText(/小提示/)).toBeVisible();
  await expect(page.getByLabel("0 枚金币")).toBeVisible();
});
