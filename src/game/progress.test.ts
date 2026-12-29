import { describe, expect, it } from "vitest";
import { awardActivityReward, EMPTY_PROGRESS, parseProgress, purchasePet, recordAttempt, type LearningEvent } from "./progress";

const event: LearningEvent = {
  id: "order-1:attempt-1",
  orderId: "order-1",
  vocabularyId: "fruit_apple",
  selectedVocabularyId: "fruit_pear",
  correct: false,
  attemptNumber: 1,
  hintLevel: 0,
  createdAt: "2026-12-24T10:00:00.000Z",
};

describe("player progress ledger", () => {
  it("recovers safely from missing, malformed, or unsupported data", () => {
    expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
    expect(parseProgress("{broken")).toEqual(EMPTY_PROGRESS);
    expect(parseProgress(JSON.stringify({ version: 99 }))).toEqual(EMPTY_PROGRESS);
  });

  it("records incorrect attempts without changing the wallet", () => {
    const next = recordAttempt(EMPTY_PROGRESS, event, 3);
    expect(next.learningEvents).toHaveLength(1);
    expect(next.coins).toBe(0);
    expect(next.completedOrders).toBe(0);
  });

  it("awards a completed order once and ignores duplicate event delivery", () => {
    const correct = { ...event, id: "order-1:attempt-2", correct: true, attemptNumber: 2, hintLevel: 1 };
    const next = recordAttempt(EMPTY_PROGRESS, correct, 3);
    expect(next.coins).toBe(3);
    expect(next.completedOrders).toBe(1);
    expect(recordAttempt(next, correct, 3)).toBe(next);
    const replayWithNewEventId = { ...correct, id: "replayed-event" };
    const replayed = recordAttempt(next, replayWithNewEventId, 3);
    expect(replayed.coins).toBe(3);
    expect(replayed.completedOrders).toBe(1);
  });

  it("rebuilds the wallet from its ledger instead of trusting a stale cached balance", () => {
    const earned = recordAttempt(EMPTY_PROGRESS, { ...event, id: "earned", orderId: "session:order-1", correct: true }, 3);
    const tampered = { ...earned, coins: 999, completedOrders: 99 };
    const restored = parseProgress(JSON.stringify(tampered));
    expect(restored.coins).toBe(3);
    expect(restored.completedOrders).toBe(1);
  });

  it("ignores duplicate rewards for the same order even when transaction IDs differ", () => {
    const base = recordAttempt(EMPTY_PROGRESS, { ...event, id: "first", orderId: "session:order-1", correct: true }, 3);
    const duplicated = {
      ...base,
      walletTransactions: [
        ...base.walletTransactions,
        { id: "forged-second-id", amount: 30, type: "order_reward" as const, referenceId: "session:order-1", createdAt: event.createdAt },
      ],
    };
    const restored = parseProgress(JSON.stringify(duplicated));
    expect(restored.coins).toBe(3);
    expect(restored.completedOrders).toBe(1);
    expect(restored.walletTransactions).toHaveLength(1);
  });

  it("rejects a ledger whose summed balance exceeds safe integer precision", () => {
    const invalid = {
      ...EMPTY_PROGRESS,
      walletTransactions: [
        { id: "reward-a", amount: Number.MAX_SAFE_INTEGER, type: "order_reward", referenceId: "a", createdAt: event.createdAt },
        { id: "reward-b", amount: 1, type: "order_reward", referenceId: "b", createdAt: event.createdAt },
      ],
    };
    expect(parseProgress(JSON.stringify(invalid))).toEqual(EMPTY_PROGRESS);
  });

  it("does not create a transaction for an invalid reward amount", () => {
    const earned = recordAttempt(EMPTY_PROGRESS, { ...event, id: "invalid-reward", correct: true }, -10);
    expect(earned.coins).toBe(0);
    expect(earned.walletTransactions).toHaveLength(0);
  });

  it("allows an affordable pet purchase exactly once and derives ownership from the ledger", () => {
    const earned = recordAttempt(EMPTY_PROGRESS, { ...event, id: "reward", correct: true }, 6);
    const purchase = purchasePet(earned, "parrot", 6, "2026-12-24T11:00:00.000Z");
    expect(purchase.status).toBe("purchased");
    expect(purchase.progress.coins).toBe(0);
    expect(purchase.progress.ownedPetIds).toEqual(["parrot"]);
    expect(purchasePet(purchase.progress, "parrot", 6).status).toBe("already_owned");
    expect(parseProgress(JSON.stringify(purchase.progress)).ownedPetIds).toEqual(["parrot"]);
  });

  it("does not duplicate a pet purchase if the in-memory ownership cache is stale", () => {
    const earned = recordAttempt(EMPTY_PROGRESS, { ...event, id: "reward-stale", correct: true }, 6);
    const purchased = purchasePet(earned, "parrot", 3);
    const staleOwnership = { ...purchased.progress, ownedPetIds: [] };
    const repeated = purchasePet(staleOwnership, "parrot", 3);
    expect(repeated.status).toBe("already_owned");
    expect(repeated.progress.coins).toBe(3);
    expect(repeated.progress.walletTransactions).toHaveLength(2);
  });

  it("does not allow purchases with insufficient funds or invalid prices", () => {
    expect(purchasePet(EMPTY_PROGRESS, "dinosaur", 4).status).toBe("insufficient_funds");
    expect(purchasePet(EMPTY_PROGRESS, "dinosaur", -1).status).toBe("invalid_price");
  });

  it("awards non-order activities without inflating the fruit order count", () => {
    const next = recordAttempt(EMPTY_PROGRESS, { ...event, id: "dino-correct", orderId: "dino-session:egg", correct: true }, 3, "activity_reward");
    expect(next.coins).toBe(3);
    expect(next.completedOrders).toBe(0);
    expect(parseProgress(JSON.stringify(next)).completedOrders).toBe(0);
    expect(parseProgress(JSON.stringify(next)).coins).toBe(3);
  });

  it("awards a non-learning milestone reward once without creating vocabulary evidence", () => {
    const earned = awardActivityReward(EMPTY_PROGRESS, 10, "adventure:campaign:sunny-festival", event.createdAt);
    expect(earned.coins).toBe(10);
    expect(earned.completedOrders).toBe(0);
    expect(earned.learningEvents).toHaveLength(0);
    expect(earned.walletTransactions).toHaveLength(1);
    expect(awardActivityReward(earned, 10, "adventure:campaign:sunny-festival", event.createdAt)).toBe(earned);
    expect(parseProgress(JSON.stringify(earned)).coins).toBe(10);
  });

  it("round-trips valid data through JSON", () => {
    const next = recordAttempt(EMPTY_PROGRESS, event, 3);
    expect(parseProgress(JSON.stringify(next))).toEqual(next);
  });
});
