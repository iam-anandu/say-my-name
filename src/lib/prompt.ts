import type { PronounceOption } from "./schema";
import { cleanText, normalizeRespelling } from "./text";

export type Version = "a" | "b";

/** What the person is working with: one sound, spelled up to two ways. */
export type Choice = {
  /** The suggestion it started from, or null when they typed their own. */
  option: PronounceOption | null;
  a: string;
  b: string;
  active: Version;
  /** Null until they write a note. An empty string means they removed it. */
  ownNote: string | null;
};

export const EMPTY_CHOICE: Choice = { option: null, a: "", b: "", active: "a", ownNote: null };

/** Version A uses real words, version B uses phonetic syllables. */
export function chooseOption(option: PronounceOption, active: Version): Choice {
  // The same spelling twice is no backup, so treat it as a single version.
  const b = option.syllableBased === option.wordBased ? "" : option.syllableBased;
  return { option, a: option.wordBased, b, active: b ? active : "a", ownNote: null };
}

export const otherVersion = (version: Version): Version => (version === "a" ? "b" : "a");

export const hasText = (choice: Choice, version: Version) => /\p{L}/u.test(choice[version]);

/** Falls back to the version that has text, so emptying one field never empties the prompt. */
export function activeVersion(choice: Choice): Version {
  const other = otherVersion(choice.active);
  return !hasText(choice, choice.active) && hasText(choice, other) ? other : choice.active;
}

/** The suggestion's note and stress describe its own spelling, so they stop applying once it is edited. */
export function describeVersion(choice: Choice, version: Version) {
  const original =
    version === "a" ? choice.option?.wordBased : choice.option?.syllableBased;
  const respelling = normalizeRespelling(choice[version]);
  const suggestion = respelling === original ? choice.option : null;
  return {
    respelling,
    note: choice.ownNote ?? suggestion?.note ?? "",
    stress: suggestion?.stress ?? null,
  };
}

/** Double quotes would end the quoted respelling early. */
const unquote = (value: string) => cleanText(value).replace(/["\u201c\u201d]/g, "'");

type PromptInput = { name: string; respelling: string; note?: string };

function describePronunciation(input: PromptInput) {
  const name = cleanText(input.name);
  const respelling = unquote(normalizeRespelling(input.respelling));
  const note = unquote(input.note ?? "").replace(/\.+$/, "");
  return {
    intro: `y name is ${name}, pronounced "${respelling}"${note ? ` (${note})` : ""}. `,
    rules:
      `In text, always write "${name}". In voice chats, say it as "${respelling}". ` +
      `If your voice reads from text, write "${respelling}" in the spoken reply instead of "${name}".`,
  };
}

export function buildFirstPrompt(input: PromptInput): string {
  const { intro, rules } = describePronunciation(input);
  return `Save this to memory: m${intro}${rules}`;
}

export function buildReplacementPrompt(input: PromptInput): string {
  const { intro, rules } = describePronunciation(input);
  return `Update your memory: replace any earlier pronunciation of my name. M${intro}${rules}`;
}

/** What has been copied for this name. It lives only in the open page. */
export type CopyHistory = { name: string; first: string; replaced: boolean } | null;

/**
 * The first prompt until something has been copied. After that, a different version or edit
 * gets the replacement prompt, because the assistant may already remember the old one.
 */
export function currentPrompt(name: string, choice: Choice, history: CopyHistory): string {
  const input = { name, ...describeVersion(choice, activeVersion(choice)) };
  const first = buildFirstPrompt(input);
  if (history?.name !== name) return first;
  return !history.replaced && history.first === first ? first : buildReplacementPrompt(input);
}

export function recordCopy(history: CopyHistory, name: string, prompt: string): CopyHistory {
  if (history?.name !== name) return { name, first: prompt, replaced: false };
  return { ...history, replaced: history.replaced || prompt !== history.first };
}
