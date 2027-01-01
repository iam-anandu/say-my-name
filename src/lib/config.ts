/** Everything you are likely to rename or relink lives here. Colours are in theme.ts. */
export const APP_NAME = "Say My Name";
export const APP_TAGLINE = "Teach your AI to pronounce your name";
export const APP_DESCRIPTION =
  "Hear a few ways to say your name, pick the right one, and copy a prompt that teaches it to ChatGPT, Gemini, Claude or another assistant.";

export const AUTHOR_NAME = "Anandu";
/** TODO: replace with your real link before deploying. */
export const AUTHOR_URL = "https://example.com";

/**
 * The AI model that suggests pronunciations. To switch, change this one word to "haiku" or "luna".
 * Luna needs an OpenRouter key. Haiku works with either key.
 */
export const ACTIVE_MODEL: keyof typeof MODELS = "haiku";

/** Effort is how long the model thinks: more is slower and costs more, but gets more names right. */
export const MODELS = {
  luna: {
    openRouter: "openai/gpt-6-luna",
    anthropic: null,
    effort: "medium",
    // Tried first, in this order. The other hosts took up to twice as long in testing.
    hosts: ["openai", "google-vertex"],
    wait: "10 to 20 seconds",
  },
  haiku: {
    openRouter: "anthropic/claude-haiku-5.5",
    anthropic: "claude-haiku-5-5",
    effort: "low",
    hosts: null,
    wait: "about 10 seconds",
  },
} as const;

export const LIMITS = {
  name: 60,
  language: 100,
  hint: 100,
  ipa: 80,
  spelling: 100,
  note: 160,
} as const;

/** People see up to MAX suggestions. A reply with fewer than MIN usable ones is rejected. */
export const MAX_OPTIONS = 6;
export const MIN_OPTIONS = 4;
/** How many suggestions show before "Show more". */
export const FIRST_OPTIONS = 4;
