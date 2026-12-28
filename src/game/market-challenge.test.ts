import { describe, expect, it } from "vitest";
import { MARKET_CHALLENGES } from "../content/market-challenges";
import { adjustMarketQuantity, isMarketCartCorrect, marketItemIsCorrect } from "./market-challenge";

describe("market challenge orders", () => {
  const challenge = MARKET_CHALLENGES[0];
  it("requires every fruit and exact quantities, including zero for distractors", () => {
    expect(isMarketCartCorrect(challenge, { fruit_apple: 2, fruit_banana: 3 })).toBe(true);
    expect(isMarketCartCorrect(challenge, { fruit_apple: 2, fruit_banana: 2 })).toBe(false);
    expect(isMarketCartCorrect(challenge, { fruit_apple: 2, fruit_banana: 3, fruit_orange: 1 })).toBe(false);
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
