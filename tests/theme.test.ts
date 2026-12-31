import { expect, it } from "vitest";
import { theme } from "@/lib/theme";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

it.each([
  ["ink", "paper"],
  ["ink", "surface"],
  ["ink", "highlight"],
  ["muted", "paper"],
  ["muted", "surface"],
  ["accent", "paper"],
  ["accent", "surface"],
  ["onAccent", "accent"],
  ["paper", "ink"],
] as const)("%s text on %s is readable (WCAG AA, 4.5:1)", (text, background) => {
  expect(contrast(theme[text], theme[background])).toBeGreaterThanOrEqual(4.5);
});
