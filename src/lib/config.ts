/** Everything you are likely to rename or relink lives here. Colours are in theme.ts. */
export const APP_NAME = "Say My Name";
export const APP_TAGLINE = "Teach your AI to pronounce your name";
export const APP_DESCRIPTION =
  "Hear a few ways to say your name, pick the right one, and copy a prompt that teaches it to ChatGPT, Gemini, Claude or another assistant.";

export const AUTHOR_NAME = "Anandu";
/** TODO: replace with your real link before deploying. */
export const AUTHOR_URL = "https://example.com";

export const MODEL = "claude-haiku-5-5";
/** The same model, as OpenRouter names it. */
export const OPENROUTER_MODEL = "anthropic/claude-haiku-5.5";

export const LIMITS = {
  name: 60,
  language: 100,
  hint: 100,
  ipa: 80,
  spelling: 100,
  note: 160,
} as const;

export const OPTION_COUNT = 4;
