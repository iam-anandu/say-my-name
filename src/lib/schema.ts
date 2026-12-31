import { z } from "zod";
import { LIMITS, OPTION_COUNT } from "./config";
import { hasLatin, scriptLanguage } from "./scripts";
import { cleanText, normalizeRespelling, removeSilentH, writeHalfN } from "./text";

const text = (max: number) =>
  z
    .string()
    // Bound the raw value first so a huge string is never processed.
    .max(max * 4)
    .transform(cleanText)
    .pipe(z.string().max(max));

const optionalText = (max: number) =>
  text(max)
    .optional()
    .transform((value) => value || undefined);

export const requestSchema = z.object({
  name: text(LIMITS.name).refine((value) => /\p{L}/u.test(value), "Enter a name"),
  language: optionalText(LIMITS.language),
  hint: optionalText(LIMITS.hint),
});

export type PronounceRequest = z.infer<typeof requestSchema>;

/**
 * A new copy each time. A shared one is sent as a "$ref" with a description beside it, which most
 * hosts of OpenAI models reject.
 */
const modelScript = () =>
  z
    .object({
      text: z.string().describe('The name as it sounds, e.g. "अनन्दु"'),
      lang: z.string().describe('Language code for a voice that reads this script, e.g. "hi-IN"'),
    })
    .nullable();

/**
 * What the model is asked for. IPA comes first so the spellings are written to match it.
 * Length, spelling and difference rules are checked below.
 */
export const modelOutputSchema = z.object({
  options: z.array(
    z.object({
      ipa: z.string().describe('The reference sound, e.g. "/əˈnʌnðuː/"'),
      nativeScript: modelScript().describe("Main non-Latin script, or null if none suits the name"),
      altScript: modelScript().describe(
        "The same sound in the script of the user's chosen language, or null if there is none or it is already used",
      ),
      respelling: z.string().describe('Simple lowercase Latin fallback, e.g. "a-none-dhoo"'),
      note: z
        .string()
        .describe("Under 20 words of plain English about tricky sounds and stress, no phonetic symbols"),
    }),
  ),
});

/** Always "/…/". Anything that does not look like IPA becomes null, and the prompt leaves it out. */
const ipaSchema = z.string().transform((value) => {
  const symbols = cleanText(value).replace(/^[/[\s]+|[/\]\s]+$/g, "");
  const looksRight = /^[\p{L}\p{M}\p{Sk}.‿|() -]+$/u.test(symbols) && /\p{L}/u.test(symbols);
  return looksRight && symbols.length <= LIMITS.ipa ? `/${symbols}/` : null;
});

/** An unusable script becomes null, which makes the respelling the main version. */
const scriptSchema = z
  .object({ text: z.string(), lang: z.string() })
  .nullable()
  .transform((script) => {
    const text = writeHalfN(cleanText(script?.text ?? ""));
    const lang = scriptLanguage(text, script?.lang.trim());
    const usable = lang && !hasLatin(text) && !/["\d]/.test(text) && text.length <= LIMITS.spelling;
    return usable ? { text, lang } : null;
  });

const PHONETIC = /[\u0250-\u02ff\u0300-\u036f\u0370-\u03ff]|\/[^/\s]+\//u;

const optionSchema = z
  .object({
    ipa: ipaSchema,
    nativeScript: scriptSchema,
    altScript: scriptSchema,
    respelling: z
      .string()
      .max(LIMITS.spelling)
      .transform(normalizeRespelling)
      // Plain letters only: this is what keeps IPA and other scripts out of the fallback.
      .pipe(z.string().regex(/^[a-z]+(?:[-' ]+[a-z]+)*$/))
      .transform(removeSilentH),
    note: z
      .string()
      .transform(cleanText)
      .pipe(z.string().min(1).max(LIMITS.note))
      .refine((value) => !PHONETIC.test(value), "Notes must be plain English"),
  })
  .transform((option) => {
    // Devanagari is always the main script for Indian names, but models sometimes swap the two.
    const swapped = /\p{Script=Devanagari}/u.test(option.altScript?.text ?? "");
    const [main, second] = swapped
      ? [option.altScript, option.nativeScript]
      : [option.nativeScript, option.altScript];
    const nativeScript = main ?? second;
    return { ...option, nativeScript, altScript: second?.text === nativeScript?.text ? null : second };
  });

export type PronounceOption = z.infer<typeof optionSchema>;

/** Voices only get the spellings, so two options with the same spellings would sound the same. */
const spellingKey = ({ nativeScript, respelling }: PronounceOption) =>
  `${nativeScript?.text ?? ""}/${respelling.replace(/[^a-z]/g, "")}`;

/**
 * Keeps the first four usable, different options. One bad option should not cost people the rest,
 * so the model is asked for a spare. Fewer than four left means the reply is rejected.
 */
export const optionsSchema = z
  .object({ options: z.array(z.unknown()) })
  .transform(({ options }) => {
    const kept = new Map<string, PronounceOption>();
    for (const raw of options) {
      const option = optionSchema.safeParse(raw).data;
      if (option && !kept.has(spellingKey(option))) kept.set(spellingKey(option), option);
    }
    return { options: [...kept.values()].slice(0, OPTION_COUNT) };
  })
  .refine(({ options }) => options.length === OPTION_COUNT, "Too few usable options");

export type PronounceResponse = z.infer<typeof optionsSchema>;
