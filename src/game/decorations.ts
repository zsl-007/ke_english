import { MARKET_SHIFTS } from "@/game/market-shift";
import type { PlayerProgress } from "@/game/progress";

export const EQUIPPED_DECORATION_KEY = "ke-english.equipped-decoration.v1";

export type MarketDecoration = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  shiftId: string;
};

export const MARKET_DECORATIONS: readonly MarketDecoration[] = [
  { id: "market_awning_sunrise", name: "晨光遮阳棚", emoji: "🌅", description: "完成早市开张后获得。", shiftId: "morning-rush" },
  { id: "market_lantern_summer", name: "夏日彩灯", emoji: "🏮", description: "完成夏日集市后获得。", shiftId: "summer-market" },
  { id: "market_delivery_basket", name: "配送藤篮", emoji: "🧺", description: "完成岛屿配送日后获得。", shiftId: "island-delivery" },
  { id: "market_festival_banner", name: "水果节旗帜", emoji: "🎏", description: "完成水果节压轴营业后获得。", shiftId: "festival-finale" },
];

export function getOwnedDecorationIds(progress: PlayerProgress): string[] {
  const completedShifts = new Set(
    progress.walletTransactions
      .filter((item) => item.type === "activity_reward" && item.referenceId.startsWith("market-shift:"))
      .map((item) => item.referenceId.slice("market-shift:".length)),
  );
  return MARKET_DECORATIONS.filter((item) => completedShifts.has(item.shiftId)).map((item) => item.id);
}

let cachedRaw: string | null | undefined;
let cachedEquippedId: string | null = null;

export function getEquippedDecorationSnapshot(): string | null {
  try {
    const raw = window.localStorage.getItem(EQUIPPED_DECORATION_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedEquippedId = MARKET_DECORATIONS.some((item) => item.id === raw) ? raw : null;
    }
  } catch {
    // Keep the current in-memory selection when storage is unavailable.
  }
  return cachedEquippedId;
}

export function getServerEquippedDecorationSnapshot(): string | null {
  return null;
}

export function subscribeEquippedDecoration(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === EQUIPPED_DECORATION_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ke-english-decoration", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ke-english-decoration", callback);
  };
}

export function equipDecoration(progress: PlayerProgress, decorationId: string): boolean {
  if (!getOwnedDecorationIds(progress).includes(decorationId)) return false;
  try {
    window.localStorage.setItem(EQUIPPED_DECORATION_KEY, decorationId);
  } catch {
    return false;
  }
  cachedRaw = decorationId;
  cachedEquippedId = decorationId;
  window.dispatchEvent(new Event("ke-english-decoration"));
  return true;
}

export function clearEquippedDecoration(): void {
  try {
    window.localStorage.removeItem(EQUIPPED_DECORATION_KEY);
  } catch {
    // Clearing the main progress ledger still proceeds.
  }
  cachedRaw = null;
  cachedEquippedId = null;
  window.dispatchEvent(new Event("ke-english-decoration"));
}

export function getMarketShiftDecorationId(shiftId: string): string | undefined {
  return MARKET_SHIFTS.find((shift) => shift.id === shiftId)?.decorationId;
}
