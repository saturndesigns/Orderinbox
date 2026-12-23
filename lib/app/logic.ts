/** What the screens work out from the orders: status, counts, dates and the order the list is in. */
import type { Lang } from "@/lib/i18n";
import { NOW, UNITS, product, type L, type Line, type Order, type Source } from "@/lib/app/data";

/** review: a guess to confirm. missing: a line with no product. ready: every line matched. sent: in the ERP. */
export type Status = "review" | "missing" | "ready" | "sent";

export function statusOf(o: Order): Status {
  if (o.sent) return "sent";
  if (o.lines.some((l) => l.state === "missing")) return "missing";
  if (o.lines.some((l) => l.state === "review")) return "review";
  return "ready";
}
/** An order that waits on a person: something to confirm, or something not found. */
export const needsYou = (o: Order) => statusOf(o) === "review" || statusOf(o) === "missing";
export const openLines = (o: Order) => o.lines.filter((l) => l.state !== "sure");

/** How many of ten marks to fill for the share of lines that are matched. */
export const matchedTenths = (o: Order) =>
  Math.round((o.lines.filter((l) => l.state === "sure").length / o.lines.length) * 10);

export const byDelivery = (a: Order, b: Order) =>
  a.delivery.localeCompare(b.delivery) || a.id.localeCompare(b.id);

const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
/** Minutes the oldest order that needs a person has waited. */
export function oldestWait(orders: Order[]) {
  const now = minutes(NOW.slice(11));
  const waits = orders.filter(needsYou).map((o) => now - minutes(o.received));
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
  const [y, m, d] = NOW.slice(0, 10).split("-");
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
export const lineName = (line: Line, lang: Lang) => product(line.productId)?.name[lang] ?? line.said[lang];

/** A customer's message, in pieces: plain text, and each line's words with whether they still need a person. */
export function messageParts(o: Order, lang: Lang): { text: string; flag: boolean }[] {
  const and = lang === "el" ? " και " : " and ";
  const parts: { text: string; flag: boolean }[] = [];
  if (o.greet[lang]) parts.push({ text: o.greet[lang], flag: false });
  o.lines.forEach((l, i) => {
    if (i > 0) parts.push({ text: i === o.lines.length - 1 ? and : ", ", flag: false });
    parts.push({ text: l.said[lang], flag: l.state !== "sure" });
  });
  if (o.bye[lang]) parts.push({ text: o.bye[lang], flag: false });
  return parts;
}

export const SOURCE_ORDER: Source[] = ["viber", "whatsapp", "email", "voice", "photo", "phone"];
export const SOURCE_COLOR: Record<Source, string> = {
  viber: "#7c5cf6",
  whatsapp: "#25d366",
  email: "#3b82f6",
  voice: "#12b5c9",
  photo: "#f2a81d",
  phone: "#55bf3a",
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
export function duration(min: number, lang: Lang) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (lang === "el") return h ? `${h} ώ.${m ? ` ${m}′` : ""}` : `${m}′`;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`;
}

/** A line's words without the amount in front: "3 olive oil 5l" → "olive oil 5l". What gets remembered. */
export const wordsOnly = (said: string) =>
  said.replace(/^\s*[\d.,]+\s*(cs|kg|pcs|κιβ\.|κιλά|τεμ\.)?\s*/i, "").trim();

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
export const momentOf = (o: Order) => o.sentAt ?? `${NOW.slice(0, 10)}T${o.received}`;

export type HalfHour = { start: string; end: string; received: number; sent: number };

const clock = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Today's orders counted by the half hour they arrived in and the half hour they were sent in, from 06:00
 * (or the first order, if earlier) up to the half hour that holds now. */
export function byHalfHour(orders: Order[]): HalfHour[] {
  const day = NOW.slice(0, 10);
  const slot = (hhmm: string) => Math.floor(minutes(hhmm) / 30);
  const sentToday = orders.filter((o) => o.sentAt?.startsWith(day)).map((o) => slot(o.sentAt!.slice(11)));
  const arrived = orders.map((o) => slot(o.received));
  const first = Math.min(12, ...arrived);
  const last = Math.max(slot(NOW.slice(11)), ...arrived, ...sentToday);
  return Array.from({ length: last - first + 1 }, (_, i) => ({
    start: clock((first + i) * 30),
    end: clock((first + i + 1) * 30),
    received: arrived.filter((n) => n === first + i).length,
    sent: sentToday.filter((n) => n === first + i).length,
  }));
}
