// Lists page text with no Greek entry, and Greek entries nothing uses.   Run: npm run i18n
// English is written in the components and passed through t(); the Greek is in i18n/el/<Component>.ts.
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

// Text kept in lists (sample orders, cards) reaches t() through a variable; these are the fields that hold it.
const DATA_FIELDS = new Set([
  "trade",
  "via",
  "said",
  "name",
  "unit",
  "more",
  "point",
  "who",
  "lines",
  "text",
]);
// The same in both languages: brand names, codes and units.
const SAME = /^(SoftOne|Pylon|Viber|WhatsApp|Order Inbox|SMS|Email|kg|[A-Z]{3}-\d{4}|[\d\s.,/:%·-]*)$/;

const parse = (file) =>
  ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const text = (n) => (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text : null);
let problems = 0;

for (const dictFile of fs.readdirSync("i18n/el").filter((f) => f.endsWith(".ts"))) {
  const name = dictFile.replace(".ts", "");
  const have = new Set();
  const collect = (n) => {
    if (ts.isPropertyAssignment(n) && (ts.isIdentifier(n.name) || text(n.name) !== null))
      have.add(n.name.text);
    ts.forEachChild(n, collect);
  };
  collect(parse(path.join("i18n/el", dictFile)));

  const used = new Set();
  const visit = (n) => {
    if (
      ts.isCallExpression(n) &&
      n.expression.getText() === "t" &&
      n.arguments.length &&
      text(n.arguments[0]) !== null
    ) {
      const note = n.arguments[1] && text(n.arguments[1]);
      used.add(note ? `${text(n.arguments[0])} [${note}]` : text(n.arguments[0]));
    } else if (
      ts.isPropertyAssignment(n) &&
      DATA_FIELDS.has(n.name.getText()) &&
      text(n.initializer) !== null
    ) {
      used.add(text(n.initializer));
    }
    ts.forEachChild(n, visit);
  };
  visit(parse(path.join("components", `${name}.tsx`)));

  const missing = [...used].filter((k) => !have.has(k) && !SAME.test(k));
  const unused = [...have].filter((k) => !used.has(k));
  for (const k of missing) console.log(`${name}: no Greek for ${JSON.stringify(k)}`);
  for (const k of unused) console.log(`${name}: unused entry ${JSON.stringify(k)}`);
  problems += missing.length + unused.length;
}
console.log(
  problems ? `${problems} to fix.` : "Greek is complete: every text has an entry and every entry is used.",
);
process.exit(problems ? 1 : 0);
