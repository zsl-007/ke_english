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
