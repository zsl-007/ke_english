import { describe, expect, it } from "vitest";
import { MARKET_CHALLENGES } from "../content/market-challenges";
import { adjustMarketQuantity, getMarketCartTotal, getMarketChangeChoices, getMarketChangeDue, getMarketExpectedTotal, isMarketCartCorrect, marketCartQuantitiesCorrect, marketCartWithinBudget, marketChangeIsCorrect, marketItemIsCorrect } from "./market-challenge";

describe("market challenge orders", () => {
  const challenge = MARKET_CHALLENGES[0];
  it("requires every fruit and exact quantities, including zero for distractors", () => {
    expect(isMarketCartCorrect(challenge, { fruit_apple: 2, fruit_banana: 3 })).toBe(true);
    expect(isMarketCartCorrect(challenge, { fruit_apple: 2, fruit_banana: 2 })).toBe(false);
    expect(isMarketCartCorrect(challenge, { fruit_apple: 2, fruit_banana: 3, fruit_orange: 1 })).toBe(false);
  });
  it("checks the basket budget separately from quantity accuracy", () => {
    const overBudget = { fruit_apple: 3, fruit_banana: 3 };
    expect(marketCartQuantitiesCorrect(challenge, overBudget)).toBe(false);
    expect(getMarketCartTotal(challenge, overBudget)).toBe(15);
    expect(marketCartWithinBudget(challenge, overBudget)).toBe(false);
    expect(isMarketCartCorrect(challenge, overBudget)).toBe(false);
    expect(marketCartWithinBudget(challenge, { fruit_apple: 2, fruit_banana: 3 })).toBe(true);
  });
  it("calculates the exact change and offers distinct nearby choices", () => {
    expect(getMarketExpectedTotal(challenge)).toBe(12);
    expect(getMarketChangeDue(challenge)).toBe(8);
    expect(getMarketChangeChoices(challenge)).toEqual([6, 8, 10]);
    expect(marketChangeIsCorrect(challenge, 8)).toBe(true);
    expect(marketChangeIsCorrect(challenge, 6)).toBe(false);
    expect(marketChangeIsCorrect(challenge, null)).toBe(false);
  });
  it("keeps every challenge within its stated budget and payment above the total", () => {
    for (const item of MARKET_CHALLENGES) {
      expect(getMarketExpectedTotal(item)).toBe(item.budget);
      expect(item.cashTendered).toBeGreaterThan(item.budget);
    }
  });
  it("checks each line item independently for learning evidence", () => {
    expect(marketItemIsCorrect(challenge, "fruit_apple", 2)).toBe(true);
    expect(marketItemIsCorrect(challenge, "fruit_apple", 3)).toBe(false);
    expect(marketItemIsCorrect(challenge, "fruit_orange", 0)).toBe(false);
  });
  it("clamps quantities between zero and five", () => {
    expect(adjustMarketQuantity({}, "fruit_apple", -1).fruit_apple).toBe(0);
    expect(adjustMarketQuantity({}, "fruit_apple", 8).fruit_apple).toBe(5);
    expect(adjustMarketQuantity({ fruit_apple: 2 }, "fruit_apple", 1).fruit_apple).toBe(3);
  });
});
