export type DinoSupply = { id: string; name: string; emoji: string; hint: string };

export const DINO_SUPPLIES: DinoSupply[] = [
  { id: "dino_egg", name: "egg", emoji: "🥚", hint: "Something a baby dinosaur hatches from." },
  { id: "dino_leaf", name: "leaf", emoji: "🍃", hint: "A dinosaur may eat this green plant." },
  { id: "dino_water", name: "water", emoji: "💧", hint: "A thirsty dinosaur needs a drink of this." },
  { id: "dino_bone", name: "bone", emoji: "🦴", hint: "A fossil clue from long ago." },
  { id: "dino_nest", name: "nest", emoji: "🪺", hint: "A safe place for eggs." },
  { id: "dino_footprint", name: "footprint", emoji: "🐾", hint: "A mark left by a dinosaur's foot." },
];

export const DINO_REQUESTS = [
  { id: "find-egg", supplyId: "dino_egg", sentence: "Please find the egg!" },
  { id: "find-leaf", supplyId: "dino_leaf", sentence: "The dinosaur wants a leaf." },
  { id: "find-water", supplyId: "dino_water", sentence: "Bring some water, please." },
  { id: "find-bone", supplyId: "dino_bone", sentence: "Can you find the bone?" },
  { id: "find-nest", supplyId: "dino_nest", sentence: "Look for the nest!" },
  { id: "find-footprint", supplyId: "dino_footprint", sentence: "Follow the footprint." },
] as const;
