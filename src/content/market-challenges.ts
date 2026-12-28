export type MarketChallenge = {
  id: string;
  chapter: string;
  sentence: string;
  scene: string;
  hint: string;
  items: { fruitId: string; quantity: number }[];
  choices: string[];
};

export const MARKET_CHALLENGES: MarketChallenge[] = [
  {
    id: "festival-picnic",
    chapter: "第一章 · 水果节野餐",
    sentence: "For the picnic, please pack two red apples and three yellow bananas.",
    scene: "水果节的野餐小队要出发了。请根据采购单，把两种水果和正确数量放进篮子。",
    hint: "Listen for the number words and the fruit names. Two comes before apples; three comes before bananas.",
    items: [{ fruitId: "fruit_apple", quantity: 2 }, { fruitId: "fruit_banana", quantity: 3 }],
    choices: ["fruit_apple", "fruit_banana", "fruit_orange", "fruit_pear"],
  },
  {
    id: "garden-party",
    chapter: "第二章 · 花园派对",
    sentence: "We need one green pear and four sweet strawberries for the party.",
    scene: "花园派对还缺水果。读懂颜色、名称和数量，准备好派对篮子。",
    hint: "Find the color word green, then listen for the number before strawberries.",
    items: [{ fruitId: "fruit_pear", quantity: 1 }, { fruitId: "fruit_strawberry", quantity: 4 }],
    choices: ["fruit_pear", "fruit_strawberry", "fruit_peach", "fruit_lemon"],
  },
  {
    id: "smoothie-stand",
    chapter: "第三章 · 果汁摊开张",
    sentence: "Could you get three oranges and two ripe mangoes for our smoothies?",
    scene: "果汁摊准备开张！这次要听懂两种水果和不同的数量。",
    hint: "The first number belongs to oranges. The second number belongs to mangoes.",
    items: [{ fruitId: "fruit_orange", quantity: 3 }, { fruitId: "fruit_mango", quantity: 2 }],
    choices: ["fruit_orange", "fruit_mango", "fruit_grape", "fruit_pineapple"],
  },
  {
    id: "lemonade-day",
    chapter: "第四章 · 夏日柠檬水",
    sentence: "Please bring five lemons and one big watermelon to the summer stand.",
    scene: "夏日饮品摊需要补货。仔细分辨较大的数量和最后一种水果。",
    hint: "Five is the larger number. One watermelon is also on the list.",
    items: [{ fruitId: "fruit_lemon", quantity: 5 }, { fruitId: "fruit_watermelon", quantity: 1 }],
    choices: ["fruit_lemon", "fruit_watermelon", "fruit_cherry", "fruit_peach"],
  },
];
