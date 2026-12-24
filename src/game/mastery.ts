import type { LearningEvent } from "./progress";

export type VocabularyMastery = {
  vocabularyId: string;
  attempts: number;
  correctAttempts: number;
  firstTryCorrect: number;
  hintAssisted: number;
  consecutiveCorrect: number;
  score: number;
  lastPracticedAt: string;
  nextReviewAt: string;
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function validTime(value: string): number {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Conservative evidence-based projection: one correct answer never means mastery. */
export function projectVocabularyMastery(
  events: LearningEvent[],
  now = new Date(),
): VocabularyMastery[] {
  const byWord = new Map<string, LearningEvent[]>();
  for (const event of events) {
    const group = byWord.get(event.vocabularyId) ?? [];
    group.push(event);
    byWord.set(event.vocabularyId, group);
  }

  return [...byWord.entries()].map(([vocabularyId, wordEvents]) => {
    const ordered = [...wordEvents].sort((a, b) => validTime(a.createdAt) - validTime(b.createdAt));
    const correctAttempts = ordered.filter((event) => event.correct);
    const firstTryCorrect = ordered.filter((event) => event.correct && event.attemptNumber === 1);
    const hintAssisted = ordered.filter((event) => event.hintLevel > 0);
    let consecutiveCorrect = 0;
    for (let index = ordered.length - 1; index >= 0; index -= 1) {
      if (!ordered[index].correct || ordered[index].hintLevel > 0) break;
      consecutiveCorrect += 1;
    }

    const attempts = ordered.length;
    const accuracy = attempts ? correctAttempts.length / attempts : 0;
    const independence = attempts ? firstTryCorrect.length / attempts : 0;
    const evidenceConfidence = Math.min(1, attempts / 5);
    const score = Math.round(Math.min(100, accuracy * 55 + independence * 45) * evidenceConfidence);
    const latest = ordered[ordered.length - 1];
    const lastPracticedAt = latest?.createdAt ?? now.toISOString();

    // Errors get a short revisit; hinted/correct answers get progressively longer spacing.
    const interval = !latest?.correct
      ? 10 * MINUTE
      : latest.hintLevel > 0
        ? DAY
        : consecutiveCorrect <= 1
          ? 2 * DAY
          : consecutiveCorrect === 2
            ? 4 * DAY
            : 7 * DAY;

    return {
      vocabularyId,
      attempts,
      correctAttempts: correctAttempts.length,
      firstTryCorrect: firstTryCorrect.length,
      hintAssisted: hintAssisted.length,
      consecutiveCorrect,
      score,
      lastPracticedAt,
      nextReviewAt: new Date(validTime(lastPracticedAt) + interval).toISOString(),
    };
  });
}

export function buildReviewQueue(
  mastery: VocabularyMastery[],
  now = new Date(),
): VocabularyMastery[] {
  const timestamp = now.getTime();
  return mastery
    .filter((item) => validTime(item.nextReviewAt) <= timestamp)
    .sort((a, b) => {
      const dueDifference = validTime(a.nextReviewAt) - validTime(b.nextReviewAt);
      return dueDifference || a.score - b.score;
    });
}
