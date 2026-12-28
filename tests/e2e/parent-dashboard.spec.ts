import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("parent area shows local learning summary and exports data", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "apple" }).click();
  await page.getByRole("link", { name: "Parent area" }).click();
  await expect(page.getByRole("heading", { name: "Parent area" })).toBeVisible();
  await page.getByLabel("What is 3 + 4?").fill("7");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Learning at a glance" })).toBeVisible();
  await expect(page.getByText("1", { exact: true }).first()).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export progress (JSON)" }).click();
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
  await page.goto("/");
  await page.getByRole("button", { name: "apple" }).click();
  await page.goto("/parents");
  await page.getByLabel("What is 3 + 4?").fill("7");
  await page.getByRole("button", { name: "Continue" }).click();
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Clear this browser's progress" }).click();
  await expect(page.getByRole("heading", { name: "Learning at a glance" })).toBeVisible();
  await expect(page.getByText("No practice recorded yet.")).toBeVisible();
  await expect(page.getByText("0", { exact: true }).first()).toBeVisible();
});

test("dismissing the clear confirmation preserves the learning record", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "apple" }).click();
  await page.goto("/parents");
  await page.getByLabel("What is 3 + 4?").fill("7");
  await page.getByRole("button", { name: "Continue" }).click();
  page.on("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Clear this browser's progress" }).click();
  await expect(page.getByRole("heading", { name: "Learning at a glance" })).toBeVisible();
  await expect(page.getByText("No practice recorded yet.")).toHaveCount(0);
  await expect(page.getByText("1", { exact: true }).first()).toBeVisible();
});
