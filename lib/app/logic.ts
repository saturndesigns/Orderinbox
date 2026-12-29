/** What the screens work out from the orders: status, counts, dates and the order the list is in. */
import { now, todayIs } from "@/lib/app/clock";
import type { Lang } from "@/lib/i18n";
import type { InboundFile, ReadLine } from "@/lib/inbound/email";
import {
  UNITS,
  averageWait,
  product,
  type Customer,
  type L,
  type Line,
  type Order,
  type Product,
  type Source,
  type UnitId,
} from "@/lib/app/data";

/**
 * review: a guess to confirm. missing: a line with no product. ready: every line matched. sent: in the ERP.
 * discarded: a person set it aside as not to be sent.
 */
export type Status = "review" | "missing" | "ready" | "sent" | "discarded";

export function statusOf(o: Order): Status {
  if (o.sent) return "sent";
  if (o.discarded) return "discarded";
  // An email no line could be read from still needs a person.
  if (o.lines.length === 0) return "missing";
  if (o.lines.some((l) => l.state === "missing")) return "missing";
  if (o.lines.some((l) => l.state === "review")) return "review";
  return "ready";
}
/** An order that waits on a person: something to confirm, or something not found. */
export const needsYou = (o: Order) => statusOf(o) === "review" || statusOf(o) === "missing";
export const openLines = (o: Order) => o.lines.filter((l) => l.state !== "sure");

/** How many of ten marks to fill for the share of lines that are matched. */
export const matchedTenths = (o: Order) =>
  o.lines.length === 0
    ? 0
    : Math.round((o.lines.filter((l) => l.state === "sure").length / o.lines.length) * 10);

export const byDelivery = (a: Order, b: Order) =>
  a.delivery.localeCompare(b.delivery) || a.id.localeCompare(b.id);

const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
/** Minutes the oldest order that needs a person has waited. */
export function oldestWait(orders: Order[]) {
  const [today, time] = now().split("T");
  const waits = orders.filter(needsYou).map((o) => {
    const days = o.day ? Math.round((Date.parse(today) - Date.parse(o.day)) / 86_400_000) : 0;
    return Math.max(0, days * 1440 + minutes(time) - minutes(o.received));
  });
  return waits.length ? Math.max(...waits) : 0;
}

// Written out, not taken from the browser, so the server and the browser always print the same text.
const DAYS: Record<Lang, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  el: ["Κυρ", "Δευ", "Τρί", "Τετ", "Πέμ", "Παρ", "Σάβ"],
};
const MONTHS: Record<Lang, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  el: ["Ιαν", "Φεβ", "Μαρ", "Απρ", "Μαΐ", "Ιουν", "Ιουλ", "Αυγ", "Σεπ", "Οκτ", "Νοε", "Δεκ"],
};

/** The parts of a delivery time, ready to print: weekday, day, month and clock time. */
export function when(iso: string, lang: Lang) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { weekday: DAYS[lang][weekday], day: d, month: MONTHS[lang][m - 1], time: iso.slice(11, 16) };
}
export const today = () => {
  const [y, m, d] = todayIs().split("-");
  return `${d}/${m}/${y}`;
};

/** 8.2 → "8.2" in English, "8,2" in Greek. */
export const decimal = (n: number, lang: Lang) => {
  const s = Math.abs(n).toFixed(1);
  return lang === "el" ? s.replace(".", ",") : s;
};
/** A quantity as people write it: 3, 2.5 (or 2,5 in Greek). */
export const qtyText = (n: number, lang: Lang) => {
  const s = String(Math.round(n * 100) / 100);
  return lang === "el" ? s.replace(".", ",") : s;
};
/** Reads a typed quantity, with a comma or a point. Returns null when it is not a number above zero. */
export function parseQty(text: string) {
  const n = Number(text.trim().replace(",", "."));
  return text.trim() !== "" && Number.isFinite(n) && n > 0 ? n : null;
}

/** Fills {name} places in a translated text. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));

/** The name a line shows: its product, or the customer's own words when nothing matched. */
/** The product a line points at, or the customer's own words (without the amount) when nothing matched. */
export const lineName = (line: Line, lang: Lang) =>
  product(line.productId)?.name[lang] ?? (line.asked || wordsOnly(line.said[lang]) || line.said[lang]);

/** The lines read from the file that came with an order. None when it came as words alone. */
export const fileLines = (o: Order) => (o.attachment ? o.lines.filter((l) => l.from !== "message") : []);
/** The lines the customer wrote in the message itself. */
export const messageLines = (o: Order) =>
  o.attachment ? o.lines.filter((l) => l.from === "message") : o.lines;

/**
 * A customer's message, in pieces: plain text, and each line's words with whether they still need a person.
 * Lines that came from an attached file are not part of the message.
 */
export function messageParts(o: Order, lang: Lang): { text: string; flag: boolean }[] {
  const and = lang === "el" ? " και " : " and ";
  const said = messageLines(o);
  const parts: { text: string; flag: boolean }[] = [];
  if (o.raw !== undefined) {
    // A real email is shown as it was written. The words of each line that needs a person are found in it and marked.
    const text = o.raw.normalize("NFD");
    let at = 0;
    for (const l of said.filter((line) => line.state !== "sure")) {
      const words = l.said[lang].normalize("NFD");
      const found = words ? text.indexOf(words, at) : -1;
      if (found < 0) continue;
      if (found > at) parts.push({ text: text.slice(at, found).normalize("NFC"), flag: false });
      parts.push({ text: words.normalize("NFC"), flag: true });
      at = found + words.length;
    }
    if (at < text.length) parts.push({ text: text.slice(at).normalize("NFC"), flag: false });
    return parts;
  }
  if (o.greet[lang]) parts.push({ text: o.greet[lang], flag: false });
  said.forEach((l, i) => {
    if (i > 0)
      parts.push({ text: o.layout === "list" ? "\n" : i === said.length - 1 ? and : ", ", flag: false });
    parts.push({ text: l.said[lang], flag: l.state !== "sure" });
  });
  if (o.bye[lang]) parts.push({ text: o.bye[lang], flag: false });
  return parts;
}

export const SOURCE_ORDER: Source[] = ["viber", "whatsapp", "email", "voice", "photo", "typed"];
export const SOURCE_COLOR: Record<Source, string> = {
  viber: "#7c5cf6",
  whatsapp: "#25d366",
  email: "#3b82f6",
  voice: "#12b5c9",
  photo: "#f2a81d",
  typed: "#8f8576",
};

/** Each channel's share of the orders, with how many of `marks` strip marks it gets (they add up to `marks`). */
export function channelShares(orders: Order[], marks = 40) {
  const total = orders.length || 1;
  const rows = SOURCE_ORDER.map((source) => {
    const count = orders.filter((o) => o.source === source).length;
    const exact = (count / total) * marks;
    return {
      source,
      count,
      percent: Math.round((count / total) * 100),
      marks: Math.floor(exact),
      rest: exact - Math.floor(exact),
    };
  }).filter((r) => r.count > 0);
  let left = (orders.length ? marks : 0) - rows.reduce((n, r) => n + r.marks, 0);
  for (const r of [...rows].sort((a, b) => b.rest - a.rest)) {
    if (left <= 0) break;
    r.marks += 1;
    left -= 1;
  }
  return rows;
}

// How an amount is written, and where. Customers put it in front ("2 cs feta"), behind ("feta 2 cs", "lamb kofta
// 1kg", "feta x2") and in words ("one lamb kofta", "δύο κιβώτια φέτα"). All of it is matched on the text in small
// letters without accents, which is as long as the text itself, so a place found there is the same place here.
const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  ενα: 1,
  ενας: 1,
  μια: 1,
  δυο: 2,
  τρια: 3,
  τρεις: 3,
  τεσσερα: 4,
  τεσσερις: 4,
  πεντε: 5,
  εξι: 6,
  επτα: 7,
  εφτα: 7,
  οκτω: 8,
  οχτω: 8,
  εννεα: 9,
  εννια: 9,
  δεκα: 10,
};
const UNIT_WORDS: [UnitId, string][] = [
  ["cs", "cs|cases?|box(?:es)?|κιβ\\.?|κιβωτι[οα]|κουτ(?:α|ες)"],
  ["kg", "kgs?|kilos?|kilograms?|κιλ[αο]"],
  ["pcs", "pcs?|pieces?|τεμ\\.?|τεμαχι[οα]"],
];
const N = "\\d{1,4}(?:[.,]\\d+)?";
const NW = Object.keys(NUMBER_WORDS).join("|");
// Grams are read as a unit and handed on as kilos: nothing is sold by the gram, and 500 g is not 500 kg.
const GRAMS = "g|gr|grams?|γρ\\.?|γραμμαρι[οα]";
const U = [...UNIT_WORDS.map(([, words]) => words), GRAMS].join("|");
const EDGE = "(?![\\p{L}\\p{N}])";
// "2 ", "2kg ", "two cases of ", "a case of ": an amount in front, with its unit if one is given.
const AMOUNT_FIRST = new RegExp(
  `^(?:(${N})|(${NW})${EDGE}|(an?)(?=\\s+(?:${U})${EDGE}))\\s*(?:(${U})${EDGE})?\\s*(?:(?:of|απο)\\s+)?`,
  "u",
);
// " 1kg", " 2 cs", " x2", " one kilo": an amount at the end.
const AMOUNT_LAST = new RegExp(
  `^(.+?)\\s+(?:([x×*])\\s*)?(?:(${N})|(${NW})(?=\\s+(?:${U})${EDGE}))\\s*(?:(${U})${EDGE})?$`,
  "u",
);
const TALK = /^(?:more|last|other|thing|moment|second|minute|question|note|day|week|time)(?![\p{L}])/u;
const flat = (text: string) => {
  const bare = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return bare.length === text.length ? bare : text.toLowerCase();
};
const unitOf = (word: string | undefined): UnitId | null =>
  word ? (UNIT_WORDS.find(([, words]) => new RegExp(`^(?:${words})$`, "u").test(word))?.[0] ?? null) : null;
/** An amount with the unit it was given in; an amount in grams, as kilos. */
const amountIn = (qty: number, word: string | undefined): { qty: number; unit: UnitId | null } =>
  word && new RegExp(`^(?:${GRAMS})$`, "u").test(word)
    ? { qty: Math.round(qty) / 1000, unit: "kg" }
    : { qty, unit: unitOf(word) };

/**
 * One line as a customer wrote it, taken apart: how many, of what unit, and the words that name the product.
 * `amount` says they gave an amount at all. `found` is what those words find in the product list.
 */
function readPart(part: string, lang: Lang, all: Product[]) {
  const text = part.normalize("NFC").trim();
  const low = flat(text);
  const first = AMOUNT_FIRST.exec(low);
  // "one more thing", "one last question": the customer talking, not counting.
  const talk = Boolean(first?.[2]) && !first?.[4] && TALK.test(low.slice(first![0].length));
  if (first && !talk && (first[1] || first[2] || first[3])) {
    const qty = first[1] ? (parseQty(first[1]) ?? 1) : first[2] ? NUMBER_WORDS[first[2]] : 1;
    const words = text.slice(first[0].length).trim();
    let found = searchProducts(words, lang, all) as Product[];
    // "one lamb kofta 1kg": the size on the end is part of what they called it. Looked up without it as well.
    const sized = found.length === 0 ? AMOUNT_LAST.exec(flat(words)) : null;
    if (sized?.[5]) {
      const short = words.slice(0, sized[1].length).trim();
      const without = searchProducts(short, lang, all) as Product[];
      if (without.length > 0) found = without;
      // "one lamb kofta 1kg" says the amount twice, the second time with its unit: one kilo of it.
      const again = sized[3] ? parseQty(sized[3]) : NUMBER_WORDS[sized[4]];
      if (!first[4] && again === qty)
        return { ...amountIn(qty, sized[5]), words: short, amount: true, found: without };
    }
    return { ...amountIn(qty, first[4]), words, amount: true, found };
  }
  // No amount in front. The words as they stand may be a product's own name, size and all ("Feta PDO 2 kg").
  const whole = searchProducts(text, lang, all) as Product[];
  if (whole.length > 0) return { qty: 1, unit: null, words: text, amount: false, found: whole };
  const last = AMOUNT_LAST.exec(low);
  if (last && /\p{L}/u.test(last[1])) {
    const words = text.slice(0, last[1].length).trim();
    const found = searchProducts(words, lang, all) as Product[];
    // A bare number on the end ("see you at 5") is only an amount when the words before it are a product.
    if (last[2] || last[5] || found.length > 0) {
      const qty = last[3] ? (parseQty(last[3]) ?? 1) : NUMBER_WORDS[last[4]];
      return { ...amountIn(qty, last[5]), words, amount: true, found };
    }
  }
  return { qty: 1, unit: null, words: text, amount: false, found: [] as Product[] };
}

/**
 * Turns an order typed as plain words ("2 cs feta, 5 kg tomatoes, the big oil") into lines. Here it stands in for
 * the AI reader: it splits on commas, new lines and "and", takes the amount and unit from the front or the end,
 * and looks the rest up in the product list. One product found is a sure line, several are a line to check, none
 * is a line not found, kept in the customer's own words.
 */
export function readTyped(text: string, lang: Lang, all: Product[], idOf: (n: number) => string): Line[] {
  return (
    text
      .split(/[\n,;]+|\s+(?:and|και)\s+/i)
      // "Add two kg of lamb chops." is "two kg of lamb chops": the asking word and the full stop are not the line.
      .map(tidy)
      .filter(Boolean)
      .map((part) => ({ part, read: readPart(part, lang, all) }))
      // An amount with nothing after it ("2kg") names no product: not a line.
      .filter(({ read }) => read.words !== "")
      .map(({ part, read }, i) => lineOf(idOf(i + 1), read.qty, read.unit, part, read.words, read.found))
  );
}

/** A line: sure with one product found, to check with several, not found (in the customer's words) with none. */
function lineOf(
  id: string,
  qty: number,
  unit: UnitId | null,
  said: string,
  words: string,
  found: Product[],
): Line {
  const base = { id, qty, said: { en: said, el: said }, ...(unit ? { unitSaid: true as const } : {}) };
  if (found.length === 0)
    return { ...base, unit: unit ?? "pcs", productId: null, state: "missing", options: [], asked: words };
  return inItsUnit({
    ...base,
    unit: unit ?? found[0].unit,
    productId: found[0].id,
    state: found.length === 1 ? "sure" : "review",
    options: found.length === 1 ? [] : found.slice(0, 3).map((x) => ({ productId: x.id, times: 0 })),
  });
}

/**
 * Whether a person still has to say how many: the customer named a unit, and the product is sold in another.
 * Ten crates of eggs is not ten trays, and two crates of cucumbers is not two kilos.
 */
export const needsAmount = (line: Line) =>
  line.unitSaid === true && line.productId !== null && product(line.productId)?.unit !== line.unit;

/** A line that would have been sure is held for a person when its unit is not the one its product is sold in. */
const inItsUnit = (line: Line): Line =>
  line.state === "sure" && needsAmount(line) ? { ...line, state: "review", options: [] } : line;

const ROW = /^\s*(\d{1,3})[.)]?\s+(?=\S)/;

/**
 * The rows of a numbered table or list, without the number in front: "5 Tomatoes 3 crates" is three crates in row
 * five, and the 5 reads like an amount. Only where it can be nothing else: every line from the same file starts with
 * a number, the numbers only go up, and each line still says its own amount once the number is gone. Anything short
 * of that is left as it was written, since "5 lemons" is five lemons.
 */
function unnumbered(read: ReadLine[]): Set<ReadLine> {
  const out = new Set<ReadLine>();
  const files = new Map<string, ReadLine[]>();
  for (const r of read) files.set(r.file ?? "", [...(files.get(r.file ?? "") ?? []), r]);
  for (const rows of files.values()) {
    if (rows.length < 3) continue;
    let before = 0;
    const numbered = rows.every((r) => {
      const n = Number(ROW.exec(r.said)?.[1] ?? 0);
      const up = n > before;
      before = n;
      const amounts = (r.said.replace(ROW, "").match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) =>
        Number(x.replace(",", ".")),
      );
      // An amount written in grams has been turned into kilos by now.
      return up && amounts.some((a) => a === r.qty || a / 1000 === r.qty);
    });
    if (numbered) for (const r of rows) out.add(r);
  }
  return out;
}

/**
 * Lines from what the language model read in a message. The model says how much of what; which product that is
 * in the supplier's list is still looked up here. Where it says the words came from is kept only if those words
 * really are in the message, so they can be marked there.
 */
export function linesFromRead(
  read: ReadLine[],
  body: string,
  lang: Lang,
  all: Product[],
  idOf: (n: number) => string,
): Line[] {
  const text = body.normalize("NFC");
  const rows = unnumbered(read);
  return read.slice(0, 80).map((r, i) => {
    const words = r.words.normalize("NFC").trim();
    const said = r.said.normalize("NFC");
    const heard = said && text.includes(said) ? said : words;
    // The model chose from the product list: one it is sure of is taken, anything less is offered for a person
    // to choose. Where it found nothing, the app's own search may still offer something, never more than offer.
    if (r.picks) {
      const picked = r.picks
        .map((id) => all.find((x) => x.id === id))
        .filter((x): x is Product => Boolean(x));
      // The customer's words, looked up in the list in either language: every product whose name holds them.
      const near = [
        ...new Set([...searchProducts(words, "en", all), ...searchProducts(words, "el", all)]),
      ] as Product[];
      const plain = (s: string) => s.trim().toLocaleLowerCase();
      const named = (x: Product) => [x.name.en, x.name.el].some((n) => plain(n) === plain(words));
      // "Olive oil" fits three olive oils. Whatever the model says, one of several the words fit is offered with
      // the others for a person to choose, unless the words are a product's name in full.
      // A code for one product beside the full name of another ("MLK-0016 Fresh milk 1 L"): the order contradicts
      // itself, and a person says which was meant.
      const called = all.filter(named);
      const guessed =
        picked.length === 1 && called.length > 0 && !called.includes(picked[0])
          ? [picked[0], ...called]
          : picked.length === 1 && near.length > 1 && near.includes(picked[0]) && !named(picked[0])
            ? [picked[0], ...near.filter((x) => x !== picked[0])]
            : null;
      const offer = guessed ?? (picked.length > 0 ? picked : (searchProducts(words, lang, all) as Product[]));
      // The line as the model read it, kept for a person who has to say how many.
      const asWritten = rows.has(r) ? said.replace(ROW, "") : said;
      const wrote = asWritten && asWritten !== words ? { wrote: asWritten.slice(0, 140) } : {};
      const line = { ...lineOf(idOf(i + 1), r.qty, r.unit, heard, words, offer), ...wrote };
      return offer.length === 1 && !(picked.length === 1 && r.sure)
        ? { ...line, state: "review" as const, options: [{ productId: offer[0].id, times: 0 }] }
        : line;
    }
    let found = searchProducts(words, lang, all) as Product[];
    const sized = found.length === 0 ? AMOUNT_LAST.exec(flat(words)) : null;
    if (sized?.[5]) {
      const without = searchProducts(words.slice(0, sized[1].length), lang, all) as Product[];
      if (without.length > 0) found = without;
    }
    return lineOf(idOf(i + 1), r.qty, r.unit, heard, words, found);
  });
}

/** Words a customer puts in front of what they want: "also add", "please send", "βάλε και". Not part of the line. */
const LEAD_IN =
  /^(?:(?:please|pls|also|and|plus|add|include|send|can you|could you|we need|i need|we want|i want|we would like|i would like|need|και|επισης|ακομα|ακομη|βαλε|βαλτε|προσθεσε|προσθεστε|θελω|θελουμε|στειλε|στειλτε|παρακαλω)\s+)+/u;
/** Whether the words are a product's name or part of it, as whole words: "feta" is, "hi" (in "chicken") is not. */
const namesProduct = (words: string, lang: Lang, all: Product[]) =>
  all.some((p) => [p.name[lang], p.short[lang]].some((name) => whole(WORD(words)).test(name)));
/** A line without what people put round it: a closing full stop or "please", and "add" or "also" in front. */
function tidy(line: string): string {
  const part = line
    .trim()
    .replace(/[\s.!?]+$/, "")
    .replace(/\s+(?:please|thanks|thank you|παρακαλω|ευχαριστω)$/iu, "");
  // "thanks" left on its own after a comma is the customer being polite, not a product.
  if (/^(?:please|pls|thanks|thank you|thx|cheers|παρακαλω|ευχαριστω)$/u.test(flat(part))) return "";
  return part.slice(LEAD_IN.exec(flat(part))?.[0].length ?? 0).trim();
}
/** The lines in a message's words: each part that gives an amount of something, without the talk around it. */
export function askedFor(text: string, lang: Lang, all: Product[]): string {
  return (
    text
      .split(/[\n,;]+|[.!]\s+(?=\p{Lu})|\s+(?:and|και)\s+/u)
      .map((part) => part.trim().replace(/[\s.!?]+$/, ""))
      .map((part) => part.replace(/\s+(?:please|thanks|thank you|παρακαλω|ευχαριστω)$/iu, ""))
      // What is left of "for Akti Hotel" once the customer's name has been read out of the message.
      .map((part) => part.replace(/\s+(?:for|to|για|στο|στη|στην|στον)$/iu, ""))
      .map((part) => {
        const said = part.slice(LEAD_IN.exec(flat(part))?.[0].length ?? 0);
        const read = readPart(said, lang, all);
        if (read.amount) return read.words ? said : "";
        // A product named with no amount ("Feta PDO 2 kg") is one of it.
        if (said.length >= 4 && namesProduct(said, lang, all)) return said;
        // No amount where one is looked for. What follows the first number, if anything does: "we'd like 6 milk".
        const after = part.replace(/^\D+/, "");
        return /^\d{1,4}(?:[.,]\d+)?\s*\p{L}/u.test(after) && readPart(after, lang, all).words ? after : "";
      })
      .filter(Boolean)
      .join("\n")
  );
}

const WORD = (w: string) =>
  [...w.normalize("NFD").replace(/\p{M}/gu, "")]
    .map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\p{M}*")
    .join("");
const whole = (alt: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${alt})(?![\\p{L}\\p{N}])`, "giu");
/** Words that say what kind of place a customer is, not which one. */
const KINDS = new Set(
  "taverna cafe grill meze hotel fish tavern bistro souvlaki bakery beach restaurant wine pizzeria ouzeri patisserie kafeneio mini market canteen catering deli rooftop suites ταβερνα καφε ψησταρια μεζεδοπωλειο ξενοδοχειο ψαροταβερνα μπιστρο σουβλακι αρτοποιειο εστιατοριο πιτσαρια ουζερι ζαχαροπλαστειο καφενειο μινι μαρκετ κυλικειο".split(
    " ",
  ),
);
const WEEKDAYS = [
  "sunday|sun|κυριακη",
  "monday|mon|δευτερα",
  "tuesday|tues?|τριτη",
  "wednesday|wed|τεταρτη",
  "thursday|thurs?|thu|πεμπτη",
  "friday|fri|παρασκευη",
  "saturday|sat|σαββατο",
];
const FILLER =
  "for|on|at|to|by|deliver|delivery|order|morning|για|την|τη|το|τον|στις|στη|στην|στο|παραδοση|ωρα|πρωι";

/**
 * Who an order is for and when it is wanted, read out of the same words as the order itself: "Akti Hotel,
 * Thursday 7am: 2 cs feta". A stand-in for the AI reader. Whatever it finds is taken out of the text; `rest` is
 * what remains, the lines. A customer is known by its full name, or by the one word of it no other customer has.
 */
export function readHeading(text: string, customers: { code: string; name: L }[], now: string) {
  const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
  const tokens = (c: { name: L }) =>
    [c.name.en, c.name.el]
      .flatMap((n) => plain(n).split(/[^\p{L}\p{N}]+/u))
      .filter((w) => w.length >= 4 && !KINDS.has(w));
  const count = new Map<string, number>();
  for (const c of customers) for (const w of new Set(tokens(c))) count.set(w, (count.get(w) ?? 0) + 1);

  let customer: string | null = null;
  let day: string | null = null;
  let time: string | null = null;
  const date = (plus: number) => {
    const d = new Date(`${now.slice(0, 10)}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + plus);
    return d.toISOString().slice(0, 10);
  };
  const today = new Date(`${now.slice(0, 10)}T12:00:00Z`).getUTCDay();
  const hhmm = (h: number, m: number) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

  const rest = text
    .normalize("NFD")
    .split(/[\n,;]+|:\s+|\s+(?:and|και)\s+/i)
    .map((seg) => {
      let s = seg;
      const take = (re: RegExp, on: (m: RegExpExecArray) => boolean | void) => {
        const m = re.exec(s);
        if (m && on(m) !== false) s = s.slice(0, m.index) + " " + s.slice(m.index + m[0].length);
      };
      if (!customer) {
        for (const c of customers) {
          const names = [c.name.en, c.name.el].map(WORD).join("|");
          take(whole(names), () => void (customer = c.code));
          if (customer) break;
        }
      }
      // Said aloud, a name comes in any order and without its article: "Άγκυρα Ουζερί" for "Ουζερί Η Άγκυρα".
      // Every word of the name, its kind included, has to be there, and only one customer may fit.
      if (!customer) {
        const said = new Set(plain(s).split(/[^\p{L}\p{N}]+/u));
        const fits = customers.filter((c) =>
          [c.name.en, c.name.el].some((n) => {
            const words = plain(n)
              .split(/[^\p{L}\p{N}]+/u)
              .filter((w) => w.length >= 3 && w !== "the");
            return words.length >= 2 && words.every((w) => said.has(w));
          }),
        );
        if (fits.length === 1) {
          const c = fits[0];
          customer = c.code;
          const words = [c.name.en, c.name.el]
            .flatMap((n) => plain(n).split(/[^\p{L}\p{N}]+/u))
            .filter(Boolean);
          s = s.replace(whole(words.map(WORD).join("|")), " ");
        }
      }
      // One telling word is enough, but never inside a line that opens with an amount: "3 ελιές" is olives.
      if (!customer && !/^\s*\d/.test(s)) {
        for (const c of customers) {
          const own = tokens(c).filter((w) => count.get(w) === 1);
          if (own.length === 0) continue;
          take(whole(own.map(WORD).join("|")), () => void (customer = c.code));
          if (customer) {
            // The rest of the name ("Hotel", "Ο") goes with it.
            s = s.replace(whole([...KINDS, "ο", "η", "το", "the"].map(WORD).join("|")), " ");
            break;
          }
        }
      }
      if (!day) {
        // A date written out in full, day first: 28/12/2026, 28.12.26. Without a year it could be an amount.
        take(/(?<![\d.,/-])(\d{1,2})([/.-])(\d{1,2})\2(\d{4}|\d{2})(?![\d/.-])/u, (m) => {
          const [d, mo, y] = [+m[1], +m[3], m[4].length === 2 ? 2000 + +m[4] : +m[4]];
          const made = new Date(Date.UTC(y, mo - 1, d));
          if (mo < 1 || mo > 12 || made.getUTCDate() !== d || y < 2020 || y > 2100) return false;
          day = made.toISOString().slice(0, 10);
        });
        take(whole("today|σημερα".split("|").map(WORD).join("|")), () => void (day ??= date(0)));
        take(whole("tomorrow|αυριο".split("|").map(WORD).join("|")), () => void (day ??= date(1)));
        WEEKDAYS.forEach((names, n) =>
          take(
            whole(
              names
                .split("|")
                .map((w) => (w.endsWith("?") ? w : WORD(w)))
                .join("|"),
            ),
            () => {
              if (day) return false;
              day = date((n - today + 7) % 7 || 7);
            },
          ),
        );
      }
      if (!time) {
        const half = (h: number, m: number, ap: string | undefined) => {
          const p = ap ? plain(ap).replace(/\./g, "") : "";
          const hour = (p === "pm" || p === "μμ") && h < 12 ? h + 12 : h;
          if (hour > 23 || m > 59) return false;
          time = hhmm(hour, m);
        };
        const AP = "(a\\.?m\\.?|p\\.?m\\.?|π\\.?μ\\.?|μ\\.?μ\\.?)";
        take(new RegExp(`(?<!\\d)(\\d{1,2}):(\\d\\d)(?!\\d)\\s*${AP}?(?![\\p{L}])`, "iu"), (m) =>
          half(+m[1], +m[2], m[3]),
        );
        if (!time)
          take(new RegExp(`(?<![\\d.,])(\\d{1,2})\\s*${AP}(?![\\p{L}])`, "iu"), (m) => half(+m[1], 0, m[2]));
        if (!time)
          take(new RegExp(`(?<![\\p{L}])(?:at|${WORD("στις")})\\s+(\\d{1,2})(?![\\d.,:])`, "iu"), (m) =>
            half(+m[1], 0, undefined),
          );
      }
      const left = s.replace(whole(FILLER.split("|").map(WORD).join("|")), " ");
      return s === seg || /[\p{L}\p{N}]/u.test(left) ? s.replace(/\s+/g, " ").trim() : "";
    })
    .filter(Boolean)
    .join("\n")
    .normalize("NFC");
  return {
    customer: customer as string | null,
    day: day as string | null,
    time: time as string | null,
    rest,
  };
}

/** Products whose name, short name or code contains what was typed. */
export function searchProducts(query: string, lang: Lang, all: { id: string; name: L; short: L }[]) {
  const q = query.trim().toLocaleLowerCase(lang);
  if (!q) return [];
  return all.filter((x) =>
    [x.name[lang], x.short[lang], x.id].some((s) => s.toLocaleLowerCase(lang).includes(q)),
  );
}

export const unitShort = (line: Line, lang: Lang) => UNITS[line.unit].short[lang];

/** A wait or a countdown in words: "40 min", "2 h 40 min"; in Greek "40′", "2 ώ. 40′". */
export function duration(min: number, lang: Lang): string {
  // Past a day, the minutes no longer matter: "1 d 7 h".
  if (min >= 1440) {
    const d = Math.floor(min / 1440);
    const rest = Math.floor((min % 1440) / 60);
    if (lang === "el") return `${d} ημ.${rest ? ` ${rest} ώ.` : ""}`;
    return `${d} d${rest ? ` ${rest} h` : ""}`;
  }
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (lang === "el") return h ? `${h} ώ.${m ? ` ${m}′` : ""}` : `${m}′`;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`;
}

/** A line's words without the amount in front: "3 olive oil 5l" → "olive oil 5l". What gets remembered. */
export const wordsOnly = (said: string) => {
  const text = said.normalize("NFC").trim();
  const first = AMOUNT_FIRST.exec(flat(text));
  return first && (first[1] || first[2] || first[3]) ? text.slice(first[0].length).trim() : text;
};

/** How much of each product today's orders ask for, by product and unit. */
export function orderedToday(orders: Order[]) {
  const sums = new Map<string, Map<string, number>>();
  for (const o of orders)
    for (const l of o.lines) {
      if (!l.productId) continue;
      const units = sums.get(l.productId) ?? new Map<string, number>();
      units.set(l.unit, (units.get(l.unit) ?? 0) + l.qty);
      sums.set(l.productId, units);
    }
  return sums;
}

/** When an order happened, for sorting and showing: when it was sent, or when it arrived today. */
export const momentOf = (o: Order) => o.sentAt ?? `${o.day ?? todayIs()}T${o.received}`;
/** The day an order came in. The sample's earlier orders say only the day they were sent, which was the same one. */
export const cameOn = (o: Order) => o.day ?? dayOf(o);
/** When an order came in, for reading: its time, with the day in front when that was not today. */
export const cameAt = (o: Order, lang: Lang) => {
  if (!o.day || o.day === todayIs()) return o.received;
  const w = when(`${o.day}T${o.received}`, lang);
  return `${w.day} ${w.month} ${w.time}`;
};

/** The dates the overview can show. */
export type Range = "today" | "yesterday" | "week" | "month";
export const RANGES: Range[] = ["today", "yesterday", "week", "month"];

const shift = (day: string, by: number) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + by)).toISOString().slice(0, 10);
};
/** The first and last day of a range, counted back from today. */
export function rangeDays(range: Range) {
  const to = todayIs();
  if (range === "yesterday") return { from: shift(to, -1), to: shift(to, -1) };
  if (range === "week") return { from: shift(to, -6), to };
  if (range === "month") return { from: `${to.slice(0, 8)}01`, to };
  return { from: to, to };
}
const dm = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
/** A range's dates, written short: 22/12/2026 for one day, 16–22/12 for several in a month. */
export function rangeDates(range: Range) {
  const { from, to } = rangeDays(range);
  if (from === to) return `${dm(to)}/${to.slice(0, 4)}`;
  return from.slice(5, 7) === to.slice(5, 7) ? `${from.slice(8, 10)}–${dm(to)}` : `${dm(from)}–${dm(to)}`;
}
/** The day an order counts for: today, or for an earlier day's order the day it was sent. */
export const dayOf = (o: Order) => momentOf(o).slice(0, 10);

/** Morning, afternoon or evening at the desk, for the greeting. */
export const partOfDay = () => {
  const hour = Number(now().slice(11, 13));
  return hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
};

/** The same day last week up to this time of day, which today's figures are set against. */
export function lastWeekByNow(orders: Order[]) {
  const day = shift(todayIs(), -7);
  const time = now().slice(11);
  const gone = orders.filter((o) => o.sentAt?.startsWith(day) && o.sentAt.slice(11) <= time);
  return {
    orders: orders.filter((o) => cameOn(o) === day && o.received <= time).length,
    sent: gone.length,
    wait: averageWait(gone),
  };
}

/** One bar pair of the chart: a half hour of one day, or a whole day. */
export type Slot = { label: string; span: string; received: number; sent: number };

const clock = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Orders counted by when they arrived and when they were sent. One day is cut into half hours, from 06:00
 * (or the first order, if earlier) to the last one, or to now for today. Several days are counted by day. */
export function bySlot(orders: Order[], range: Range): Slot[] {
  const { from, to } = rangeDays(range);
  if (from !== to) {
    const days: string[] = [];
    for (let d = from; d <= to; d = shift(d, 1)) days.push(d);
    return days.map((d) => ({
      label: dm(d),
      span: dm(d),
      received: orders.filter((o) => cameOn(o) === d).length,
      sent: orders.filter((o) => o.sentAt?.startsWith(d)).length,
    }));
  }
  const slot = (hhmm: string) => Math.floor(minutes(hhmm) / 30);
  const sent = orders.filter((o) => o.sentAt?.startsWith(to)).map((o) => slot(o.sentAt!.slice(11)));
  const arrived = orders.filter((o) => cameOn(o) === to).map((o) => slot(o.received));
  // Someone at the desk before six sees a chart that starts then, not an empty one.
  const right = to === todayIs() ? slot(now().slice(11)) : 12;
  const first = Math.min(12, right, ...arrived, ...sent);
  const last = Math.max(right, first, ...arrived, ...sent);
  return Array.from({ length: last - first + 1 }, (_, i) => ({
    label: clock((first + i) * 30),
    span: `${clock((first + i) * 30)}–${clock((first + i + 1) * 30)}`,
    received: arrived.filter((n) => n === first + i).length,
    sent: sent.filter((n) => n === first + i).length,
  }));
}

/**
 * Puts text on the clipboard. The browser's clipboard is tried first; where the page is not allowed to use it
 * (inside a frame, on an older browser, or without a secure address) the text is copied the older way, from a
 * field that is never seen. Answers whether it worked.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fall through to the older way.
  }
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
  // Inside an open dialog only the dialog can take focus, so the field goes there.
  const home = document.querySelector("dialog[open]") ?? document.body;
  const before = document.activeElement as HTMLElement | null;
  home.appendChild(box);
  box.select();
  box.setSelectionRange(0, text.length);
  let done = false;
  try {
    done = document.execCommand("copy");
  } catch {
    done = false;
  }
  box.remove();
  before?.focus({ preventScroll: true });
  return done;
}

/** What an email address looks like, for checking one a person typed. */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The message of an email without what mail programs add around it: forwarding headers, quote marks, a signature. */
export function emailBody(text: string): { body: string; sender: string } {
  let sender = "";
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/^(?:>\s?)+/, ""))
    .filter((line) => {
      if (/^-{2,}\s*(forwarded message|προωθημένο μήνυμα)\s*-{2,}$/i.test(line.trim())) return false;
      if (/^begin forwarded message:?$/i.test(line.trim())) return false;
      const head = /^(from|date|sent|subject|to|cc|από|ημερομηνία|στάλθηκε|θέμα|προς|κοιν\.?):\s*(.*)$/i.exec(
        line.trim(),
      );
      if (!head) return true;
      // The first "From:" of a forwarded message is the customer who wrote it.
      if (/^(from|από)$/i.test(head[1]) && !sender) sender = head[2];
      return false;
    });
  let body = lines.join("\n");
  const end = body.search(/\n-- ?\n|\n(?:sent from my|στάλθηκε από το)\s/i);
  if (end >= 0) body = body.slice(0, end);
  return { body: body.replace(/\n{3,}/g, "\n\n").trim(), sender };
}

/** Text as it is compared: no accents, no capitals, no stray marks, single spaces. */
const bare = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase()
    .replace(/[΄ʹ'’`"]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** What the heading of a column says it holds. A code is asked first: "Κωδικός είδους" is a code, not a name. */
const COLUMNS: [kind: "code" | "qty" | "unit" | "note" | "name", says: RegExp][] = [
  ["code", /κωδικ|κωδ\.|(?<!\p{L})(code|sku|ref)(?!\p{L})/u],
  ["qty", /ποσοτ|(?<!\p{L})(ποσ|τεμαχια|qty|quantity|amount|pieces)(?!\p{L})/u],
  ["unit", /μοναδα|μ\.μ|συσκευασια|(?<!\p{L})(unit|uom|pack)(?!\p{L})/u],
  ["note", /σχολι|παρατηρησ|σημειωσ|(?<!\p{L})(notes?|comments?|remarks?)(?!\p{L})/u],
  ["name", /ειδος|ειδη|προιον|περιγραφη|ονομασια|(?<!\p{L})(items?|products?|description|article)(?!\p{L})/u],
];
const SHEET_UNIT: [RegExp, UnitId][] = [
  [/κιβ|κουτ|χαρτοκ|(?<!\p{L})(cs|cases?|box(es)?|ctn)(?!\p{L})/u, "cs"],
  [/κιλ|(?<!\p{L})(kg|kgs|kilos?|κγ)(?!\p{L})/u, "kg"],
  [/τεμ|τμχ|(?<!\p{L})(pcs?|pieces?|ea|each)(?!\p{L})/u, "pcs"],
];
const inWords = (text: string, words: string) => {
  const at = text.indexOf(words);
  const letter = (ch: string | undefined) => ch !== undefined && /[\p{L}\p{N}]/u.test(ch);
  return at >= 0 && !letter(text[at - 1]) && !letter(text[at + words.length]);
};
const amountOf = (cell: string) => {
  const m = /^\s*(\d{1,6}(?:[.,]\d{1,4})?)\s*(.*)$/u.exec(cell);
  return m ? { qty: parseQty(m[1]), unit: m[2] } : { qty: null, unit: "" };
};

/**
 * Turns the rows of a customer's spreadsheet into order lines. Here it stands in for the AI reader. It looks for
 * the row of column headings (item, quantity, unit, notes, code); with none, it takes the column of numbers as
 * the amounts and the wordiest column as the names. A row with no amount is not ordered: suppliers send out
 * a list of everything they sell and the customer fills in only what they want. What stands above the
 * headings is handed back as `heading`: that is where a sheet says who it is from and when it is wanted.
 */
export function sheetOrder(rows: string[][], all: Product[], idOf: (n: number) => string) {
  type Kind = (typeof COLUMNS)[number][0];
  const cols: Partial<Record<Kind, number>> = {};
  const otherNames: number[] = [];
  let top = -1;
  for (let r = 0; r < Math.min(rows.length, 25) && top < 0; r++) {
    const found: Partial<Record<Kind, number>> = {};
    const more: number[] = [];
    rows[r].forEach((cell, c) => {
      const says = bare(cell);
      if (!says || says.length > 40) return;
      const kind = COLUMNS.find(([, re]) => re.test(says))?.[0];
      if (!kind) return;
      if (found[kind] === undefined) found[kind] = c;
      else if (kind === "name") more.push(c);
    });
    if (found.name !== undefined && found.qty !== undefined) {
      Object.assign(cols, found);
      otherNames.push(...more);
      top = r;
    }
  }
  if (top < 0) {
    // No headings: the amounts are the column that is mostly numbers (but not a 1, 2, 3 count of the rows),
    // and the names are the column with the most letters in it.
    const width = Math.max(0, ...rows.map((r) => r.length));
    let letters = 0;
    for (let c = 0; c < width; c++) {
      const cells = rows.map((r) => r[c] ?? "").filter(Boolean);
      if (cells.length === 0) continue;
      const amounts = cells.map((x) => amountOf(x).qty).filter((q): q is number => q !== null);
      const counting = amounts.length > 2 && amounts.every((q, i) => q === i + 1);
      if (cols.qty === undefined && amounts.length >= cells.length * 0.6 && !counting) cols.qty = c;
      const count = cells.reduce((n, x) => n + (x.match(/\p{L}/gu)?.length ?? 0), 0) / cells.length;
      if (count > letters) ((letters = count), (cols.name = c));
    }
    if (cols.qty === undefined || cols.name === undefined || cols.qty === cols.name)
      return { lines: [] as Line[], heading: rows.map((r) => r.join(" ")).join("\n") };
  }

  const names = (p: Product) => [p.name.en, p.name.el, p.short.en, p.short.el].map(bare);
  const lines: Line[] = [];
  const above: string[] = rows.slice(0, Math.max(top, 0)).map((r) => r.join(" "));
  for (const row of rows.slice(top + 1)) {
    if (lines.length >= 200) break;
    const cell = (c: number | undefined) => (c === undefined ? "" : (row[c] ?? "").trim());
    const name = cell(cols.name);
    const amount = amountOf(cell(cols.qty));
    if (!name || amount.qty === null) {
      // With no headings, what comes before the first line is the sheet's own heading.
      if (top < 0 && lines.length === 0) above.push(row.join(" "));
      continue;
    }
    if (/^(γενικο )?(συνολο|total|sum)/.test(bare(name))) continue;
    const unitText = cell(cols.unit) || amount.unit;
    // An amount in grams is kilos: 500 γρ. of lemons is half a kilo, never 500 of anything.
    const grams = /γρ|(?<!\p{L})(g|gr|grams?)(?!\p{L})/u.test(bare(unitText));
    const unit = grams ? "kg" : (SHEET_UNIT.find(([re]) => re.test(bare(unitText)))?.[1] ?? null);
    const note = cell(cols.note).normalize("NFC");
    const said = [cell(cols.qty), cols.unit === undefined ? "" : cell(cols.unit), name]
      .filter(Boolean)
      .join(" ")
      .normalize("NFC");
    const base = {
      id: idOf(lines.length + 1),
      qty: grams ? Math.round(amount.qty) / 1000 : amount.qty,
      said: { en: said, el: said },
      ...(note ? { note } : {}),
      ...(unit ? { unitSaid: true as const } : {}),
    };

    // A code is the surest thing a sheet can say. Then the name as written, in either language it was given in.
    const code = bare(cell(cols.code));
    let found = code ? all.filter((p) => bare(p.id) === code) : [];
    for (const written of [name, ...otherNames.map(cell)].map(bare).filter((w) => w.length > 1)) {
      if (found.length > 0) break;
      found = all.filter((p) => names(p).includes(written));
      // Then a name that holds what was written ("ελαιόλαδο" fits three oils), or that is held in it as whole
      // words ("ντομάτες, ώριμες"): never as part of a longer word.
      if (found.length === 0 && written.length > 2)
        found = all.filter((p) => names(p).some((n) => n.includes(written) || inWords(written, n)));
    }
    // A code for one product on a row that names another in full: the row contradicts itself, a person decides.
    const called = all.filter((p) => [p.name.en, p.name.el].map(bare).includes(bare(name)));
    if (code && found.length === 1 && called.length > 0 && !called.includes(found[0]))
      found = [found[0], ...called];
    lines.push(
      found.length === 0
        ? { ...base, unit: unit ?? "pcs", productId: null, state: "missing", options: [] }
        : inItsUnit({
            ...base,
            unit: unit ?? found[0].unit,
            productId: found[0].id,
            state: found.length === 1 ? "sure" : "review",
            options: found.length === 1 ? [] : found.slice(0, 3).map((x) => ({ productId: x.id, times: 0 })),
          }),
    );
  }
  return { lines, heading: above.join("\n") };
}

/**
 * Turns one email forwarded to the order address into a draft order: who it is for and when, from the subject
 * and the words; the lines, from the words. A stand-in for the AI reader, like readHeading and readTyped: it
 * knows amounts, units and the products' own names, and nothing else. A spreadsheet that came with the email is read into
 * lines by sheetOrder; any other file is named on the order with why it was not read.
 */
export function orderFromEmail(
  email: {
    id: string;
    from: string;
    subject: string;
    text: string;
    files: InboundFile[];
    read?: {
      lines: ReadLine[];
      heading?: { customer: string | null; day: string | null; time: string | null };
    };
  },
  customers: Customer[],
  products: Product[],
  now: string,
  id: string,
): Order {
  const { body, sender } = emailBody(email.text);
  const lang: Lang = /[\u0370-\u03ff]/.test(body) ? "el" : "en";
  const nameOf = (from: string) =>
    from
      .replace(/<[^>]*>/g, "")
      .replace(/["']/g, "")
      .trim();
  // What a linked phone forwarded on WhatsApp carries no subject of its own: only the name it was posted under.
  const subject = /^WhatsApp(?: #[a-z0-9]{6,16})?$/.test(email.subject.trim())
    ? ""
    : email.subject.replace(/^\s*(?:(?:fwd?|re|πρθ|απ|σχετ)\s*:\s*)+/i, "");
  // Who and when can be said in the subject, by the sender's name, or in the message. The message wins.
  // A forwarded email names its first sender inside; one sent straight to the address was written by the customer.
  // A linked phone is a member of staff passing a customer's order on: its own address names nobody.
  const viaWhatsApp = /^(?:.*<)?wa-[0-9]{7,15}@in\.useorderinbox\.com>?$/i.test(email.from.trim());
  const writer = nameOf(sender) || (viaWhatsApp ? "" : nameOf(email.from));
  const around = readHeading(`${writer}\n${subject}`, customers, now);
  const inside = readHeading(body, customers, now);
  // A spreadsheet that came with it is read into lines; what stands above its headings can say who and when too.
  const file =
    email.files.find((f) => f.rows) ??
    email.files.find((f) => f.kind) ??
    email.files.find((f) => !/^image\/(gif|svg)/.test(f.type)) ??
    null;
  // What voice notes that came with it say, written down.
  const heard = email.files
    .map((f) => f.heard ?? "")
    .filter(Boolean)
    .join("\n");
  const sheet = file?.rows ? sheetOrder(file.rows, products, (n) => `${id}-f${n}`) : null;
  const top = sheet ? readHeading(sheet.heading, customers, now) : null;
  // A voice note often opens with who is calling and when they want it.
  const spoken = heard ? readHeading(heard, customers, now) : null;
  // A photo or PDF says it in its letterhead or its delivery line, as the language model read it. The message's
  // own words come first; the file comes before the sender's name, who may only have passed it on.
  const form = email.read?.heading;
  const formOf = customers.find((c) => c.code === form?.customer)?.code;
  const code = inside.customer ?? formOf ?? spoken?.customer ?? top?.customer ?? around.customer;
  const who = writer || sender || (viaWhatsApp ? "" : email.from);
  const customer = customers.find((c) => c.code === code) ?? {
    // Nobody the supplier knows by that name: the order is kept under the sender's, for a person to put right.
    // On WhatsApp there is no sender's name to keep it under, so it says what is still to be done.
    code: "?",
    name: who ? { en: who, el: who } : { en: "Confirm customer", el: "Επιβεβαίωση πελάτη" },
  };
  const day =
    inside.day ??
    form?.day ??
    spoken?.day ??
    top?.day ??
    around.day ??
    readHeading("tomorrow", customers, now).day ??
    now.slice(0, 10);
  const time = inside.time ?? form?.time ?? spoken?.time ?? top?.time ?? around.time ?? "07:00";
  // A line is an amount of something. Words with no amount are the customer talking ("Good morning", "thank
  // you"), and so are the words in front of a line ("also add 6 milk") and a closing "please".
  const asked = askedFor(inside.rest, lang, products);
  // When a language model has read the message, its reading is used; otherwise the rules above. The model also
  // reads any photo, PDF or voice note, and says which each line came from; the rules can read a voice note's words.
  const tidy = (l: Line) => ({
    ...l,
    said: { en: l.said.en.normalize("NFC"), el: l.said.el.normalize("NFC") },
  });
  const read = email.read?.lines.slice(0, 80);
  const all = read
    ? linesFromRead(read, heard ? `${body}\n${heard}` : body, lang, products, (n) => `${id}-${n}`).map(tidy)
    : readTyped(asked, lang, products, (n) => `${id}-${n}`).map(tidy);
  // Lines the message itself asks for, and lines read out of a file that came with it.
  const lines = read ? all.filter((_, i) => !read[i].file) : all;
  const inFile = read
    ? all.filter((_, i) => read[i].file)
    : spoken
      ? readTyped(
          askedFor(spoken.rest, /[\u0370-\u03ff]/.test(heard) ? "el" : "en", products),
          /[\u0370-\u03ff]/.test(heard) ? "el" : "en",
          products,
          (n) => `${id}-v${n}`,
        ).map(tidy)
      : [];
  const kind = !file
    ? null
    : /sheet|excel|csv/.test(file.type) || /\.(xlsx?|csv)$/i.test(file.name)
      ? "sheet"
      : (file.kind ?? (/pdf/.test(file.type) || /\.pdf$/i.test(file.name) ? "pdf" : "image"));
  // Why a photo, PDF or voice note gave nothing: it could not be read, or it was read and held no order lines.
  const unreadMedia =
    file?.problem ??
    (file?.kind === "audio"
      ? file.heard === undefined
        ? ("broken" as const)
        : inFile.length === 0
          ? ("empty" as const)
          : undefined
      : file?.seen
        ? inFile.length === 0
          ? ("empty" as const)
          : undefined
        : ("broken" as const));
  return {
    id,
    customer,
    // What a linked phone forwarded to Order Inbox's WhatsApp number arrives as an email from that phone.
    source: viaWhatsApp ? "whatsapp" : "email",
    received: now.slice(11),
    day: now.slice(0, 10),
    delivery: `${day}T${time}`,
    greet: { en: "", el: "" },
    bye: { en: "", el: "" },
    // With a file, the lines read here are the ones the message asked for in its own words.
    lines: file
      ? [...lines.map((l) => ({ ...l, from: "message" as const })), ...(sheet?.lines ?? []), ...inFile]
      : lines,
    sent: false,
    edited: false,
    emailId: email.id,
    raw: body.normalize("NFC"),
    ...(email.read ? { readBy: "model" as const } : {}),
    ...(file && kind
      ? {
          attachment: {
            name: { en: file.name, el: file.name },
            kind,
            href: `/api/inbound/file?email=${encodeURIComponent(email.id)}&file=${encodeURIComponent(file.id)}`,
            // A sheet that was read but held no lines says so; one that could not be read says why.
            ...(sheet
              ? sheet.lines.length === 0
                ? { unread: "empty" as const }
                : {}
              : file.kind
                ? unreadMedia
                  ? { unread: unreadMedia }
                  : {}
                : { unread: file.problem ?? ("kind" as const) }),
            ...(file.heard ? { heard: file.heard.normalize("NFC").slice(0, 1500) } : {}),
          },
        }
      : {}),
  };
}

/** Text as a search compares it: small letters, no accents. */
export const plainText = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
/**
 * Whether an order is found by what was typed. Every list of orders searches the same things: the customer (its
 * name in either language, and its code), the order's number, its number in SoftOne, and what was ordered (the
 * product's name, and the customer's own words for it).
 */
export function orderMatches(o: Order, typed: string): boolean {
  const q = plainText(typed.trim());
  if (!q) return true;
  const texts = [o.customer.name.en, o.customer.name.el, o.customer.code, o.id, o.erpNo ?? ""];
  for (const l of o.lines) {
    const p = product(l.productId);
    texts.push(l.said.en, l.said.el, l.asked ?? "", p?.name.en ?? "", p?.name.el ?? "");
  }
  return texts.some((x) => plainText(x).includes(q));
}

/**
 * Half hours joined into wider slots, so that a day fits a narrow chart in at most `most` bars: by the hour, or
 * by two, three or four hours on a long day. Slots start on the clock (10:00, 12:00), not wherever the day began.
 * Gives back the slots and how many minutes each one covers. Days are left as they are.
 */
export function widerSlots(rows: Slot[], most: number): { rows: Slot[]; minutes: number } {
  const start = (r: Slot) => {
    const m = /^(\d{2}):(\d{2})/.exec(r.span);
    return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
  };
  if (rows.length <= most || rows.some((r) => Number.isNaN(start(r)))) return { rows, minutes: 30 };
  const minutes = [60, 120, 180, 240, 360].find((w) => Math.ceil((rows.length * 30) / w) + 1 <= most) ?? 360;
  const wide = new Map<number, Slot>();
  for (const r of rows) {
    const at = Math.floor(start(r) / minutes) * minutes;
    const had = wide.get(at);
    if (had) {
      had.received += r.received;
      had.sent += r.sent;
      had.span = `${had.span.slice(0, 5)}–${clock(start(r) + 30)}`;
    } else {
      wide.set(at, {
        ...r,
        label: clock(at).slice(0, 2),
        span: `${clock(start(r))}–${clock(start(r) + 30)}`,
      });
    }
  }
  return { rows: [...wide.values()], minutes };
}

/**
 * How long ago something happened, short enough for the end of a row: "now", "5 min", "3 h", then the day
 * ("23 Dec"). Both times are desk time, "2026-12-26T10:30".
 */
export function sinceText(at: string, now: string, lang: Lang, t: (text: string) => string): string {
  const min = Math.round((Date.parse(`${now}:00Z`) - Date.parse(`${at}:00Z`)) / 60_000);
  if (min < 1) return t("now");
  if (min < 60) return `${min} ${t("min")}`;
  if (min < 24 * 60 && at.slice(0, 10) === now.slice(0, 10)) return `${Math.floor(min / 60)} ${t("h")}`;
  const w = when(at, lang);
  return `${w.day} ${w.month}`;
}
