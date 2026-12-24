export const PROGRESS_STORAGE_KEY = "ke-english.progress.v1";

export type LearningEvent = {
  id: string;
  orderId: string;
  vocabularyId: string;
  selectedVocabularyId: string;
  correct: boolean;
  attemptNumber: number;
  hintLevel: number;
  createdAt: string;
};

export type WalletTransaction = {
  id: string;
  amount: number;
  type: "order_reward";
  referenceId: string;
  createdAt: string;
};

export type PlayerProgress = {
  version: 1;
  coins: number;
  completedOrders: number;
  learningEvents: LearningEvent[];
  walletTransactions: WalletTransaction[];
};

export const EMPTY_PROGRESS: PlayerProgress = {
  version: 1,
  coins: 0,
  completedOrders: 0,
  learningEvents: [],
  walletTransactions: [],
};

export function parseProgress(value: string | null): PlayerProgress {
  if (!value) return EMPTY_PROGRESS;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return EMPTY_PROGRESS;
    const candidate = parsed as Partial<PlayerProgress>;
    if (
      candidate.version !== 1 ||
      !Number.isSafeInteger(candidate.coins) ||
      (candidate.coins ?? -1) < 0 ||
      !Number.isSafeInteger(candidate.completedOrders) ||
      (candidate.completedOrders ?? -1) < 0 ||
      !Array.isArray(candidate.learningEvents) ||
      !Array.isArray(candidate.walletTransactions)
    ) return EMPTY_PROGRESS;
    return {
      version: 1,
      coins: candidate.coins!,
      completedOrders: candidate.completedOrders!,
      learningEvents: candidate.learningEvents.filter(isLearningEvent),
      walletTransactions: candidate.walletTransactions.filter(isWalletTransaction),
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function isLearningEvent(value: unknown): value is LearningEvent {
  if (!value || typeof value !== "object") return false;
  const event = value as Partial<LearningEvent>;
  return typeof event.id === "string" &&
    typeof event.orderId === "string" &&
    typeof event.vocabularyId === "string" &&
    typeof event.selectedVocabularyId === "string" &&
    typeof event.correct === "boolean" &&
    Number.isSafeInteger(event.attemptNumber) &&
    Number.isSafeInteger(event.hintLevel) &&
    typeof event.createdAt === "string";
}

function isWalletTransaction(value: unknown): value is WalletTransaction {
  if (!value || typeof value !== "object") return false;
  const transaction = value as Partial<WalletTransaction>;
  return typeof transaction.id === "string" &&
    Number.isSafeInteger(transaction.amount) &&
    transaction.amount! > 0 &&
    transaction.type === "order_reward" &&
    typeof transaction.referenceId === "string" &&
    typeof transaction.createdAt === "string";
}

export function recordAttempt(
  progress: PlayerProgress,
  event: LearningEvent,
  reward: number,
): PlayerProgress {
  if (progress.learningEvents.some((item) => item.id === event.id)) return progress;

  const learningEvents = [...progress.learningEvents, event];
  if (!event.correct) return { ...progress, learningEvents };

  const transactionId = `order_reward:${event.orderId}`;
  if (progress.walletTransactions.some((item) => item.id === transactionId)) {
    return { ...progress, learningEvents };
  }

  const transaction: WalletTransaction = {
    id: transactionId,
    amount: reward,
    type: "order_reward",
    referenceId: event.orderId,
    createdAt: event.createdAt,
  };
  return {
    version: 1,
    coins: progress.coins + reward,
    completedOrders: progress.completedOrders + 1,
    learningEvents,
    walletTransactions: [...progress.walletTransactions, transaction],
  };
}
