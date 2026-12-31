/** Words people may type, in order of priority, mapped to a voice language. */
const LANGUAGES: [code: string, words: string[]][] = [
  ["ml", ["malayalam", "kerala", "malayali"]],
  ["ta", ["tamil", "tamil nadu"]],
  ["te", ["telugu", "andhra", "telangana"]],
  ["kn", ["kannada", "karnataka"]],
  ["hi", ["hindi"]],
  ["bn", ["bengali", "bangla", "west bengal", "bangladesh"]],
  ["mr", ["marathi", "maharashtra"]],
  ["gu", ["gujarati", "gujarat"]],
  ["pa", ["punjabi", "punjab"]],
  ["ur", ["urdu", "pakistan"]],
  ["ar", ["arabic"]],
  ["zh", ["chinese", "mandarin", "china", "taiwan"]],
  ["ja", ["japanese", "japan"]],
  ["ko", ["korean", "korea"]],
  ["vi", ["vietnamese", "vietnam"]],
  ["es", ["spanish", "spain", "mexico"]],
  ["pt", ["portuguese", "portugal", "brazil"]],
  ["fr", ["french", "france"]],
  ["de", ["german", "germany"]],
  ["it", ["italian", "italy"]],
  ["pl", ["polish", "poland"]],
  ["ru", ["russian", "russia"]],
  ["tr", ["turkish", "turkey"]],
  ["ga", ["irish", "ireland", "gaelic"]],
];

export const LANGUAGE_SUGGESTIONS = [
  "Malayalam", "Tamil", "Telugu", "Kannada", "Hindi", "Bengali", "Marathi", "Gujarati",
  "Punjabi", "Urdu", "Arabic", "Chinese", "Japanese", "Korean", "Vietnamese", "Spanish",
  "Portuguese", "French", "German", "Italian", "Polish", "Russian", "Turkish", "Irish", "English",
];

export function languageCode(language: string): string | null {
  const words = ` ${language.toLowerCase().replace(/[^\p{L}\p{M}]+/gu, " ").trim()} `;
  return LANGUAGES.find(([, names]) => names.some((n) => words.includes(` ${n} `)))?.[0] ?? null;
}

type Voice = Pick<SpeechSynthesisVoice, "lang" | "default">;

/** The chosen language first, then Indian English, then any English. */
export function pickVoice<T extends Voice>(voices: T[], language: string): T | undefined {
  // Android reports "en_IN" where other browsers report "en-IN".
  const tag = (voice: T) => voice.lang.toLowerCase().replace("_", "-");
  const code = languageCode(language);
  const english = voices.filter((v) => tag(v).split("-")[0] === "en");
  return (
    (code ? voices.find((v) => tag(v).split("-")[0] === code) : undefined) ??
    english.find((v) => tag(v) === "en-in") ??
    english.find((v) => v.default) ??
    english[0]
  );
}
