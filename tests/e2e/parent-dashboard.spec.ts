import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("parent area shows local learning summary and exports data", async ({ page }) => {
  await page.goto("/fruit-shop");
  await page.getByRole("button", { name: "apple", exact: true }).click();
  await page.getByRole("link", { name: "家长中心" }).click();
  await expect(page.getByRole("heading", { name: "家长中心" })).toBeVisible();
  await page.getByLabel("3 + 4 等于多少？").fill("7");
  await page.getByRole("button", { name: "进入家长中心" }).click();
  await expect(page.getByRole("heading", { name: "学习情况一览" })).toBeVisible();
  await expect(page.getByText("1", { exact: true }).first()).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出学习记录（JSON）" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/ke-english-progress-.*\.json/);
  const downloadPath = await download.path();
  expect(downloadPath).toBeTruthy();
  const exported = JSON.parse(await readFile(downloadPath!, "utf8")) as {
    app: string;
    storage: string;
    progress: { completedOrders: number; coins: number };
    vocabularyMastery: unknown[];
  };
  expect(exported.app).toBe("Ke English");
  expect(exported.storage).toContain("not cloud-synced");
  expect(exported.progress.completedOrders).toBe(1);
  expect(exported.progress.coins).toBe(3);
  expect(exported.vocabularyMastery).toHaveLength(1);
});

test("parent can clear local progress only after confirmation", async ({ page }) => {
  await page.goto("/fruit-shop");
  await page.getByRole("button", { name: "apple", exact: true }).click();
  await page.goto("/parents");
  await page.getByLabel("3 + 4 等于多少？").fill("7");
  await page.getByRole("button", { name: "进入家长中心" }).click();
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "清除此浏览器的学习记录" }).click();
  await expect(page.getByRole("heading", { name: "学习情况一览" })).toBeVisible();
  await expect(page.getByText("还没有练习记录。完成几笔水果订单，就能开启单词学习之旅。")).toBeVisible();
  await expect(page.getByText("0", { exact: true }).first()).toBeVisible();
});

test("dismissing the clear confirmation preserves the learning record", async ({ page }) => {
  await page.goto("/fruit-shop");
  await page.getByRole("button", { name: "apple", exact: true }).click();
  await page.goto("/parents");
  await page.getByLabel("3 + 4 等于多少？").fill("7");
  await page.getByRole("button", { name: "进入家长中心" }).click();
  page.on("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "清除此浏览器的学习记录" }).click();
  await expect(page.getByRole("heading", { name: "学习情况一览" })).toBeVisible();
  await expect(page.getByText("还没有练习记录。完成几笔水果订单，就能开启单词学习之旅。")).toHaveCount(0);
  await expect(page.getByText("1", { exact: true }).first()).toBeVisible();
});
