export type Companion = {
  id: string;
  name: string;
  species: string;
  emoji: string;
  price: number;
  description: string;
};

export const COMPANIONS: Companion[] = [
  { id: "parrot", name: "Pip", species: "鹦鹉", emoji: "🦜", price: 6, description: "喜欢学习新单词的快乐小帮手。" },
  { id: "dinosaur", name: "Rex", species: "小恐龙", emoji: "🦕", price: 9, description: "温柔又爱探索的小恐龙。" },
  { id: "rabbit", name: "Clover", species: "兔子", emoji: "🐰", price: 3, description: "陪你安静练习的贴心伙伴。" },
];
