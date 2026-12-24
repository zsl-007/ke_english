import { expect, test } from "@playwright/test";

test("shopper can finish an order and earn coins", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Sunny Fruit Shop/ })).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("data-hydrated", "true");
  await expect(page.locator("main")).toHaveAttribute("data-hydrated", "true");

  // Wait for the client component to hydrate by exercising a visible state toggle.
  await page.getByRole("button", { name: "Hide words" }).click();
  await expect(page.getByText(/Hello! I want an apple, please/)).toHaveCount(0);
  await page.getByRole("button", { name: "Show words" }).click();
  await expect(page.getByText(/Hello! I want an apple, please/)).toBeVisible();

  await page.getByRole("button", { name: "apple" }).click();
  await expect(page.getByText(/Wonderful! apple delivered/i)).toBeVisible();
  await expect(page.getByLabel("3 coins")).toBeVisible();
});

test("wrong answer does not reduce coins", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Sunny Fruit Shop/ })).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("data-hydrated", "true");
  await page.getByRole("button", { name: "Hide words" }).click();
  await expect(page.getByText(/Hello! I want an apple, please/)).toHaveCount(0);

  await page.getByRole("button", { name: "banana" }).click();
  await expect(page.getByText(/Nice try|Let's look for/i)).toBeVisible();
  await expect(page.getByLabel("0 coins")).toBeVisible();
});
