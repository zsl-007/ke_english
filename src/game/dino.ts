import type { DinoSupply } from "@/content/dino";

export type DinoRound = { index: number; attempts: number; hintLevel: number; completed: boolean };

export function chooseDinoSupply(supplies: DinoSupply[], targetId: string, selectedId: string): "correct" | "incorrect" {
  return supplies.some((item) => item.id === targetId) && supplies.some((item) => item.id === selectedId) && targetId === selectedId ? "correct" : "incorrect";
}

export function dinoHint(supply: DinoSupply, level: number): string {
  return level <= 1 ? "再听一次恐龙小伙伴的请求吧！" : `小提示：${supply.hint} ${supply.emoji}`;
}
