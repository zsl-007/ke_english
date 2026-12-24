import { describe, expect, it } from "vitest";
import { COMPANIONS } from "./companions";

describe("companion catalogue", () => {
  it("has unique ids and sensible fixed coin prices", () => {
    expect(new Set(COMPANIONS.map((item) => item.id)).size).toBe(COMPANIONS.length);
    expect(COMPANIONS.every((item) => Number.isSafeInteger(item.price) && item.price > 0)).toBe(true);
    expect(COMPANIONS.map((item) => item.species)).toEqual(["Parrot", "Little dinosaur", "Rabbit"]);
  });
});
