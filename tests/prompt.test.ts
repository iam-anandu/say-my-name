import { describe, expect, it } from "vitest";
import {
  activeVersion,
  buildFirstPrompt,
  buildReplacementPrompt,
  chooseOption,
  currentPrompt,
  describeVersion,
  EMPTY_CHOICE,
  recordCopy,
} from "@/lib/prompt";
import { goodOptions } from "./fixtures";

const option = goodOptions[0];
const note = "dh is the th in 'this'";

describe("copied prompts", () => {
  const input = { name: "Anandu", respelling: "a-none-dhoo", note };

  it("matches the first template exactly", () => {
    expect(buildFirstPrompt(input)).toBe(
      `Save this to memory: my name is Anandu, pronounced "a-none-dhoo" (dh is the th in 'this'). In text, always write "Anandu". In voice chats, say it as "a-none-dhoo". If your voice reads from text, write "a-none-dhoo" in the spoken reply instead of "Anandu".`,
    );
  });

  it("matches the replacement template exactly", () => {
    expect(buildReplacementPrompt(input)).toBe(
      `Update your memory: replace any earlier pronunciation of my name. My name is Anandu, pronounced "a-none-dhoo" (dh is the th in 'this'). In text, always write "Anandu". In voice chats, say it as "a-none-dhoo". If your voice reads from text, write "a-none-dhoo" in the spoken reply instead of "Anandu".`,
    );
  });

  it.each([undefined, "", "   "])("leaves out the brackets when the note is %j", (empty) => {
    for (const build of [buildFirstPrompt, buildReplacementPrompt]) {
      const prompt = build({ ...input, note: empty });
      expect(prompt).toContain(`pronounced "a-none-dhoo". In text`);
      expect(prompt).not.toContain("(");
    }
  });

  it("keeps Unicode names, stays on one line, lowercases and keeps quotes balanced", () => {
    const prompt = buildFirstPrompt({ name: " അനന്തു\n", respelling: `Uh-NUN "x"`, note: "soft." });
    expect(prompt).toContain(`my name is അനന്തു, pronounced "uh-nun 'x'" (soft). In`);
    expect(prompt).not.toContain("\n");
  });
});

describe("versions", () => {
  it("offers words as A and syllables as B, and treats a repeated spelling as one version", () => {
    expect(chooseOption(option, "b")).toMatchObject({ a: "a-none-dhoo", b: "uh-nun-dhoo", active: "b" });
    expect(chooseOption({ ...option, syllableBased: option.wordBased }, "b")).toMatchObject({
      b: "",
      active: "a",
    });
  });

  it("drops the suggested note and stress only for the edited version, and restores them on undo", () => {
    const edited = { ...chooseOption(option, "b"), b: "uh-nun-dhu" };
    expect(describeVersion(edited, "b")).toEqual({ respelling: "uh-nun-dhu", note: "", stress: null });
    expect(describeVersion(edited, "a")).toMatchObject({ note: option.note, stress: 2 });
    expect(describeVersion({ ...edited, b: option.syllableBased }, "b").note).toBe(option.note);
  });

  it("uses the person's own note for both versions, even when they emptied it", () => {
    const own = { ...chooseOption(option, "a"), a: "edited", ownNote: "mine" };
    expect(describeVersion(own, "a").note).toBe("mine");
    expect(describeVersion(own, "b").note).toBe("mine");
    expect(describeVersion({ ...own, ownNote: "" }, "b").note).toBe("");
  });

  it("uses whichever version has text", () => {
    expect(activeVersion({ ...EMPTY_CHOICE, b: "uh" })).toBe("b");
    expect(activeVersion(EMPTY_CHOICE)).toBe("a");
  });
});

describe("currentPrompt", () => {
  const a = chooseOption(option, "a");
  const b = chooseOption(option, "b");
  const first = currentPrompt("Anandu", a, null);

  it("contains only the chosen version", () => {
    expect(first).toContain("a-none-dhoo");
    expect(first).not.toContain("uh-nun-dhoo");
    expect(currentPrompt("Anandu", b, null)).not.toContain("a-none-dhoo");
  });

  it("stays the first prompt until a different version replaces it, then always replaces", () => {
    let history = recordCopy(null, "Anandu", first);
    expect(currentPrompt("Anandu", a, history)).toBe(first);

    const second = currentPrompt("Anandu", b, history);
    expect(second).toMatch(/^Update your memory: .*"uh-nun-dhoo"/);

    history = recordCopy(history, "Anandu", second);
    expect(currentPrompt("Anandu", a, history)).toMatch(/^Update your memory: .*"a-none-dhoo"/);
  });

  it("can replace with the first version itself", () => {
    const history = { name: "Anandu", first, replaced: true };
    const again = currentPrompt("Anandu", a, history);
    expect(again).toMatch(/^Update your memory: .*"a-none-dhoo"/);
    expect(currentPrompt("Anandu", a, recordCopy(history, "Anandu", again))).toBe(again);
  });

  it("replaces after an edit, and starts again for another name", () => {
    const history = recordCopy(null, "Anandu", first);
    expect(currentPrompt("Anandu", { ...a, a: "a-nun-dhoo" }, history)).toMatch(/^Update/);
    expect(currentPrompt("Maya", a, history)).toMatch(/^Save/);
  });
});
