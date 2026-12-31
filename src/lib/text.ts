/** Puts text on one line, without control or invisible direction-changing characters. */
export function cleanText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    // ZWJ and ZWNJ are kept: Malayalam, Persian and other scripts need them.
    .replace(/[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu, "")
    .trim();
}

/** Capitals can be read out as letters, so speech always gets lowercase. */
export function toSpeech(display: string): string {
  return cleanText(display).toLowerCase();
}
