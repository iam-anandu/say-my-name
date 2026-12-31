/** Non-Latin scripts: the usual language for each, and other languages that share it. */
const SCRIPTS: { name: string; lang: string; pattern: RegExp; alsoUsedBy?: string[] }[] = [
  { name: "Devanagari", lang: "hi-IN", pattern: /\p{Script=Devanagari}/u, alsoUsedBy: ["mr", "ne", "sa", "kok"] },
  { name: "Malayalam", lang: "ml-IN", pattern: /\p{Script=Malayalam}/u },
  { name: "Tamil", lang: "ta-IN", pattern: /\p{Script=Tamil}/u },
  { name: "Telugu", lang: "te-IN", pattern: /\p{Script=Telugu}/u },
  { name: "Kannada", lang: "kn-IN", pattern: /\p{Script=Kannada}/u },
  { name: "Bengali", lang: "bn-IN", pattern: /\p{Script=Bengali}/u, alsoUsedBy: ["as"] },
  { name: "Gujarati", lang: "gu-IN", pattern: /\p{Script=Gujarati}/u },
  { name: "Gurmukhi", lang: "pa-IN", pattern: /\p{Script=Gurmukhi}/u },
  { name: "Odia", lang: "or-IN", pattern: /\p{Script=Oriya}/u },
  { name: "Sinhala", lang: "si-LK", pattern: /\p{Script=Sinhala}/u },
  { name: "Arabic", lang: "ar-SA", pattern: /\p{Script=Arabic}/u, alsoUsedBy: ["ur", "fa", "ps", "sd", "ks"] },
  { name: "Hebrew", lang: "he-IL", pattern: /\p{Script=Hebrew}/u },
  // Kana comes before Han, so Japanese that mixes in kanji is not taken for Chinese.
  { name: "Japanese", lang: "ja-JP", pattern: /[\p{Script=Hiragana}\p{Script=Katakana}]/u },
  { name: "Korean", lang: "ko-KR", pattern: /\p{Script=Hangul}/u },
  { name: "Chinese", lang: "zh-CN", pattern: /\p{Script=Han}/u, alsoUsedBy: ["ja", "yue"] },
  { name: "Cyrillic", lang: "ru-RU", pattern: /\p{Script=Cyrillic}/u, alsoUsedBy: ["uk", "bg", "sr", "mk", "be", "kk"] },
  { name: "Greek", lang: "el-GR", pattern: /\p{Script=Greek}/u },
  { name: "Thai", lang: "th-TH", pattern: /\p{Script=Thai}/u },
  { name: "Georgian", lang: "ka-GE", pattern: /\p{Script=Georgian}/u },
  { name: "Armenian", lang: "hy-AM", pattern: /\p{Script=Armenian}/u },
  { name: "Ethiopic", lang: "am-ET", pattern: /\p{Script=Ethiopic}/u, alsoUsedBy: ["ti"] },
  { name: "Khmer", lang: "km-KH", pattern: /\p{Script=Khmer}/u },
  { name: "Burmese", lang: "my-MM", pattern: /\p{Script=Myanmar}/u },
];

export const primaryLanguage = (tag: string) => tag.toLowerCase().split(/[-_]/)[0];

export const hasLatin = (text: string) => /\p{Script=Latin}/u.test(text);

const findScript = (text: string) => SCRIPTS.find(({ pattern }) => pattern.test(text));

export const scriptName = (text: string) => findScript(text)?.name ?? null;

/**
 * The language to read the text in, or null for Latin text. A claimed language is used only if
 * it is written in that script, so a wrong code can never pick a voice that cannot read it.
 */
export function scriptLanguage(text: string, claimed?: string): string | null {
  const script = findScript(text);
  if (!script) return null;
  const language = claimed && primaryLanguage(claimed);
  const fits =
    language && (language === primaryLanguage(script.lang) || script.alsoUsedBy?.includes(language));
  return fits ? claimed : script.lang;
}
