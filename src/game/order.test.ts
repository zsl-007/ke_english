import { describe, expect, it } from "vitest";
import { resolveSelection, type Order } from "./order";

const order: Order = {
  id: "order-1",
  targetFruitId: "fruit_apple",
  status: "awaiting_selection",
  attempts: 0,
  hintLevel: 0,
};

describe("resolveSelection", () => {
  it("records an incorrect attempt without changing the order status", () => {
    const result = resolveSelection(order, "fruit_pear");
    expect(result.type).toBe("incorrect");
    if (result.type !== "incorrect") return;
    expect(result.order.attempts).toBe(1);
    expect(result.order.hintLevel).toBe(1);
    expect(result.order.status).toBe("awaiting_selection");
  });

  it("increases hints gradually and caps them at level three", () => {
    const result = resolveSelection({ ...order, attempts: 3, hintLevel: 3 }, "fruit_pear");
    expect(result.type).toBe("incorrect");
    if (result.type === "incorrect") expect(result.order.hintLevel).toBe(3);
  });

  it("rewards a correct selection exactly once at the domain boundary", () => {
    const result = resolveSelection(order, "fruit_apple", 3);
    expect(result.type).toBe("completed");
    if (result.type !== "completed") return;
    expect(result.reward).toBe(3);
    expect(result.order.status).toBe("completed");
    expect(resolveSelection(result.order, "fruit_apple").type).toBe("ignored");
  });

  it("ignores any selection after the order is completed", () => {
    expect(resolveSelection({ ...order, status: "completed" }, "fruit_apple").type).toBe("ignored");
  });
});
