import { describe, expect, it } from "vitest";
import { buildPrompt, editDisplay } from "@/lib/prompt";

describe("buildPrompt", () => {
  it("matches the template exactly", () => {
    expect(
      buildPrompt({ name: "Anandu", display: "uh-NUN-thoo", note: "soft th as in 'this'" }),
    ).toBe(
      `Save this to memory: my name is Anandu, pronounced "uh-NUN-thoo" (soft th as in 'this'). In text, always write "Anandu". In voice chats, say it as "uh-NUN-thoo". If your voice reads from text, use that respelling when speaking.`,
    );
  });

  it.each([undefined, "", "   "])("leaves out the brackets when the note is %j", (note) => {
    const prompt = buildPrompt({ name: "Anandu", display: "uh-NUN-thoo", note });
    expect(prompt).toContain(`pronounced "uh-NUN-thoo". In text`);
    expect(prompt).not.toContain("(");
  });

  it("keeps Unicode names as written", () => {
    expect(buildPrompt({ name: "അനന്തു", display: "uh-NUN-thoo" })).toContain(
      `always write "അനന്തു"`,
    );
  });

  it("stays on one line and keeps the respelling's quotes balanced", () => {
    const prompt = buildPrompt({ name: " Ana\n Maria ", display: `AH-na "x"`, note: "soft n." });
    expect(prompt).not.toContain("\n");
    expect(prompt).toContain(`my name is Ana Maria, pronounced "AH-na 'x'" (soft n). In`);
  });
});

describe("editDisplay", () => {
  const suggested = { display: "uh-NUN-thoo", note: "soft th", noteIsSuggested: true };

  it("clears a suggested note when the respelling changes", () => {
    expect(editDisplay(suggested, "uh-NUN-doo")).toEqual({
      display: "uh-NUN-doo",
      note: "",
      noteIsSuggested: false,
    });
  });

  it("keeps the note when nothing changed", () => {
    expect(editDisplay(suggested, suggested.display)).toBe(suggested);
  });

  it("keeps a note the user wrote", () => {
    const own = { display: "a", note: "mine", noteIsSuggested: false };
    expect(editDisplay(own, "ab").note).toBe("mine");
  });
});
