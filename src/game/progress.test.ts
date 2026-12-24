import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, parseProgress, recordAttempt, type LearningEvent } from "./progress";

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

  it("does not create a transaction for an invalid reward amount", () => {
    const earned = recordAttempt(EMPTY_PROGRESS, { ...event, id: "invalid-reward", correct: true }, -10);
    expect(earned.coins).toBe(0);
    expect(earned.walletTransactions).toHaveLength(0);
  });

  it("round-trips valid data through JSON", () => {
    const next = recordAttempt(EMPTY_PROGRESS, event, 3);
    expect(parseProgress(JSON.stringify(next))).toEqual(next);
  });
});
