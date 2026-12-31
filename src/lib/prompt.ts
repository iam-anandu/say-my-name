import type { PronounceOption } from "./schema";
import { scriptLanguage, scriptName } from "./scripts";
import { cleanText, normalizeRespelling } from "./text";

/** native: the recommended script. alt: the script of the chosen language. respelling: Latin letters. */
export const SLOTS = ["native", "alt", "respelling"] as const;
export type Slot = (typeof SLOTS)[number];

/** What the person is working with: one sound, spelled up to three ways. */
export type Choice = Record<Slot, string> & {
  /** The suggestion it started from, or null when they typed their own. */
  option: PronounceOption | null;
  active: Slot;
  /** Null until they write a note. An empty string means they removed it. */
  ownNote: string | null;
};

export const EMPTY_CHOICE: Choice = {
  option: null,
  native: "",
  alt: "",
  respelling: "",
  active: "native",
  ownNote: null,
};

export function chooseOption(option: PronounceOption): Choice {
  return {
    ...EMPTY_CHOICE,
    option,
    native: option.nativeScript?.text ?? "",
    alt: option.altScript?.text ?? "",
    respelling: option.respelling,
  };
}

const hasText = (choice: Choice, slot: Slot) => /\p{L}/u.test(choice[slot]);

/** The spellings that can be used, best first. */
export const filledSlots = (choice: Choice) => SLOTS.filter((slot) => hasText(choice, slot));

/** Falls back to the best filled spelling, so an empty field never empties the prompt. */
export function activeSlot(choice: Choice): Slot | null {
  return hasText(choice, choice.active) ? choice.active : (filledSlots(choice)[0] ?? null);
}

export function editSpelling(choice: Choice, slot: Slot, value: string): Choice {
  // Editing a suggestion selects it, so the prompt shows the edit. When people type everything
  // themselves, adding a backup must not take over from the script.
  return { ...choice, [slot]: value, active: choice.option ? slot : choice.active };
}

/** IPA and the suggested note describe the original spelling, so an edited one loses both. */
export function describeSlot(choice: Choice, slot: Slot) {
  const { option } = choice;
  const original =
    slot === "respelling"
      ? option && { text: option.respelling, lang: undefined }
      : slot === "native"
        ? option?.nativeScript
        : option?.altScript;
  const lang = scriptLanguage(choice[slot], original?.lang);
  const spoken = lang ? cleanText(choice[slot]) : normalizeRespelling(choice[slot]);
  const suggestion = spoken === original?.text ? option : null;
  return {
    spoken,
    /** Null for Latin letters. */
    lang,
    ipa: suggestion?.ipa ?? null,
    note: choice.ownNote ?? suggestion?.note ?? "",
  };
}

/** "Recommended" is the best spelling available, whichever kind it is. */
export function slotLabel(choice: Choice, slot: Slot): string {
  if (slot === filledSlots(choice)[0]) return "Recommended";
  if (slot === "respelling") return "Backup";
  return `${scriptName(choice[slot]) ?? "Other"} script`;
}

/** Double quotes would end the quoted spelling early. */
const unquote = (value: string) => cleanText(value).replace(/["\u201c\u201d]/g, "'");

export function buildPrompt(input: {
  name: string;
  spoken: string;
  ipa?: string | null;
  note?: string;
}): string {
  const name = cleanText(input.name);
  const spoken = unquote(input.spoken);
  const note = unquote(input.note ?? "").replace(/\.+$/, "");
  return [
    `Save this to memory, replacing any earlier pronunciation of my name. My name is ${name}.`,
    input.ipa &&
      `Exact pronunciation in IPA: ${input.ipa}. Use the IPA only as a guide and never read the symbols aloud.`,
    `In text, always write "${name}".`,
    `In voice chats, say it as "${spoken}"${note ? ` (${note})` : ""}.`,
    `If your voice reads from text, write "${spoken}" in the spoken reply instead of "${name}".`,
  ]
    .filter(Boolean)
    .join(" ");
}
