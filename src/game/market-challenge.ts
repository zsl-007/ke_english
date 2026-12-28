import type { MarketChallenge } from "@/content/market-challenges";

export type MarketCart = Record<string, number>;

export function getMarketCartTotal(challenge: MarketChallenge, cart: MarketCart): number {
  return challenge.choices.reduce((total, fruitId) => total + (cart[fruitId] ?? 0) * (challenge.unitPrices[fruitId] ?? 0), 0);
}

export function marketCartQuantitiesCorrect(challenge: MarketChallenge, cart: MarketCart): boolean {
  const expected = new Map(challenge.items.map((item) => [item.fruitId, item.quantity]));
  return challenge.choices.every((fruitId) => (cart[fruitId] ?? 0) === (expected.get(fruitId) ?? 0));
}

export function marketCartWithinBudget(challenge: MarketChallenge, cart: MarketCart): boolean {
  return getMarketCartTotal(challenge, cart) <= challenge.budget;
}

export function isMarketCartCorrect(challenge: MarketChallenge, cart: MarketCart): boolean {
  return marketCartQuantitiesCorrect(challenge, cart) && marketCartWithinBudget(challenge, cart);
}

export function marketItemIsCorrect(challenge: MarketChallenge, fruitId: string, quantity: number): boolean {
  return challenge.items.some((item) => item.fruitId === fruitId && item.quantity === quantity);
}

export function adjustMarketQuantity(cart: MarketCart, fruitId: string, delta: number): MarketCart {
  const next = Math.max(0, Math.min(5, (cart[fruitId] ?? 0) + delta));
  return { ...cart, [fruitId]: next };
}
