import {describe,expect,it} from "vitest";import{ADVENTURE_QUESTS,getAdventureCampaignStatus,getAdventureQuest,isAdventureAnswerCorrect}from"./adventure";
describe("adventure quests",()=>{it("has unique IDs and valid rewards",()=>{expect(new Set(ADVENTURE_QUESTS.map(q=>q.id)).size).toBe(3);expect(ADVENTURE_QUESTS.every(q=>q.reward>0&&q.choices.includes(q.answer))).toBe(true);});it("accepts only the intended answer",()=>{const q=ADVENTURE_QUESTS[0];expect(isAdventureAnswerCorrect(q,q.answer)).toBe(true);expect(isAdventureAnswerCorrect(q,"not an answer")).toBe(false);expect(isAdventureAnswerCorrect(q,q.choices[1])).toBe(false);});it("returns undefined for unknown quest",()=>expect(getAdventureQuest("missing")).toBeUndefined());});

it("tracks the three-part island festival campaign", () => {
  const first = getAdventureCampaignStatus(["pip-greeting"]);
  expect(first).toEqual({ completedCount: 1, total: 3, complete: false });
  const all = getAdventureCampaignStatus(["pip-greeting", "rex-apple", "mimi-direction", "pip-greeting"]);
  expect(all).toEqual({ completedCount: 3, total: 3, complete: true });
});


import { getInvitationHuntStatus, INVITATION_ITEMS } from "./adventure";
describe("Pip invitation hunt", () => {
  it("defines three unique collectible clues with map positions", () => {
    expect(new Set(INVITATION_ITEMS.map((item) => item.id)).size).toBe(3);
    expect(INVITATION_ITEMS.every((item) => Number.isFinite(item.x) && Number.isFinite(item.z))).toBe(true);
  });
  it("tracks partial, complete, duplicate, and unknown collection IDs safely", () => {
    expect(getInvitationHuntStatus(["blue-envelope"])).toEqual({ collectedCount: 1, total: 3, complete: false });
    expect(getInvitationHuntStatus(["blue-envelope", "yellow-ribbon", "red-stamp", "blue-envelope", "unknown"]).complete).toBe(true);
    expect(getInvitationHuntStatus([]).collectedCount).toBe(0);
  });
});
