export type ParrotMessage = {
  id: string;
  vocabularyId: string;
  phrase: string;
  prompt: string;
  situation: string;
  hint: string;
};

export const PARROT_MESSAGES: ParrotMessage[] = [
  { id: "greet", vocabularyId: "parrot_hello", phrase: "Hello!", prompt: "Your friend is here. Say hello!", situation: "朋友刚刚来到邮局，向朋友问好。", hint: "This is a friendly greeting." },
  { id: "leave", vocabularyId: "parrot_goodbye", phrase: "Goodbye!", prompt: "Your friend is leaving. Say goodbye!", situation: "朋友准备离开了，和朋友说再见。", hint: "You say this when someone leaves." },
  { id: "thanks", vocabularyId: "parrot_thank_you", phrase: "Thank you!", prompt: "A friend gives you a gift. What do you say?", situation: "朋友送给你一份礼物，表达感谢。", hint: "You say this when someone is kind to you." },
  { id: "please", vocabularyId: "parrot_please", phrase: "Please.", prompt: "Ask Pip for some water politely.", situation: "你想请 Pip 给你一些水，要有礼貌。", hint: "This word makes a request polite." },
  { id: "sorry", vocabularyId: "parrot_sorry", phrase: "Sorry!", prompt: "You bump into your friend. What do you say?", situation: "你不小心碰到了朋友，向朋友道歉。", hint: "You say this after a small mistake." },
  { id: "feelings", vocabularyId: "parrot_how_are_you", phrase: "How are you?", prompt: "Ask your friend how they feel.", situation: "你想关心朋友今天感觉怎么样。", hint: "This is a question about someone's feelings." },
  { id: "happy", vocabularyId: "parrot_im_happy", phrase: "I am happy!", prompt: "Tell Pip that you feel happy.", situation: "你今天很开心，告诉 Pip 你的心情。", hint: "Happy means feeling glad." },
  { id: "fine", vocabularyId: "parrot_im_fine", phrase: "I am fine!", prompt: "Your friend asks, “How are you?” Give a friendly answer.", situation: "朋友问你感觉怎么样，你想回答自己很好。", hint: "This is a positive answer about how you feel." },
  { id: "greet-new-neighbor", vocabularyId: "parrot_hello", phrase: "Hello!", prompt: "A new bird has moved into the tree next door. You meet for the first time. What is a friendly way to start?", situation: "一只新鸟搬到了隔壁树屋。你们第一次见面，想友好地打招呼。", hint: "Choose a greeting for meeting someone, not a farewell." },
  { id: "leave-after-visit", vocabularyId: "parrot_goodbye", phrase: "Goodbye!", prompt: "Your cousin is going home after a fun visit. What can you say as they leave?", situation: "表哥来玩了一下午，现在要回家了。你应该说什么？", hint: "The visit is over and your cousin is leaving." },
  { id: "thank-for-help", vocabularyId: "parrot_thank_you", phrase: "Thank you!", prompt: "Mimi helped you carry a heavy parcel to the post office. Show that you appreciate her help.", situation: "Mimi 帮你把很重的包裹搬到了邮局。你想表达感谢。", hint: "Someone did something helpful for you." },
  { id: "polite-request", vocabularyId: "parrot_please", phrase: "Please.", prompt: "The mailbox is full. Ask Rex to pass you an empty bag in a polite way.", situation: "邮箱旁边没有空袋子了。你想礼貌地请 Rex 递给你一个。", hint: "Add this polite word when asking someone to do something." },
  { id: "apologize-spill", vocabularyId: "parrot_sorry", phrase: "Sorry!", prompt: "You accidentally spill a little water near Pip's letters. What should you say first?", situation: "你不小心把一点水洒在 Pip 的信件旁边。你应该先说什么？", hint: "You made an accident, so acknowledge it." },
  { id: "ask-after-rain", vocabularyId: "parrot_how_are_you", phrase: "How are you?", prompt: "Rex stayed outside in the rain. You want to check how he feels. Which question should you ask?", situation: "Rex 刚刚在雨里待了一会儿。你想关心他的状态，应该问什么？", hint: "Ask a question about another person's condition." },
  { id: "share-good-news", vocabularyId: "parrot_im_happy", phrase: "I am happy!", prompt: "You and Pip found the missing invitation. Tell Pip how you feel about the good news.", situation: "你和 Pip 找回了丢失的邀请函。你想告诉 Pip 自己很开心。", hint: "Describe your own positive feeling." },
  { id: "answer-kindly", vocabularyId: "parrot_im_fine", phrase: "I am fine!", prompt: "Mimi asks, “How are you today?” You feel well and want to answer her.", situation: "Mimi 问你今天怎么样。你感觉很好，想回答她。", hint: "This is an answer to “How are you?”" },
];
