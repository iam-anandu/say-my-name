/**
 * The whole colour scheme. Change these values and the page, favicon and
 * social preview image all follow. `npm test` checks the text stays readable.
 */
export const theme = {
  /** Page background */
  paper: "#fff1d6",
  /** Input and prompt backgrounds */
  surface: "#fffbf2",
  /** Main text, outlines and dark buttons */
  ink: "#24120c",
  /** Secondary text */
  muted: "#6d5143",
  /** Main button and the stressed syllable */
  accent: "#c92f14",
  /** Text on top of accent */
  onAccent: "#ffffff",
  /** Highlight behind the final prompt and focus rings on dark areas */
  highlight: "#ffc93c",
} as const;

export const themeVars = Object.fromEntries(
  Object.entries(theme).map(([key, value]) => [`--theme-${key}`, value]),
) as React.CSSProperties;
