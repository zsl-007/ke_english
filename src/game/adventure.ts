export type AdventureQuest={id:string;npcId:string;npcName:string;greeting:string;prompt:string;promptZh:string;hint:string;choices:string[];choiceTranslations:string[];answer:string;vocabularyId:string;reward:number;};
export const ADVENTURE_QUESTS:AdventureQuest[]=[
{id:"pip-greeting",npcId:"pip",npcName:"Pip",greeting:"Hello, explorer! I'm happy to see you!",prompt:"Pip asks: How are you?",promptZh:"Pip 想知道：你现在感觉怎么样？",hint:"想一想，哪句话表示“我很开心”？",choices:["I'm happy.","Goodbye!","Thank you!"],choiceTranslations:["我很开心","再见","谢谢"],answer:"I'm happy.",vocabularyId:"world_happy",reward:5},
{id:"rex-apple",npcId:"rex",npcName:"Rex",greeting:"Roar! Can you help me, friend?",prompt:"Find the red apple. Which one is red?",promptZh:"Rex 想请你找一找红色的苹果。",hint:"red 是红色。仔细看看颜色。",choices:["A blue star","A red apple","A green leaf"],choiceTranslations:["蓝色的星星","红色的苹果","绿色的叶子"],answer:"A red apple",vocabularyId:"world_red",reward:5},
{id:"mimi-direction",npcId:"mimi",npcName:"Mimi",greeting:"Welcome to my little garden!",prompt:"The flower is next to the tree. Where is it?",promptZh:"花朵在树旁边。它在哪里？",hint:"next to 表示“在……旁边”。",choices:["Beside the tree","Under the water","Behind the mountain"],choiceTranslations:["在树旁边","在水下","在山后面"],answer:"Beside the tree",vocabularyId:"world_next_to",reward:5}];
export function isAdventureAnswerCorrect(quest:AdventureQuest,answer:string){return quest.choices.includes(answer)&&answer===quest.answer;}
export function getAdventureQuest(id:string){return ADVENTURE_QUESTS.find(q=>q.id===id);}

export const ADVENTURE_CAMPAIGN_ORDER_ID = "adventure:campaign:sunny-festival";
export const ADVENTURE_CAMPAIGN_REWARD = 10;

export function getAdventureCampaignStatus(completedQuestIds: readonly string[]) {
  const completed = new Set(completedQuestIds);
  const completedCount = ADVENTURE_QUESTS.filter((quest) => completed.has(quest.id)).length;
  return {
    completedCount,
    total: ADVENTURE_QUESTS.length,
    complete: completedCount === ADVENTURE_QUESTS.length,
  };
}
