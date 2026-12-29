import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, awardActivityReward } from "@/game/progress";
import { getMarketShiftDecorationId, getOwnedDecorationIds, MARKET_DECORATIONS } from "@/game/decorations";

describe("market decoration collection", () => {
  it("unlocks the matching decoration only after a full-shift bonus is recorded", () => {
    const morning = awardActivityReward(EMPTY_PROGRESS, 8, "market-shift:morning-rush", "2026-12-29T00:00:00.000Z");
    expect(getOwnedDecorationIds(morning)).toEqual(["market_awning_sunrise"]);
  });

  it("derives every decoration from the completed-shift ledger after reload", () => {
    const earned = MARKET_DECORATIONS.reduce(
      (progress, decoration, index) => awardActivityReward(progress, 8 + index, "market-shift:" + decoration.shiftId, "2026-12-29T00:00:00.000Z"),
      EMPTY_PROGRESS,
    );
    expect(getOwnedDecorationIds(earned)).toEqual(MARKET_DECORATIONS.map((item) => item.id));
  });

  it("does not unlock decorations from unrelated activity rewards", () => {
    const progress = awardActivityReward(EMPTY_PROGRESS, 10, "adventure:campaign:sunny-festival", "2026-12-29T00:00:00.000Z");
    expect(getOwnedDecorationIds(progress)).toEqual([]);
  });

  it("keeps every decoration linked to the matching market shift reward", () => {
    expect(MARKET_DECORATIONS.map((item) => getMarketShiftDecorationId(item.shiftId))).toEqual(
      MARKET_DECORATIONS.map((item) => item.id),
    );
    expect(new Set(MARKET_DECORATIONS.map((item) => item.shiftId)).size).toBe(MARKET_DECORATIONS.length);
  });

  it("does not expose locked decorations as owned", () => {
    expect(getOwnedDecorationIds(EMPTY_PROGRESS)).toEqual([]);
    expect(MARKET_DECORATIONS).toHaveLength(4);
  });
});
