import { Fragment } from "react";

const SIZES = {
  /** Two of these sit side by side on a 360px screen. */
  half: ["text-[1.5rem]", "text-xl", "text-lg"],
  hero: ["text-5xl sm:text-7xl", "text-4xl sm:text-6xl", "text-3xl sm:text-5xl"],
};

/** Long respellings step down a size to fit. They can also wrap after a hyphen. */
function sizeClass(text: string, size: keyof typeof SIZES) {
  const longestWord = Math.max(...text.split(" ").map((word) => word.length));
  const [large, medium, small] = SIZES[size];
  return longestWord > 18 ? small : longestWord > 11 ? medium : large;
}

/** Shows stress as shape, not capitals: the stressed syllable is wide and heavy, the rest narrow. */
export function Respelling({
  text,
  stress,
  size,
  playing = false,
}: {
  text: string;
  /** Position of the stressed syllable, counting from 1 across all words. */
  stress: number | null;
  size: keyof typeof SIZES;
  playing?: boolean;
}) {
  const words = text.split(" ").map((word) => word.split("-"));
  return (
    <span className={`respelling ${sizeClass(text, size)}`} data-playing={playing || undefined}>
      {words.map((syllables, w) => {
        const before = words.slice(0, w).flat().length;
        return (
          <Fragment key={w}>
            {w > 0 && " "}
            {syllables.map((syllable, s) => (
              <Fragment key={s}>
                {s > 0 && (
                  <>
                    <span className="hyphen">-</span>
                    <wbr />
                  </>
                )}
                <span className={before + s + 1 === stress ? "stressed" : undefined}>
                  {syllable}
                </span>
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </span>
  );
}
