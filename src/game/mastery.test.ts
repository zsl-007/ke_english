import { describe, expect, it } from "vitest";
import { buildReviewQueue, projectVocabularyMastery } from "./mastery";
import type { LearningEvent } from "./progress";

function event(overrides: Partial<LearningEvent> = {}): LearningEvent {
  return {
    id: "event-1",
    orderId: "session:order-1",
    vocabularyId: "fruit_apple",
    selectedVocabularyId: "fruit_apple",
    correct: true,
    attemptNumber: 1,
    hintLevel: 0,
    createdAt: "2026-12-20T10:00:00.000Z",
    ...overrides,
  };
}

describe("vocabulary mastery and review scheduling", () => {
  it("does not mark a single correct answer as full mastery", () => {
    const [apple] = projectVocabularyMastery([event()], new Date("2026-12-20T10:01:00Z"));
    expect(apple.score).toBe(100);
    expect(apple.consecutiveCorrect).toBe(1);
    expect(apple.nextReviewAt).toBe("2026-12-22T10:00:00.000Z");
  });

  it("schedules errors sooner and hinted success sooner than independent success", () => {
    const now = new Date("2026-12-20T10:00:00Z");
    const wrong = projectVocabularyMastery([event({ correct: false, selectedVocabularyId: "fruit_pear" })], now)[0];
    const hinted = projectVocabularyMastery([event({ hintLevel: 1 })], now)[0];
    const independent = projectVocabularyMastery([event()], now)[0];
    expect(Date.parse(wrong.nextReviewAt)).toBe(now.getTime() + 10 * 60_000);
    expect(Date.parse(hinted.nextReviewAt)).toBe(now.getTime() + 24 * 60 * 60_000);
    expect(Date.parse(independent.nextReviewAt)).toBe(now.getTime() + 2 * 24 * 60 * 60_000);
  });

  it("builds a due-only queue ordered by earliest due date", () => {
    const now = new Date("2026-12-24T10:00:00Z");
    const mastery = projectVocabularyMastery([
      event({ id: "a", vocabularyId: "fruit_apple", correct: false, createdAt: "2026-12-24T09:00:00Z" }),
      event({ id: "b", vocabularyId: "fruit_pear", correct: true, createdAt: "2026-12-20T09:00:00Z" }),
      event({ id: "c", vocabularyId: "fruit_mango", correct: true, createdAt: "2026-12-24T09:59:00Z" }),
    ], now);
    const queue = buildReviewQueue(mastery, now);
    expect(queue.map((item) => item.vocabularyId)).toEqual(["fruit_apple", "fruit_pear"]);
  });

  it("uses the latest answer when calculating the current streak", () => {
    const result = projectVocabularyMastery([
      event({ id: "1", createdAt: "2026-12-20T10:00:00Z" }),
      event({ id: "2", correct: false, attemptNumber: 2, selectedVocabularyId: "fruit_pear", createdAt: "2026-12-20T10:01:00Z" }),
      event({ id: "3", createdAt: "2026-12-20T10:02:00Z", attemptNumber: 3 }),
      event({ id: "4", createdAt: "2026-12-20T10:03:00Z", attemptNumber: 4 }),
    ])[0];
    expect(result.consecutiveCorrect).toBe(2);
  });
});
