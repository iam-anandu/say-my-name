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

/**
 * Removes a silent "h" after a vowel at the end of a syllable, because some voices say it.
 * "uh" becomes "a" and "ah" becomes "aa". Pairs such as "dh", "th" and "sh" are untouched.
 */
export function removeSilentH(respelling: string): string {
  return respelling.replace(/([aeiou]+)h(?![a-z])/g, (_match, vowels: string) =>
    vowels === "u" ? "a" : vowels === "a" ? "aa" : vowels,
  );
}
