import { describe, expect, it } from "vitest";
import {
  activeSlot,
  buildPrompt,
  chooseOption,
  describeSlot,
  editSpelling,
  EMPTY_CHOICE,
  filledSlots,
  slotLabel,
  type Choice,
} from "@/lib/prompt";
import { goodOptions, latinOption } from "./fixtures";

const promptFor = (name: string, choice: Choice) =>
  buildPrompt({ name, ...describeSlot(choice, activeSlot(choice)!) });

const indian = chooseOption(goodOptions[0]);
const latin = chooseOption(latinOption);

describe("buildPrompt", () => {
  const input = { name: "Anandu", spoken: "अनन्दु", ipa: "/əˈnʌnðuː/", note: "soft th" };

  it("matches the template exactly", () => {
    expect(buildPrompt(input)).toBe(
      `Save this to memory, replacing any earlier pronunciation of my name. My name is Anandu. Exact pronunciation in IPA: /əˈnʌnðuː/. Use the IPA only as a guide and never read the symbols aloud. In text, always write "Anandu". In voice chats, say it as "अनन्दु" (soft th). If your voice reads from text, write "अनन्दु" in the spoken reply instead of "Anandu".`,
    );
  });

  it("leaves out both IPA sentences when IPA is missing", () => {
    const prompt = buildPrompt({ ...input, ipa: null });
    expect(prompt).not.toContain("IPA");
    expect(prompt).toContain(`My name is Anandu. In text, always write`);
  });

  it.each([undefined, "", "  "])("leaves out the brackets when the note is %j", (note) => {
    const prompt = buildPrompt({ ...input, note });
    expect(prompt).toContain(`say it as "अनन्दु". If`);
    expect(prompt).not.toContain("(");
  });

  it("stays on one line and keeps quotes balanced", () => {
    const prompt = buildPrompt({ name: " Ana\n Maria", spoken: `a "b"`, note: "x." });
    expect(prompt).toContain(`My name is Ana Maria. In`);
    expect(prompt).toContain(`say it as "a 'b'" (x). If`);
    expect(prompt).not.toContain("\n");
  });
});

describe("an Indian name", () => {
  it("recommends the script and keeps the others available", () => {
    expect(filledSlots(indian)).toEqual(["native", "alt", "respelling"]);
    expect(filledSlots(indian).map((slot) => slotLabel(indian, slot))).toEqual([
      "Recommended",
      "Malayalam script",
      "Backup",
    ]);
    expect(describeSlot(indian, "native")).toMatchObject({ spoken: "अनन्दु", lang: "hi-IN" });
    expect(describeSlot(indian, "alt").lang).toBe("ml-IN");
  });

  it("puts only the chosen spelling in the prompt", () => {
    expect(promptFor("Anandu", indian)).not.toMatch(/a-none|അ/);
    const backup = promptFor("Anandu", { ...indian, active: "respelling" });
    expect(backup).toContain(`say it as "a-none-dhoo" (the last part`);
    expect(backup).toContain("/əˈnʌnðuː/");
    expect(backup).not.toMatch(/\p{Script=Devanagari}|\p{Script=Malayalam}/u);
  });
});

it("recommends the respelling for a Latin-script name", () => {
  expect(filledSlots(latin)).toEqual(["respelling"]);
  expect(activeSlot(latin)).toBe("respelling");
  expect(slotLabel(latin, "respelling")).toBe("Recommended");
  expect(promptFor("Siobhán", latin)).toContain(`say it as "shi-vawn"`);
});

describe("editing", () => {
  it("clears IPA and note for the edited spelling only, and restores them on undo", () => {
    const edited = editSpelling(indian, "native", "अनंदु");
    expect(describeSlot(edited, "native")).toEqual({ spoken: "अनंदु", lang: "hi-IN", ipa: null, note: "" });
    expect(promptFor("Anandu", edited)).not.toMatch(/IPA|\(/);
    expect(describeSlot(edited, "respelling").ipa).toBe("/əˈnʌnðuː/");
    expect(describeSlot(editSpelling(edited, "native", "अनन्दु"), "native").note).not.toBe("");
  });

  it("selects the edited spelling and lowercases Latin letters", () => {
    const edited = editSpelling(indian, "respelling", "A-NUN-dhoo");
    expect(activeSlot(edited)).toBe("respelling");
    expect(describeSlot(edited, "respelling").spoken).toBe("a-nun-dhoo");
  });

  it("follows the script when a different one is typed", () => {
    expect(describeSlot(editSpelling(indian, "native", "அனந்து"), "native").lang).toBe("ta-IN");
  });

  it("uses the person's own note everywhere, even when they emptied it", () => {
    expect(describeSlot({ ...indian, ownNote: "mine" }, "respelling").note).toBe("mine");
    expect(describeSlot({ ...indian, ownNote: "" }, "native").note).toBe("");
  });
});

describe("typing everything yourself", () => {
  it("works with only a respelling, and the script takes over when added", () => {
    let own = editSpelling(EMPTY_CHOICE, "respelling", "a-none-dhoo");
    expect(activeSlot(own)).toBe("respelling");
    own = editSpelling(own, "native", "अनन्दु");
    expect(activeSlot(own)).toBe("native");
    expect(promptFor("Anandu", own)).toContain(`say it as "अनन्दु". If`);
    expect(activeSlot(editSpelling(own, "respelling", "a-nun-dhoo"))).toBe("native");
    expect(activeSlot(EMPTY_CHOICE)).toBeNull();
  });
});
