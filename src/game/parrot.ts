import type { ParrotMessage } from "@/content/parrot";

export function chooseParrotReply(messages: ParrotMessage[], targetId: string, selectedId: string): "correct" | "incorrect" {
  const hasTarget = messages.some((item) => item.id === targetId);
  const hasSelection = messages.some((item) => item.id === selectedId);
  return hasTarget && hasSelection && targetId === selectedId ? "correct" : "incorrect";
}

export function parrotHint(message: ParrotMessage, level: number): string {
  return level <= 1 ? "再听一遍 Pip 的留言，想想这个情境需要怎样的表达吧！" : `小提示：${message.hint}`;
}

export function parrotChoices<T extends Pick<ParrotMessage, "id" | "vocabularyId">>(target: T, options: readonly T[], roundIndex: number): T[] {
  // Different message scenarios can share the same reply phrase. Keep distractors
  // semantically distinct so a round never shows duplicate-looking answer cards.
  const others = options.filter((item) => item.id !== target.id && item.vocabularyId !== target.vocabularyId);
  const start = (roundIndex * 3) % others.length;
  return [target, ...Array.from({ length: Math.min(3, others.length) }, (_, index) => others[(start + index) % others.length])];
}
