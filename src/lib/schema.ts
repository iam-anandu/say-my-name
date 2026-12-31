import { z } from "zod";
import { LIMITS, OPTION_COUNT } from "./config";
import { cleanText, normalizeRespelling, splitSyllables } from "./text";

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

/** What the model is asked for. Length, spelling and difference rules are checked below. */
export const modelOutputSchema = z.object({
  options: z.array(
    z.object({
      wordBased: z
        .string()
        .describe('Lowercase respelling using common English words where they truly match, e.g. "a-none-dhoo"'),
      syllableBased: z
        .string()
        .describe('The same sound in simple phonetic syllables, lowercase, e.g. "uh-nun-dhoo"'),
      note: z
        .string()
        .describe("Under 20 words of plain English about tricky sounds and stress, e.g. \"dh is the th in 'this'; stress the middle part\""),
      stress: z
        .number()
        .int()
        .describe("Which syllable of syllableBased is stressed, counting from 1 across the whole name"),
    }),
  ),
});

const IPA = /[\u0250-\u02ff\u0300-\u036f\u0370-\u03ff]|\/[^/\s]+\//u;

const respelling = z
  .string()
  .max(LIMITS.respelling)
  .transform(normalizeRespelling)
  // Plain letters only: this is what keeps IPA and other scripts out of the respelling.
  .pipe(z.string().regex(/^[a-z]+(?:[-' ]+[a-z]+)*$/));

const optionSchema = z
  .object({
    wordBased: respelling,
    syllableBased: respelling,
    note: z
      .string()
      .transform(cleanText)
      .pipe(z.string().min(1).max(LIMITS.note))
      .refine((value) => !IPA.test(value), "IPA is not allowed"),
    stress: z.number().int(),
  })
  .transform((option) => ({
    ...option,
    // Stress only drives the highlight, so a bad number costs the highlight, not the option.
    stress:
      option.stress >= 1 && option.stress <= splitSyllables(option.syllableBased).length
        ? option.stress
        : null,
  }));

export type PronounceOption = z.infer<typeof optionSchema>;

const soundKey = (option: PronounceOption) =>
  `${option.syllableBased.replace(/[^a-z]/g, "")}/${option.stress}`;

export const optionsSchema = z
  .object({ options: z.array(optionSchema).length(OPTION_COUNT) })
  .refine(
    ({ options }) => new Set(options.map(soundKey)).size === OPTION_COUNT,
    "Options must be different sounds",
  );

export type PronounceResponse = z.infer<typeof optionsSchema>;
