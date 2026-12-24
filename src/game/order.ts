export type OrderStatus = "awaiting_selection" | "completed";

export type Order = {
  id: string;
  targetFruitId: string;
  status: OrderStatus;
  attempts: number;
  hintLevel: number;
};

export type OrderAction =
  | { type: "incorrect"; order: Order }
  | { type: "completed"; order: Order; reward: number }
  | { type: "ignored"; order: Order };

export function resolveSelection(
  order: Order,
  selectedFruitId: string,
  reward = 3,
): OrderAction {
  if (order.status !== "awaiting_selection") {
    return { type: "ignored", order };
  }

  if (selectedFruitId !== order.targetFruitId) {
    return {
      type: "incorrect",
      order: {
        ...order,
        attempts: order.attempts + 1,
        hintLevel: Math.min(3, order.hintLevel + 1),
      },
    };
  }

  return {
    type: "completed",
    order: { ...order, status: "completed" },
    reward,
  };
}
