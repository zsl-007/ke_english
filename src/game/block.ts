import type { BlockColor, BlockShape } from "@/content/blocks";
export type BlockBuildChoice = { id: string; colorId: string; shapeId: string };
export function isCorrectBuild(target: BlockBuildChoice, choice: BlockBuildChoice): boolean {
  return target.colorId === choice.colorId && target.shapeId === choice.shapeId;
}
export function buildHint(color: BlockColor, shape: BlockShape, level: number): string {
  return level <= 1 ? "再听一次搭建指令，看看积木的颜色和形状吧！" : `小提示：颜色线索——${color.hint} 形状线索——${shape.hint}`;
}
export function buildChoices(target: BlockBuildChoice, options: readonly BlockBuildChoice[]): BlockBuildChoice[] {
  return [target, ...options.filter((item) => !isCorrectBuild(target, item)).slice(0, 3)];
}
