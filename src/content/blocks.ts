export type BlockColor = { id: string; name: string; hex: string; hint: string };
export type BlockShape = { id: string; name: string; clipPath?: string; radius?: string; hint: string };
export const BLOCK_COLORS: BlockColor[] = [
  { id: "block_red", name: "red", hex: "#ef6b62", hint: "The color of a ripe strawberry." },
  { id: "block_blue", name: "blue", hex: "#5b9cdb", hint: "The color of a clear summer sky." },
  { id: "block_green", name: "green", hex: "#69b978", hint: "The color of fresh grass." },
  { id: "block_yellow", name: "yellow", hex: "#f2c94c", hint: "The color of the bright sun." },
];
export const BLOCK_SHAPES: BlockShape[] = [
  { id: "shape_square", name: "square", radius: "8px", hint: "It has four equal sides." },
  { id: "shape_circle", name: "circle", radius: "50%", hint: "It is round, with no corners." },
  { id: "shape_triangle", name: "triangle", clipPath: "polygon(50% 0, 100% 100%, 0 100%)", hint: "It has three sides and three corners." },
  { id: "shape_star", name: "star", clipPath: "polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 94%, 50% 72%, 21% 94%, 32% 57%, 2% 35%, 39% 35%)", hint: "It shines in the night sky." },
];
export const BLOCK_BUILDS = [
  { id: "red-square", colorId: "block_red", shapeId: "shape_square", sentence: "Build a red square!" },
  { id: "blue-circle", colorId: "block_blue", shapeId: "shape_circle", sentence: "Build a blue circle!" },
  { id: "green-triangle", colorId: "block_green", shapeId: "shape_triangle", sentence: "Build a green triangle!" },
  { id: "yellow-star", colorId: "block_yellow", shapeId: "shape_star", sentence: "Build a yellow star!" },
  { id: "blue-square", colorId: "block_blue", shapeId: "shape_square", sentence: "Build a blue square!" },
  { id: "green-circle", colorId: "block_green", shapeId: "shape_circle", sentence: "Build a green circle!" },
  { id: "red-triangle", colorId: "block_red", shapeId: "shape_triangle", sentence: "Build a red triangle!" },
  { id: "yellow-circle", colorId: "block_yellow", shapeId: "shape_circle", sentence: "Build a yellow circle!" },
] as const;
