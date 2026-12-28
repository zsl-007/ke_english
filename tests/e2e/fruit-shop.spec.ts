import { expect, test } from "@playwright/test";

test("shopper can finish an order and earn coins", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Sunny Fruit Shop/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Hide words" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Hide words" }).click();
  await expect(page.getByRole("button", { name: "Show words" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("group", { name: "Choose a fruit" })).toBeVisible();
  await page.getByRole("button", { name: "Show words" }).click();
  await expect(page.getByText(/Hello! I want an apple, please/)).toBeVisible();

  await page.getByRole("button", { name: "apple" }).click();
  await expect(page.getByText(/Wonderful! apple delivered/i)).toBeVisible();
  await expect(page.getByLabel("3 coins")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("3 coins")).toBeVisible();
  // The compact mobile header may visually hide this badge; its accessible state must persist.
  await expect(page.locator('[aria-label="1 completed orders"]')).toHaveAttribute("aria-label", "1 completed orders");
});

test("wrong answer does not reduce coins", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Sunny Fruit Shop/ })).toBeVisible();
  await page.getByRole("button", { name: "Hide words" }).click();
  await expect(page.getByRole("button", { name: "Show words" })).toBeVisible();

  await page.getByRole("button", { name: "banana" }).click();
  await expect(page.getByText(/Nice try|Let's look for/i)).toBeVisible();
  await expect(page.getByLabel("0 coins")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("0 coins")).toBeVisible();
  await expect(page.getByText(/Words explored:\s*1/)).toBeVisible();
});

test("shopper can adopt a companion with earned coins", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "apple" }).click();
  await page.getByRole("button", { name: /Next customer/ }).click();
  await page.getByRole("button", { name: "banana" }).click();
  await expect(page.getByLabel("6 coins")).toBeVisible();

  await page.getByRole("button", { name: /Adopt · 6 coins/ }).click();
  await expect(page.getByLabel("0 coins")).toBeVisible();
  await expect(page.getByText("✓ Your friend")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("0 coins")).toBeVisible();
  await expect(page.getByText("✓ Your friend")).toBeVisible();
});

test("shopper can complete five different orders in one visit", async ({ page }) => {
  await page.goto("/");
  const fruits = ["apple", "banana", "orange", "grapes", "pear"];

  for (const [index, fruit] of fruits.entries()) {
    await expect(page.getByRole("group", { name: "Choose a fruit" }).getByRole("button")).toHaveCount(4);
    await page.getByRole("button", { name: fruit, exact: true }).click();
    await expect(page.getByText(/Wonderful!/i)).toBeVisible();
    if (index < fruits.length - 1) {
      await page.getByRole("button", { name: /Next customer/ }).click();
    }
  }

  await expect(page.getByLabel("15 coins")).toBeVisible();
  await expect(page.locator('[aria-label="5 completed orders"]')).toHaveAttribute("aria-label", "5 completed orders");
  await expect(page.getByText(/Words explored:\s*5/)).toBeVisible();
});
