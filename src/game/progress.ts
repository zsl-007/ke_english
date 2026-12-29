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
  type: "order_reward" | "activity_reward" | "pet_purchase";
  referenceId: string;
  createdAt: string;
};

export type PlayerProgress = {
  version: 1;
  coins: number;
  completedOrders: number;
  learningEvents: LearningEvent[];
  walletTransactions: WalletTransaction[];
  ownedPetIds: string[];
};

export const EMPTY_PROGRESS: PlayerProgress = {
  version: 1,
  coins: 0,
  completedOrders: 0,
  learningEvents: [],
  walletTransactions: [],
  ownedPetIds: [],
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

    const seenTransactions = new Set<string>();
    const seenReferences = new Set<string>();
    const walletTransactions = candidate.walletTransactions.filter((transaction) => {
      if (!isWalletTransaction(transaction)) return false;
      const referenceKey = `${transaction.type}:${transaction.referenceId}`;
      if (seenTransactions.has(transaction.id) || seenReferences.has(referenceKey)) return false;
      seenTransactions.add(transaction.id);
      seenReferences.add(referenceKey);
      return true;
    });
    const coins = walletTransactions.reduce((total, transaction) => total + transaction.amount, 0);
    if (!Number.isSafeInteger(coins) || coins < 0) return EMPTY_PROGRESS;
    return {
      version: 1,
      coins,
      completedOrders: walletTransactions.filter((item) => item.type === "order_reward").length,
      learningEvents: candidate.learningEvents.filter(isLearningEvent),
      walletTransactions,
      ownedPetIds: [...new Set(walletTransactions.filter((item) => item.type === "pet_purchase").map((item) => item.referenceId))],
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
    ((transaction.type === "order_reward" && transaction.amount! > 0) ||
      (transaction.type === "activity_reward" && transaction.amount! > 0) ||
      (transaction.type === "pet_purchase" && transaction.amount! < 0)) &&
    typeof transaction.referenceId === "string" &&
    typeof transaction.createdAt === "string";
}

export function recordAttempt(
  progress: PlayerProgress,
  event: LearningEvent,
  reward: number,
  rewardType: "order_reward" | "activity_reward" = "order_reward",
  rewardEligible = true,
): PlayerProgress {
  if (progress.learningEvents.some((item) => item.id === event.id)) return progress;
  if (!Number.isSafeInteger(reward) || reward <= 0 || !rewardEligible) return { ...progress, learningEvents: [...progress.learningEvents, event] };

  const learningEvents = [...progress.learningEvents, event];
  if (!event.correct) return { ...progress, learningEvents };

  const transactionId = `${rewardType}:${event.orderId}`;
  if (progress.walletTransactions.some((item) => item.id === transactionId || (item.type === rewardType && item.referenceId === event.orderId))) {
    return { ...progress, learningEvents };
  }
  const nextBalance = progress.coins + reward;
  if (!Number.isSafeInteger(nextBalance)) return { ...progress, learningEvents };

  const transaction: WalletTransaction = {
    id: transactionId,
    amount: reward,
    type: rewardType,
    referenceId: event.orderId,
    createdAt: event.createdAt,
  };
  return {
    version: 1,
    coins: nextBalance,
    completedOrders: progress.completedOrders + (rewardType === "order_reward" ? 1 : 0),
    learningEvents,
    walletTransactions: [...progress.walletTransactions, transaction],
    ownedPetIds: progress.ownedPetIds,
  };
}


export function awardActivityReward(
  progress: PlayerProgress,
  reward: number,
  referenceId: string,
  createdAt = new Date().toISOString(),
): PlayerProgress {
  if (!referenceId || !Number.isSafeInteger(reward) || reward <= 0) return progress;
  const transactionId = `activity_reward:${referenceId}`;
  if (progress.walletTransactions.some((item) =>
    item.id === transactionId || (item.type === "activity_reward" && item.referenceId === referenceId)
  )) return progress;
  const nextBalance = progress.coins + reward;
  if (!Number.isSafeInteger(nextBalance)) return progress;
  const transaction: WalletTransaction = {
    id: transactionId,
    amount: reward,
    type: "activity_reward",
    referenceId,
    createdAt,
  };
  return {
    ...progress,
    coins: nextBalance,
    walletTransactions: [...progress.walletTransactions, transaction],
  };
}

let cachedRaw: string | null | undefined;
let cachedProgress: PlayerProgress = EMPTY_PROGRESS;

export function getProgressSnapshot(): PlayerProgress {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
  } catch {
    return cachedProgress;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedProgress = parseProgress(raw);
  }
  return cachedProgress;
}

export function getServerProgressSnapshot(): PlayerProgress {
  return EMPTY_PROGRESS;
}

export function subscribeProgress(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === PROGRESS_STORAGE_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ke-english-progress", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ke-english-progress", callback);
  };
}

export function saveProgress(progress: PlayerProgress): void {
  const raw = JSON.stringify(progress);
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, raw);
  } catch {
    // Keep this session playable even when browser storage is unavailable.
  }
  cachedRaw = raw;
  cachedProgress = progress;
  window.dispatchEvent(new Event("ke-english-progress"));
}

export type PetPurchaseResult = {
  status: "purchased" | "already_owned" | "insufficient_funds" | "invalid_price";
  progress: PlayerProgress;
};

export function purchasePet(
  progress: PlayerProgress,
  petId: string,
  price: number,
  createdAt = new Date().toISOString(),
): PetPurchaseResult {
  if (!petId || !Number.isSafeInteger(price) || price <= 0) {
    return { status: "invalid_price", progress };
  }
  if (progress.ownedPetIds.includes(petId) || progress.walletTransactions.some((item) => item.id === `pet_purchase:${petId}` || (item.type === "pet_purchase" && item.referenceId === petId))) {
    return { status: "already_owned", progress };
  }
  if (progress.coins < price) {
    return { status: "insufficient_funds", progress };
  }
  const nextBalance = progress.coins - price;
  if (!Number.isSafeInteger(nextBalance)) return { status: "invalid_price", progress };

  const transaction: WalletTransaction = {
    id: `pet_purchase:${petId}`,
    amount: -price,
    type: "pet_purchase",
    referenceId: petId,
    createdAt,
  };
  const next: PlayerProgress = {
    ...progress,
    coins: nextBalance,
    walletTransactions: [...progress.walletTransactions, transaction],
    ownedPetIds: [...progress.ownedPetIds, petId],
  };
  return { status: "purchased", progress: next };
}
