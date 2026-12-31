/** Puts text on one line, without control or invisible direction-changing characters. */
export function cleanText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    // ZWJ and ZWNJ are kept: Malayalam, Persian and other scripts need them.
    .replace(/[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu, "")
    .trim();
}

/** Respellings are always lowercase: voices can read capitals out as letters. */
export function normalizeRespelling(value: string): string {
  return cleanText(value).toLowerCase();
}

/** Splits on hyphens and spaces. Stress is a position in this list, counting from 1. */
export function splitSyllables(respelling: string): string[] {
  return respelling.split(/[- ]+/).filter(Boolean);
}
