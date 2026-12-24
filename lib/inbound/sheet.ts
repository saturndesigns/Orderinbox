// Reads the rows out of a spreadsheet a customer attached to an order: an Excel .xlsx file or a .csv.
// The file comes from outside, so everything here is bounded: how big the file may be, how much it may unpack
// to, and how many rows, columns and characters are kept. Only the first sheet that is not hidden is read.
import { strFromU8, unzipSync } from "fflate";

/** Why a file gave no rows: not a kind that is read, too big, damaged, or nothing in it. */
export type SheetProblem = "kind" | "size" | "broken" | "empty";
export type SheetRead = { rows: string[][] } | { problem: SheetProblem };

/** The biggest file that is read. An order sheet is a few kilobytes; this leaves room for a heavy template. */
export const MAX_FILE = 3 * 1024 * 1024;
/** The most one part of an .xlsx may unpack to. */
const MAX_PART = 16 * 1024 * 1024;
const ROWS = 300;
const COLS = 12;
const CELL = 120;

export const sheetKind = (name: string, type: string): "xlsx" | "csv" | null =>
  /\.xlsx$/i.test(name) || type.includes("spreadsheetml.sheet")
    ? "xlsx"
    : /\.(csv|tsv)$/i.test(name) || /text\/(csv|tab-separated-values)/.test(type)
      ? "csv"
      : null;

const text = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-f]{1,6});/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16) || 32))
    .replace(/&#(\d{1,7});/g, (_, d: string) => String.fromCodePoint(Math.min(+d, 0x10ffff) || 32))
    .replace(/&amp;/g, "&");

const clean = (s: string) =>
  s
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, CELL);

/** Drops empty rows and the empty cells after the last filled one, and keeps the first few hundred rows. */
function tidy(rows: string[][]): SheetRead {
  const kept = rows
    .map((r) => {
      const cells = r.slice(0, COLS).map((c) => clean(c ?? ""));
      while (cells.length > 0 && cells[cells.length - 1] === "") cells.pop();
      return cells;
    })
    .filter((r) => r.length > 0)
    .slice(0, ROWS);
  return kept.length > 0 ? { rows: kept } : { problem: "empty" };
}

/**
 * Every <tag …>…</tag> in a piece of XML, in order, as its attributes and what is inside. Written with plain
 * searches, not patterns, so a file built to be slow to read costs no more than its size.
 */
function* blocks(xml: string, tag: string): Generator<{ attrs: string; inner: string }> {
  const open = `<${tag}`;
  const close = `</${tag}>`;
  let at = 0;
  for (;;) {
    const start = xml.indexOf(open, at);
    if (start < 0) return;
    const after = xml[start + open.length];
    if (
      after !== ">" &&
      after !== "/" &&
      after !== " " &&
      after !== "\n" &&
      after !== "\r" &&
      after !== "\t"
    ) {
      at = start + open.length;
      continue;
    }
    const end = xml.indexOf(">", start);
    if (end < 0) return;
    const attrs = xml.slice(start + open.length, end);
    if (attrs.endsWith("/")) {
      at = end + 1;
      yield { attrs, inner: "" };
      continue;
    }
    const stop = xml.indexOf(close, end);
    if (stop < 0) return;
    at = stop + close.length;
    yield { attrs, inner: xml.slice(end + 1, stop) };
  }
}

/** The words inside one string of a workbook: its <t> runs, without the phonetic guides some languages add. */
function runs(xml: string) {
  let plain = xml;
  if (xml.includes("<rPh")) {
    plain = "";
    let at = 0;
    for (;;) {
      const start = xml.indexOf("<rPh", at);
      const stop = start < 0 ? -1 : xml.indexOf("</rPh>", start);
      if (stop < 0) break;
      plain += xml.slice(at, start);
      at = stop + 6;
    }
    plain += xml.slice(at);
  }
  let out = "";
  for (const t of blocks(plain, "t")) out += text(t.inner);
  return out;
}

const attr = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? null;

/** "B7" is column 1; "AA1" is column 26. */
function column(ref: string) {
  let n = 0;
  for (const ch of ref) {
    const code = ch.charCodeAt(0);
    if (code < 65 || code > 90) break;
    n = n * 26 + (code - 64);
  }
  return n - 1;
}

/** Excel keeps a date as a count of days. The cell's style says whether a number is one. */
function dateStyles(styles: string | null) {
  const dates = new Set<number>();
  if (!styles) return dates;
  const custom = new Map<number, string>();
  for (const m of styles.matchAll(/<numFmt\b[^>]*>/g)) {
    const id = Number(attr(m[0], "numFmtId"));
    custom.set(id, text(attr(m[0], "formatCode") ?? ""));
  }
  const builtIn = (id: number) =>
    (id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 47) || (id >= 50 && id <= 58);
  const found = blocks(styles, "cellXfs").next();
  const xfs = found.done ? "" : found.value.inner;
  [...xfs.matchAll(/<xf\b[^>]*>/g)].forEach((m, i) => {
    const id = Number(attr(m[0], "numFmtId") ?? 0);
    const code = custom.get(id);
    // In a format, letters inside quotes or square brackets are words and colours, not parts of a date.
    const isDate =
      code === undefined ? builtIn(id) : /[dmyhs]/i.test(code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ""));
    if (isDate) dates.add(i);
  });
  return dates;
}

const two = (n: number) => String(n).padStart(2, "0");
function dateText(serial: number) {
  const minutes = Math.round((serial % 1) * 1440);
  const clock = `${two(Math.floor(minutes / 60) % 24)}:${two(minutes % 60)}`;
  if (serial < 1) return clock;
  const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(serial) * 86_400_000);
  const day = `${two(d.getUTCDate())}/${two(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
  return minutes > 0 ? `${day} ${clock}` : day;
}

function numberText(v: string) {
  const n = Number(v);
  if (!Number.isFinite(n)) return v;
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10_000) / 10_000);
}

function xlsx(bytes: Uint8Array): SheetRead {
  let tooBig = false;
  const open = (want: (name: string) => boolean) =>
    unzipSync(bytes, {
      filter: (f) => {
        if (!want(f.name)) return false;
        if (f.originalSize > MAX_PART) tooBig = true;
        return f.originalSize <= MAX_PART;
      },
    });
  const read = (files: Record<string, Uint8Array>, name: string) =>
    files[name] ? strFromU8(files[name]) : null;

  // First the small parts that say which sheet comes first, then only that sheet and the texts it points to.
  const book = open((n) => n === "xl/workbook.xml" || n === "xl/_rels/workbook.xml.rels");
  const workbook = read(book, "xl/workbook.xml");
  if (!workbook) return { problem: "broken" };
  const rels = read(book, "xl/_rels/workbook.xml.rels") ?? "";
  const first = [...workbook.matchAll(/<sheet\b[^>]*>/g)].find((m) => {
    const state = attr(m[0], "state");
    return state !== "hidden" && state !== "veryHidden";
  });
  const relId = first ? attr(first[0], "r:id") : null;
  const rel = [...rels.matchAll(/<Relationship\b[^>]*>/g)].find((m) => attr(m[0], "Id") === relId);
  const target = rel ? text(attr(rel[0], "Target") ?? "") : "";
  const path = target.startsWith("/")
    ? target.slice(1)
    : target
      ? `xl/${target}`.replace(/[^/]+\/\.\.\//g, "")
      : "xl/worksheets/sheet1.xml";
  if (!/^xl\/worksheets\/[^/]+\.xml$/.test(path)) return { problem: "broken" };

  const parts = open((n) => n === path || n === "xl/sharedStrings.xml" || n === "xl/styles.xml");
  if (tooBig) return { problem: "size" };
  const sheet = read(parts, path);
  if (!sheet) return { problem: "broken" };
  const strings = read(parts, "xl/sharedStrings.xml");
  const shared: string[] = [];
  if (strings) for (const si of blocks(strings, "si")) shared.push(si.inner);
  const dates = dateStyles(read(parts, "xl/styles.xml"));

  const rows: string[][] = [];
  let seen = 0;
  for (const r of blocks(sheet, "row")) {
    // A sheet can carry thousands of formatted but empty rows; reading stops well before that matters.
    if (++seen > 5000 || rows.length >= ROWS * 2) break;
    const cells: string[] = [];
    let next = 0;
    for (const c of blocks(r.inner, "c")) {
      const ref = attr(c.attrs, "r");
      const at = ref ? column(ref) : next;
      next = at + 1;
      if (at < 0 || at >= COLS) continue;
      const kind = attr(c.attrs, "t");
      const found = blocks(c.inner, "v").next();
      const v = found.done ? null : found.value.inner;
      let value = "";
      if (kind === "inlineStr") value = runs(c.inner);
      else if (v === null || kind === "e") value = "";
      else if (kind === "s") value = runs(shared[Number(v)] ?? "");
      else if (kind === "str") value = text(v);
      else if (kind === "b") value = v === "1" ? "TRUE" : "FALSE";
      else if (dates.has(Number(attr(c.attrs, "s") ?? -1)) && Number(v) >= 0 && Number(v) < 2_958_466)
        value = dateText(Number(v));
      else value = numberText(text(v));
      while (cells.length < at) cells.push("");
      cells[at] = value;
    }
    rows.push(cells);
  }
  return tidy(rows);
}

function csv(bytes: Uint8Array): SheetRead {
  let words: string;
  if (bytes[0] === 0xff && bytes[1] === 0xfe) words = new TextDecoder("utf-16le").decode(bytes);
  else {
    try {
      words = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      // Not UTF-8: a file saved by an older Greek Windows program.
      words = new TextDecoder("windows-1253").decode(bytes);
    }
  }
  words = words.replace(/^\ufeff/, "");
  // The separator is whichever of these the first lines use most; Greek Excel writes a semicolon.
  const head = words
    .split(/\r?\n/, 6)
    .join("\n")
    .replace(/"[^"]*"/g, "");
  const count = (ch: string) => head.split(ch).length - 1;
  const sep = [";", "\t", ","].reduce((best, ch) => (count(ch) > count(best) ? ch : best), ",");

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < words.length && rows.length < ROWS * 2; i++) {
    const ch = words[i];
    if (quoted) {
      if (ch === '"' && words[i + 1] === '"') ((cell += '"'), i++);
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === sep) (row.push(cell), (cell = ""));
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && words[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length > 0) rows.push([...row, cell]);
  return tidy(rows);
}

/** The rows of a customer's file, or why there are none. Never throws: a damaged file is a "broken" one. */
export function readSheet(bytes: Uint8Array, name: string, type: string): SheetRead {
  const kind = sheetKind(name, type);
  if (!kind) return { problem: "kind" };
  if (bytes.length > MAX_FILE) return { problem: "size" };
  try {
    return kind === "xlsx" ? xlsx(bytes) : csv(bytes);
  } catch {
    return { problem: "broken" };
  }
}
