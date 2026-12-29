import { describe, expect, it } from "vitest";
import { PARROT_MESSAGES } from "../content/parrot";
import { chooseParrotReply, parrotChoices, parrotHint } from "./parrot";

describe("Parrot Post", () => {
  it("accepts only the phrase that fits the message", () => {
    expect(chooseParrotReply(PARROT_MESSAGES, "greet", "greet")).toBe("correct");
    expect(chooseParrotReply(PARROT_MESSAGES, "greet", "thanks")).toBe("incorrect");
    expect(chooseParrotReply(PARROT_MESSAGES, "missing", "greet")).toBe("incorrect");
  });
  it("provides progressive hints without revealing the answer immediately", () => {
    expect(parrotHint(PARROT_MESSAGES[0], 1)).toContain("再听一遍");
    expect(parrotHint(PARROT_MESSAGES[0], 2)).toContain("friendly greeting");
  });
  it("offers four distinct reply cards including the target", () => {
    const choices = parrotChoices(PARROT_MESSAGES[0], PARROT_MESSAGES, 0);
    expect(choices).toHaveLength(4);
    expect(new Set(choices.map((item) => item.id)).size).toBe(4);
    expect(new Set(choices.map((item) => item.vocabularyId)).size).toBe(4);
    expect(choices.some((item) => item.id === "greet")).toBe(true);
  });
});
