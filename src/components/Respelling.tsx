import { Fragment } from "react";

const isStressed = (syllable: string) =>
  syllable === syllable.toUpperCase() && syllable !== syllable.toLowerCase();

/** Long respellings step down a size so they fit a 360px screen. They can also wrap at a hyphen. */
function sizeClass(text: string, size: "hero" | "row") {
  const longestWord = Math.max(...text.split(" ").map((word) => word.length));
  if (size === "row") return longestWord > 14 ? "text-2xl" : "text-[2rem]";
  if (longestWord > 18) return "text-3xl sm:text-5xl";
  if (longestWord > 11) return "text-4xl sm:text-6xl";
  return "text-5xl sm:text-7xl";
}

/** Shows stress as shape: quiet syllables are narrow, the stressed one is wide and heavy. */
export function Respelling({
  text,
  size = "row",
  playing = false,
}: {
  text: string;
  size?: "hero" | "row";
  playing?: boolean;
}) {
  return (
    <span className={`respelling ${sizeClass(text, size)}`} data-playing={playing || undefined}>
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          {word.split("-").map((syllable, s) => (
            <Fragment key={s}>
              {s > 0 && (
                <>
                  <span className="hyphen">-</span>
                  <wbr />
                </>
              )}
              <span className={isStressed(syllable) ? "stressed" : undefined}>{syllable}</span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </span>
  );
}
