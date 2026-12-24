export type Companion = {
  id: string;
  name: string;
  species: string;
  emoji: string;
  price: number;
  description: string;
};

export const COMPANIONS: Companion[] = [
  { id: "parrot", name: "Pip", species: "Parrot", emoji: "🦜", price: 6, description: "A cheerful helper who loves new words." },
  { id: "dinosaur", name: "Rex", species: "Little dinosaur", emoji: "🦕", price: 9, description: "A gentle explorer with a big smile." },
  { id: "rabbit", name: "Clover", species: "Rabbit", emoji: "🐰", price: 3, description: "A calm friend for quiet practice." },
];
