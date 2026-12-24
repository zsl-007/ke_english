import { describe, expect, it } from "vitest";
import { CUSTOMER_ORDERS, FRUITS } from "./fruits";

describe("fruit content", () => {
  it("uses unique stable vocabulary identifiers", () => {
    const ids = FRUITS.map((fruit) => fruit.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(FRUITS).toHaveLength(12);
  });

  it("keeps every customer order linked to an existing fruit", () => {
    const fruitIds = new Set(FRUITS.map((fruit) => fruit.id));
    for (const order of CUSTOMER_ORDERS) {
      expect(fruitIds.has(order.fruitId)).toBe(true);
      expect(order.sentence.length).toBeGreaterThan(8);
    }
  });
});
