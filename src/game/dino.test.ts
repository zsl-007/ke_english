import { describe, expect, it } from "vitest";
import { DINO_SUPPLIES } from "../content/dino";
import { chooseDinoSupply, dinoHint } from "./dino";

describe("Dino Valley learning choices", () => {
  it("accepts only the requested supply", () => {
    expect(chooseDinoSupply(DINO_SUPPLIES, "dino_egg", "dino_egg")).toBe("correct");
    expect(chooseDinoSupply(DINO_SUPPLIES, "dino_egg", "dino_leaf")).toBe("incorrect");
    expect(chooseDinoSupply(DINO_SUPPLIES, "unknown", "dino_leaf")).toBe("incorrect");
  });
  it("offers a gentle progressive hint", () => {
    expect(dinoHint(DINO_SUPPLIES[0], 1)).toContain("再听一次");
    expect(dinoHint(DINO_SUPPLIES[0], 2)).toContain("baby dinosaur");
  });
});
