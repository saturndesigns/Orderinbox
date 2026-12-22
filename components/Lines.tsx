import { Fragment } from "react";

/**
 * Text with line breaks: each "\n" becomes a <br />.
 * Lets each language break a headline where it reads best (Greek runs longer than English).
 */
export default function Lines({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}
