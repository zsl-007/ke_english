import { MARKET_CHALLENGES } from "@/content/market-challenges";
import type { PlayerProgress } from "@/game/progress";

export type MarketShift = {
  id: string;
  title: string;
  description: string;
  challengeIds: readonly string[];
  bonusCoins: number;
  decorationId: string;
};

export const MARKET_SHIFTS: readonly MarketShift[] = [
  {
    id: "morning-rush",
    title: "早市开张",
    description: "接待野餐队、花园派对和果汁摊的顾客。",
    challengeIds: ["festival-picnic", "garden-party", "smoothie-stand"],
    bonusCoins: 8,
    decorationId: "market_awning_sunrise",
  },
  {
    id: "summer-market",
    title: "夏日集市",
    description: "为饮品摊、校园义卖会和新朋友准备水果。",
    challengeIds: ["lemonade-day", "school-fair", "welcome-basket"],
    bonusCoins: 10,
    decorationId: "market_lantern_summer",
  },
  {
    id: "island-delivery",
    title: "岛屿配送日",
    description: "整理探险补给、沙拉订单和市集配送。",
    challengeIds: ["camp-supplies", "fruit-salad", "market-delivery"],
    bonusCoins: 12,
    decorationId: "market_delivery_basket",
  },
  {
    id: "festival-finale",
    title: "水果节压轴营业",
    description: "完成热带果汁比赛、惊喜野餐和庆典采购。",
    challengeIds: ["tropical-juice", "picnic-surprise", "grand-finale"],
    bonusCoins: 15,
    decorationId: "market_festival_banner",
  },
] as const;

export type MarketShiftProgress = {
  shift: MarketShift;
  completedOrderIds: string[];
  completedCount: number;
  totalOrders: number;
  isComplete: boolean;
  nextChallengeId: string | null;
};

export function getCompletedMarketOrderIds(progress: PlayerProgress): Set<string> {
  return new Set(
    progress.walletTransactions
      .filter((transaction) => transaction.type === "activity_reward")
      .map((transaction) => transaction.referenceId)
      .filter((referenceId) => referenceId.startsWith("market-order:"))
      .map((referenceId) => referenceId.slice("market-order:".length)),
  );
}

export function getMarketShiftProgress(
  shift: MarketShift,
  completedOrderIds: ReadonlySet<string>,
): MarketShiftProgress {
  const completedIds = shift.challengeIds.filter((id) => completedOrderIds.has(id));
  const nextChallengeId = shift.challengeIds.find((id) => !completedOrderIds.has(id)) ?? null;
  return {
    shift,
    completedOrderIds: completedIds,
    completedCount: completedIds.length,
    totalOrders: shift.challengeIds.length,
    isComplete: completedIds.length === shift.challengeIds.length,
    nextChallengeId,
  };
}

export function getMarketShiftByChallenge(challengeId: string): MarketShift | undefined {
  return MARKET_SHIFTS.find((shift) => shift.challengeIds.includes(challengeId));
}

export function isMarketShiftCatalogValid(): boolean {
  const challengeIds = new Set(MARKET_CHALLENGES.map((challenge) => challenge.id));
  const scheduledIds = MARKET_SHIFTS.flatMap((shift) => shift.challengeIds);
  return scheduledIds.length === challengeIds.size &&
    new Set(scheduledIds).size === scheduledIds.length &&
    scheduledIds.every((id) => challengeIds.has(id)) &&
    MARKET_SHIFTS.every((shift) => shift.challengeIds.length === 3 && shift.bonusCoins > 0 && Boolean(shift.decorationId));
}
