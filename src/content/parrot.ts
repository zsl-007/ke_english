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
];
