export type AdventureQuest={id:string;npcId:string;npcName:string;greeting:string;prompt:string;hint:string;choices:string[];answer:string;vocabularyId:string;reward:number;};
export const ADVENTURE_QUESTS:AdventureQuest[]=[
{id:"pip-greeting",npcId:"pip",npcName:"Pip",greeting:"Hello, explorer! I'm happy to see you!",prompt:"Pip asks: How are you?",hint:"想一想，哪句话表示“我很开心”？",choices:["I'm happy.","Goodbye!","Thank you!"],answer:"I'm happy.",vocabularyId:"world_happy",reward:5},
{id:"rex-apple",npcId:"rex",npcName:"Rex",greeting:"Roar! Can you help me, friend?",prompt:"Find the red apple. Which one is red?",hint:"red 是红色。仔细看看颜色。",choices:["A blue star","A red apple","A green leaf"],answer:"A red apple",vocabularyId:"world_red",reward:5},
{id:"mimi-direction",npcId:"mimi",npcName:"Mimi",greeting:"Welcome to my little garden!",prompt:"The flower is next to the tree. Where is it?",hint:"next to 表示“在……旁边”。",choices:["Beside the tree","Under the water","Behind the mountain"],answer:"Beside the tree",vocabularyId:"world_next_to",reward:5}];
export function isAdventureAnswerCorrect(quest:AdventureQuest,answer:string){return quest.choices.includes(answer)&&answer===quest.answer;}
export function getAdventureQuest(id:string){return ADVENTURE_QUESTS.find(q=>q.id===id);}
