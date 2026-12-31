import { cleanText } from "./text";

export type Choice = {
  display: string;
  note: string;
  /** True while the note is the one that came with the suggestion. */
  noteIsSuggested: boolean;
};

/** Double quotes would end the quoted respelling early. */
const unquote = (value: string) => cleanText(value).replace(/["\u201c\u201d]/g, "'");

export function buildPrompt(input: { name: string; display: string; note?: string }): string {
  const name = cleanText(input.name);
  const display = unquote(input.display);
  const note = unquote(input.note ?? "").replace(/\.+$/, "");
  const detail = note ? ` (${note})` : "";

  return (
    `Save this to memory: my name is ${name}, pronounced "${display}"${detail}. ` +
    `In text, always write "${name}". In voice chats, say it as "${display}". ` +
    `If your voice reads from text, use that respelling when speaking.`
  );
}

/** A suggested note describes the old respelling, so it goes. A note the user wrote stays. */
export function editDisplay(choice: Choice, display: string): Choice {
  if (display === choice.display) return choice;
  return choice.noteIsSuggested
    ? { display, note: "", noteIsSuggested: false }
    : { ...choice, display };
}
