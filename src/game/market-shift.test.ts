import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, awardActivityReward } from "./progress";
import {
  getCompletedMarketOrderIds,
  getMarketShiftProgress,
  isMarketShiftCatalogValid,
  MARKET_SHIFTS,
} from "./market-shift";

describe("fruit market business shifts", () => {
  it("schedules all twelve orders exactly once across four shifts", () => {
    expect(isMarketShiftCatalogValid()).toBe(true);
  });

  it("keeps the next customer in order and reports partial progress", () => {
    const shift = MARKET_SHIFTS[0];
    const progress = getMarketShiftProgress(shift, new Set([shift.challengeIds[0]]));
    expect(progress.completedCount).toBe(1);
    expect(progress.totalOrders).toBe(3);
    expect(progress.nextChallengeId).toBe(shift.challengeIds[1]);
    expect(progress.isComplete).toBe(false);
  });

  it("marks a shift complete only after every customer order is complete", () => {
    const shift = MARKET_SHIFTS[1];
    expect(getMarketShiftProgress(shift, new Set(shift.challengeIds)).isComplete).toBe(true);
    expect(getMarketShiftProgress(shift, new Set(shift.challengeIds.slice(0, 2))).isComplete).toBe(false);
  });

  it("restores completed orders from the wallet ledger without awarding coins again", () => {
    const orderId = "market-order:festival-picnic";
    const once = awardActivityReward(EMPTY_PROGRESS, 5, orderId, "2026-12-29T00:00:00.000Z");
    const twice = awardActivityReward(once, 5, orderId, "2026-12-29T00:01:00.000Z");
    expect(getCompletedMarketOrderIds(twice)).toEqual(new Set(["festival-picnic"]));
    expect(twice.coins).toBe(5);
    expect(twice.walletTransactions).toHaveLength(1);
  });

  it("does not treat unrelated activity rewards as market orders", () => {
    const progress = awardActivityReward(EMPTY_PROGRESS, 8, "adventure:festival", "2026-12-29T00:00:00.000Z");
    expect(getCompletedMarketOrderIds(progress).size).toBe(0);
  });
});
