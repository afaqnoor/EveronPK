import { Fragment } from "react";

/** Splits "Elevate your *everyday* edge." into words, flagging the ones inside *asterisks*. */
function parse(text: string) {
  const out: { word: string; accent: boolean }[] = [];
  let accent = false;
  for (const raw of text.split(" ")) {
    let word = raw;
    if (word.startsWith("*")) {
      accent = true;
      word = word.slice(1);
    }
    const isAccent = accent;
    const close = word.match(/\*([.,!?:;]*)$/);
    if (close) {
      accent = false;
      word = word.slice(0, close.index) + close[1];
    }
    out.push({ word, accent: isAccent });
  }
  return out;
}

/**
 * Renders text as masked words so headings can "rise" into view, word by word.
 * Wrap a word (or several) in *asterisks* to set it in the serif italic accent:
 *   <SplitWords text="Elevate your *everyday* edge." />
 *
 * The heading text itself is unchanged for search engines and screen readers.
 */
export function SplitWords({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {parse(text).map(({ word, accent }, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="rw">
            <span className={`rw-i${accent ? " accent" : ""}`} style={{ "--i": start + i } as React.CSSProperties}>
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** The same text with the *accent* markers removed (for metadata and aria labels). */
export const plainText = (text: string) => text.replace(/\*/g, "");
