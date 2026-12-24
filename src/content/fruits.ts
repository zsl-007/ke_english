export type Fruit = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  article: "a" | "an" | "some";
};

export const FRUITS: Fruit[] = [
  { id: "fruit_apple", name: "apple", emoji: "🍎", color: "red", article: "an" },
  { id: "fruit_banana", name: "banana", emoji: "🍌", color: "yellow", article: "a" },
  { id: "fruit_orange", name: "orange", emoji: "🍊", color: "orange", article: "an" },
  { id: "fruit_grape", name: "grapes", emoji: "🍇", color: "purple", article: "some" },
  { id: "fruit_pear", name: "pear", emoji: "🍐", color: "green", article: "a" },
  { id: "fruit_peach", name: "peach", emoji: "🍑", color: "pink", article: "a" },
  { id: "fruit_strawberry", name: "strawberry", emoji: "🍓", color: "red", article: "a" },
  { id: "fruit_watermelon", name: "watermelon", emoji: "🍉", color: "green", article: "a" },
  { id: "fruit_pineapple", name: "pineapple", emoji: "🍍", color: "yellow", article: "a" },
  { id: "fruit_mango", name: "mango", emoji: "🥭", color: "orange", article: "a" },
  { id: "fruit_lemon", name: "lemon", emoji: "🍋", color: "yellow", article: "a" },
  { id: "fruit_cherry", name: "cherries", emoji: "🍒", color: "red", article: "some" },
];

export const CUSTOMER_ORDERS = [
  { id: "order-apple", fruitId: "fruit_apple", sentence: "Hello! I want an apple, please." },
  { id: "order-banana", fruitId: "fruit_banana", sentence: "Can I have a banana?" },
  { id: "order-orange", fruitId: "fruit_orange", sentence: "An orange, please!" },
  { id: "order-grapes", fruitId: "fruit_grape", sentence: "I'd like some grapes, please." },
  { id: "order-pear", fruitId: "fruit_pear", sentence: "May I have a pear?" },
  { id: "order-peach", fruitId: "fruit_peach", sentence: "A peach, please!" },
] as const;
