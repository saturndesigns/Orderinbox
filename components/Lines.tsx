/**
 * Text with line breaks: each "\n" starts a new line.
 * Lets each language break a headline where it reads best (Greek runs longer than English).
 */
export default function Lines({ text }: { text: string }) {
  // Each line is its own block, so a line that has to wrap balances by itself and never leaves one word behind.
  return text.split("\n").map((line, i) => (
    <span key={i} style={{ display: "block" }}>
      {line}
    </span>
  ));
}
