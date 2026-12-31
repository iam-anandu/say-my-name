import { Fragment } from "react";

const SIZES = {
  row: ["text-2xl", "text-xl"],
  card: ["text-[2.75rem]", "text-3xl"],
  hero: ["text-6xl sm:text-7xl", "text-4xl sm:text-6xl"],
};

/** Long spellings step down a size to fit a 360px screen. They can also wrap. */
function sizeClass(text: string, size: keyof typeof SIZES) {
  const longestWord = Math.max(...text.split(" ").map((word) => word.length));
  const [large, small] = SIZES[size];
  return longestWord > 11 ? small : large;
}

/** Shows a spelling. `lang` is null for Latin letters. */
export function Spelling({
  text,
  lang,
  size,
  playing = false,
}: {
  text: string;
  lang: string | null;
  size: keyof typeof SIZES;
  playing?: boolean;
}) {
  if (lang) {
    // The language lets the browser choose a font with the right letter shapes.
    return (
      <bdi lang={lang} className={`script ${sizeClass(text, size)}`} data-playing={playing || undefined}>
        {text}
      </bdi>
    );
  }
  return (
    <span className={`respelling ${sizeClass(text, size)}`} data-playing={playing || undefined}>
      {text.split("-").map((syllable, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              <span className="hyphen">-</span>
              <wbr />
            </>
          )}
          {syllable}
        </Fragment>
      ))}
    </span>
  );
}
