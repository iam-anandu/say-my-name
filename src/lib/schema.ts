import { z } from "zod";
import { LIMITS, OPTION_COUNT } from "./config";
import { cleanText, toSpeech } from "./text";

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

/** What the model is asked for. `speech` is derived in code so it always matches `display`. */
export const modelOutputSchema = z.object({
  options: z.array(
    z.object({
      display: z
        .string()
        .describe('Hyphenated respelling, stressed syllable in capitals, e.g. "uh-NUN-dhoo"'),
      note: z
        .string()
        .describe("Under 12 words of plain English about the tricky sounds, e.g. \"dh is the soft th in 'this'\""),
    }),
  ),
});

const IPA = /[\u0250-\u02ff\u0300-\u036f\u0370-\u03ff]|\/[^/\s]+\//u;

const optionSchema = z
  .object({
    display: z
      .string()
      .trim()
      .max(LIMITS.display)
      // Plain letters only: this is what keeps IPA and other scripts out of the respelling.
      .regex(/^[A-Za-z]+(?:[-' ]+[A-Za-z]+)*$/),
    note: z
      .string()
      .transform(cleanText)
      .pipe(z.string().min(1).max(LIMITS.note))
      .refine((value) => !IPA.test(value), "IPA is not allowed"),
  })
  .transform((option) => ({ ...option, speech: toSpeech(option.display) }));

export const optionsSchema = z
  .object({ options: z.array(optionSchema).length(OPTION_COUNT) })
  .refine(
    // Case is kept because moving the stress makes a different pronunciation.
    ({ options }) =>
      new Set(options.map((o) => o.display.replace(/[^A-Za-z]/g, ""))).size === OPTION_COUNT,
    "Options must be different",
  );

export type PronounceResponse = z.infer<typeof optionsSchema>;
