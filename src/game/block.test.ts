import { describe, expect, it } from "vitest";
import { BLOCK_BUILDS, BLOCK_COLORS, BLOCK_SHAPES } from "../content/blocks";
import { buildChoices, buildHint, isCorrectBuild } from "./block";

describe("Block Workshop", () => {
  it("requires both requested color and shape", () => {
    const target = BLOCK_BUILDS[0];
    expect(isCorrectBuild(target, target)).toBe(true);
    expect(isCorrectBuild(target, { colorId: "block_blue", shapeId: target.shapeId })).toBe(false);
    expect(isCorrectBuild(target, { colorId: target.colorId, shapeId: "shape_circle" })).toBe(false);
  });
  it("offers four choices including the target", () => {
    expect(buildChoices(BLOCK_BUILDS[0], BLOCK_BUILDS)).toHaveLength(4);
  });
  it("gives progressive color and shape hints", () => {
    expect(buildHint(BLOCK_COLORS[0], BLOCK_SHAPES[0], 1)).toContain("再听一次");
    expect(buildHint(BLOCK_COLORS[0], BLOCK_SHAPES[0], 2)).toContain("strawberry");
    expect(buildHint(BLOCK_COLORS[0], BLOCK_SHAPES[0], 2)).toContain("four equal sides");
  });
});
