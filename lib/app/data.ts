/**
 * Sample data for the app screens. None of it comes from a real supplier: it stands in for the back end
 * until that exists, and the types here are what the screens expect the back end to return.
 */
import type { Lang } from "@/lib/i18n";

/** A text that exists in both languages (names of sample customers and products, what a customer wrote). */
export type L = { en: string; el: string };
export const pick = (l: L, lang: Lang) => l[lang];

export type UnitId = "pcs" | "cs" | "kg";
/** short: beside a quantity. long: in the unit picker. said: how a customer writes it in a message. */
export const UNITS: Record<UnitId, { short: L; long: L; said: L }> = {
  pcs: { short: { en: "pcs", el: "τεμ." }, long: { en: "Pieces", el: "Τεμάχια" }, said: { en: "", el: "" } },
  cs: {
    short: { en: "cs", el: "κιβ." },
    long: { en: "Cases", el: "Κιβώτια" },
    said: { en: "cs", el: "κιβ." },
  },
  kg: { short: { en: "kg", el: "kg" }, long: { en: "Kilos", el: "Κιλά" }, said: { en: "kg", el: "κιλά" } },
};

export type Product = { id: string; name: L; short: L; unit: UnitId };

const p = (id: string, en: string, el: string, shortEn: string, shortEl: string, unit: UnitId): Product => ({
  id,
  name: { en, el },
  short: { en: shortEn, el: shortEl },
  unit,
});

export const PRODUCTS: Product[] = [
  p("FET-0042", "Feta PDO 2 kg", "Φέτα ΠΟΠ 2 kg", "feta", "φέτα", "cs"),
  p("TOM-0011", "Tomatoes, class A", "Ντομάτες Α΄", "tomatoes", "ντομάτες", "kg"),
  p("OIL-0105", "Olive oil 5 L", "Ελαιόλαδο 5 L", "olive oil 5l", "ελαιόλαδο 5λ", "pcs"),
  p("YOG-0020", "Strained yoghurt 5 kg", "Γιαούρτι στραγγιστό 5 kg", "yoghurt", "γιαούρτι", "pcs"),
  p("LEM-0007", "Lemons", "Λεμόνια", "lemons", "λεμόνια", "kg"),
  p("POT-0003", "Potatoes", "Πατάτες", "potatoes", "πατάτες", "kg"),
  p("CUC-0009", "Cucumbers", "Αγγούρια", "cucumbers", "αγγούρια", "kg"),
  p("ONI-0004", "Onions, dry", "Κρεμμύδια ξερά", "onions", "κρεμμύδια", "kg"),
  p("HAL-0031", "Halloumi 250 g", "Χαλούμι 250 g", "halloumi", "χαλούμι", "pcs"),
  p("OLV-0052", "Kalamata olives 3 kg", "Ελιές Καλαμών 3 kg", "olives", "ελιές", "pcs"),
  p("PIT-0060", "Pita bread, pack of 10", "Πίτες για σουβλάκι, 10 τεμ.", "pita", "πίτες", "cs"),
  p("EGG-0012", "Eggs, tray of 30", "Αυγά, θήκη 30 τεμ.", "eggs", "αυγά", "pcs"),
  p("MLK-0015", "Fresh milk 1 L", "Γάλα φρέσκο 1 L", "milk", "γάλα", "pcs"),
  p("FLO-0070", "Flour 25 kg", "Αλεύρι 25 kg", "flour", "αλεύρι", "pcs"),
  p("SUN-0110", "Sunflower oil 10 L", "Ηλιέλαιο 10 L", "sunflower oil", "ηλιέλαιο", "pcs"),
  p("CHK-0201", "Chicken fillet", "Φιλέτο κοτόπουλο", "chicken fillet", "φιλέτο κοτόπουλο", "kg"),
  p("PRK-0210", "Pork neck", "Χοιρινός λαιμός", "pork neck", "χοιρινό λαιμό", "kg"),
  p("TZA-0025", "Tzatziki 2 kg", "Τζατζίκι 2 kg", "tzatziki", "τζατζίκι", "pcs"),
  p("ORG-0090", "Oregano 500 g", "Ρίγανη 500 g", "oregano", "ρίγανη", "pcs"),
  // Close relatives of the products above: what the match picker offers when a customer's wording fits more than one.
  p("OIL-0101", "Olive oil 1 L", "Ελαιόλαδο 1 L", "olive oil 1l", "ελαιόλαδο 1λ", "pcs"),
  p("OIL-0115", "Olive oil 5 L bio", "Ελαιόλαδο 5 L βιο", "olive oil bio", "ελαιόλαδο βιο", "pcs"),
  p("YOG-0021", "Strained yoghurt 1 kg", "Γιαούρτι στραγγιστό 1 kg", "yoghurt 1kg", "γιαούρτι 1kg", "pcs"),
  p("YOG-0030", "Sheep yoghurt 1 kg", "Γιαούρτι πρόβειο 1 kg", "sheep yoghurt", "πρόβειο γιαούρτι", "pcs"),
  p("FET-0044", "Feta PDO 4 kg tin", "Φέτα ΠΟΠ δοχείο 4 kg", "feta tin", "φέτα δοχείο", "pcs"),
  p("FET-0040", "Feta PDO 400 g", "Φέτα ΠΟΠ 400 g", "feta 400g", "φέτα 400g", "pcs"),
  p("POT-0005", "Potatoes, baby", "Πατάτες baby", "baby potatoes", "πατάτες baby", "kg"),
  p(
    "POT-0008",
    "Fries, frozen 2.5 kg",
    "Πατάτες προτηγανισμένες 2,5 kg",
    "fries",
    "πατάτες κατεψυγμένες",
    "pcs",
  ),
  p("MLK-0016", "Fresh milk 2 L", "Γάλα φρέσκο 2 L", "milk 2l", "γάλα 2λ", "pcs"),
  p("MLK-0018", "Milk 3.5% 10 L", "Γάλα 3,5% 10 L", "milk 10l", "γάλα 10λ", "pcs"),
];
/** The products the generated sample orders draw from: the first nineteen, one of each kind. */
const POOL = PRODUCTS.slice(0, 19);

export const product = (id: string | null) => PRODUCTS.find((x) => x.id === id) ?? null;

export type Customer = { code: string; name: L };

export const CUSTOMERS: Customer[] = (
  [
    ["Platanos Taverna", "Ταβέρνα Ο Πλάτανος"],
    ["Café Aigli", "Καφέ Αίγλη"],
    ["Nikos Grill", "Ψησταριά Νίκος"],
    ["Thalassa Meze", "Μεζεδοπωλείο Θάλασσα"],
    ["Akti Hotel", "Ξενοδοχείο Ακτή"],
    ["Kyma Fish Tavern", "Ψαροταβέρνα Το Κύμα"],
    ["Elia Bistro", "Μπιστρό Ελιά"],
    ["To Steki Souvlaki", "Σουβλάκι Το Στέκι"],
    ["Galini Bakery", "Αρτοποιείο Γαλήνη"],
    ["Pelagos Beach Bar", "Beach Bar Πέλαγος"],
    ["Mylos Restaurant", "Εστιατόριο Ο Μύλος"],
    ["Lefkes Ouzeri", "Ουζερί Οι Λεύκες"],
    ["Kipos Café", "Καφέ Ο Κήπος"],
    ["Faros Hotel", "Ξενοδοχείο Φάρος"],
    ["Avli Taverna", "Ταβέρνα Η Αυλή"],
    ["Meltemi Grill", "Ψησταριά Το Μελτέμι"],
    ["Stoa Bar", "Μπαρ Η Στοά"],
    ["Ampeli Wine Bar", "Wine Bar Το Αμπέλι"],
    ["Votsalo Taverna", "Ταβέρνα Το Βότσαλο"],
    ["Kentro Pizzeria", "Πιτσαρία Το Κέντρο"],
    ["Thea Rooftop", "Rooftop Η Θέα"],
    ["Pigi Catering", "Catering Η Πηγή"],
    ["Nisos Suites", "Nisos Suites"],
    ["Dromos Deli", "Deli Ο Δρόμος"],
    // The eight below have no order today. The first five ordered on earlier days; the last three never have.
    ["Kochyli Taverna", "Ταβέρνα Το Κοχύλι"],
    ["Roloi Bar", "Bar Το Ρολόι"],
    ["Liostasi Hotel", "Ξενοδοχείο Λιοστάσι"],
    ["Petra Bakery", "Φούρνος Η Πέτρα"],
    ["Akrogiali Fish Tavern", "Ψαροταβέρνα Το Ακρογιάλι"],
    ["Plateia Café", "Καφέ Η Πλατεία"],
    ["Ilios Catering", "Catering Ο Ήλιος"],
    ["Ammos Beach Bar", "Beach Bar Η Άμμος"],
  ] as const
).map(([en, el], i) => ({ code: i === 0 ? "C-00418" : `C-00${300 + i * 7}`, name: { en, el } }));

/** How the order reached us. Voice notes and photos arrive inside Viber or WhatsApp; `via` says which.
 * "typed" is an order a person at the desk typed in themselves, after a call or a visit. */
export type Source = "viber" | "whatsapp" | "email" | "voice" | "photo" | "typed";
export type Carrier = "viber" | "whatsapp";

/** sure: matched to a product. review: a best guess that a person must confirm. missing: nothing in the product list fits. */
export type LineState = "sure" | "review" | "missing";

export type Line = {
  id: string;
  qty: number;
  unit: UnitId;
  /** The words the customer used for this line. */
  said: L;
  productId: string | null;
  state: LineState;
  /** The products offered in the match picker, best first, with how often this customer ordered each. */
  options: { productId: string; times: number }[];
};

export type Order = {
  id: string;
  customer: Customer;
  source: Source;
  via?: Carrier;
  /** HH:MM on the day shown. */
  received: string;
  /** Local date and time of delivery, "2026-12-23T07:00". */
  delivery: string;
  /** A spreadsheet that came attached to an email: the lines were read from its rows, not from the message. */
  attachment?: { name: L; kind: "sheet" | "pdf" | "image" };
  /** The message around the lines: how it opens and closes. */
  greet: L;
  bye: L;
  lines: Line[];
  sent: boolean;
  /** True once a person has changed a line. */
  edited: boolean;
  /** Minutes until the truck for this delivery is loaded. */
  truckInMin?: number;
  /** Set once the order is in the ERP: when it went, who approved it, and the ERP's own number for it. */
  sentAt?: string;
  approvedBy?: L;
  erpNo?: string;
};

/** The moment the sample data describes. Waiting times are measured from here. */
export const NOW = "2026-12-22T08:56";
export const USER = { name: { en: "Eleni", el: "Ελένη" }, initial: { en: "E", el: "Ε" } };
/** The supplier whose order desk this is. */
export const COMPANY = "Fresh Foods";

/**
 * Who works the order desk. An order someone forwards lands under their name: it is told apart by the Viber or
 * WhatsApp account they linked, or by the email address they sent it from.
 * owner and admin run the team and the ERP connection; an approver checks and sends orders; a viewer only looks.
 */
export type Role = "owner" | "admin" | "approver" | "viewer";
export type Member = {
  id: string;
  /** Not known for an invite: the person adds their own name when they accept. */
  name: L | null;
  email: string;
  role: Role;
  viber: boolean;
  whatsapp: boolean;
  /** Set while an invite is out: the last day its link works, "2026-12-29". */
  invitedUntil?: string;
  you?: boolean;
};
export const TEAM: Member[] = [
  {
    id: "m1",
    name: { en: "Eleni Papadaki", el: "Ελένη Παπαδάκη" },
    email: "eleni@freshfoods.example",
    role: "owner",
    viber: true,
    whatsapp: true,
    you: true,
  },
  {
    id: "m2",
    name: { en: "Nikos Georgiou", el: "Νίκος Γεωργίου" },
    email: "nikos@freshfoods.example",
    role: "admin",
    viber: true,
    whatsapp: false,
  },
  {
    id: "m3",
    name: { en: "Maria Ioannou", el: "Μαρία Ιωάννου" },
    email: "maria@freshfoods.example",
    role: "approver",
    viber: false,
    whatsapp: true,
  },
  {
    id: "m4",
    name: { en: "Kostas Dimou", el: "Κώστας Δήμου" },
    email: "kostas@freshfoods.example",
    role: "viewer",
    viber: false,
    whatsapp: false,
  },
  {
    id: "m5",
    name: null,
    email: "sofia@freshfoods.example",
    role: "approver",
    viber: false,
    whatsapp: false,
    invitedUntil: "2026-12-29",
  },
];
/** A sample of the link an invite carries. It leads nowhere outside this prototype. */
export const INVITE_LINK = "https://orderinbox.example/join/fresh-foods";

const sure = (id: string, qty: number, productId: string, unit?: UnitId): Line => {
  const pr = product(productId)!;
  const u = unit ?? pr.unit;
  const words = (lang: Lang) => [qty, UNITS[u].said[lang], pr.short[lang]].filter((w) => w !== "").join(" ");
  return {
    id,
    qty,
    unit: u,
    said: { en: words("en"), el: words("el") },
    productId,
    state: "sure",
    options: [],
  };
};
const unsure = (line: Line, options: [string, number][]): Line => ({
  ...line,
  state: "review",
  options: options.map(([productId, times]) => ({ productId, times })),
});
const missing = (id: string, qty: number, unit: UnitId, en: string, el: string): Line => ({
  id,
  qty,
  unit,
  said: { en, el },
  productId: null,
  state: "missing",
  options: [],
});

const HELLO: L[] = [
  { en: "Morning, I need ", el: "Καλημέρα, θέλω " },
  { en: "Hi, for tomorrow: ", el: "Γεια σας, για αύριο: " },
  { en: "Good morning! Please send ", el: "Καλημέρα! Στείλτε μου " },
  { en: "Hello, the usual plus ", el: "Καλησπέρα, τα συνηθισμένα και " },
];
const BYE: L[] = [
  { en: ". Thanks!", el: ". Ευχαριστώ!" },
  { en: ". Thank you", el: ". Ευχαριστώ πολύ" },
  { en: ", early if you can.", el: ", νωρίς αν γίνεται." },
  { en: ".", el: "." },
];

/** The five orders drawn in the design, written out by hand. */
const featured: Order[] = [
  {
    id: "ORD-2291",
    customer: CUSTOMERS[0],
    source: "viber",
    received: "08:42",
    delivery: "2026-12-23T07:00",
    greet: HELLO[0],
    bye: BYE[0],
    lines: [
      sure("a", 2, "FET-0042"),
      sure("b", 5, "TOM-0011"),
      unsure(sure("c", 3, "OIL-0105"), [
        ["OIL-0105", 6],
        ["OIL-0101", 0],
        ["OIL-0115", 0],
      ]),
    ],
    sent: false,
    edited: false,
    truckInMin: 40,
  },
  {
    id: "ORD-2288",
    customer: CUSTOMERS[1],
    source: "whatsapp",
    received: "08:15",
    delivery: "2026-12-23T07:30",
    greet: HELLO[1],
    bye: BYE[3],
    lines: [
      sure("a", 6, "MLK-0015"),
      sure("b", 2, "EGG-0012"),
      sure("c", 3, "LEM-0007"),
      sure("d", 1, "YOG-0020"),
      sure("e", 4, "HAL-0031"),
    ],
    sent: false,
    edited: false,
    truckInMin: 70,
  },
  {
    id: "ORD-2285",
    customer: CUSTOMERS[2],
    source: "voice",
    via: "viber",
    received: "07:58",
    delivery: "2026-12-23T08:00",
    greet: HELLO[2],
    bye: BYE[1],
    lines: [
      sure("a", 12, "PRK-0210"),
      sure("b", 8, "CHK-0201"),
      sure("c", 3, "PIT-0060"),
      sure("d", 2, "TZA-0025"),
    ],
    sent: false,
    edited: false,
    truckInMin: 100,
  },
  {
    id: "ORD-2281",
    customer: CUSTOMERS[3],
    source: "photo",
    via: "whatsapp",
    received: "07:40",
    delivery: "2026-12-23T09:00",
    greet: { en: "", el: "" },
    bye: { en: "", el: "" },
    lines: [
      sure("a", 4, "OLV-0052"),
      sure("b", 10, "CUC-0009"),
      sure("c", 6, "LEM-0007"),
      unsure(sure("d", 2, "FET-0042", "pcs"), [
        ["FET-0044", 4],
        ["FET-0042", 1],
        ["FET-0040", 0],
      ]),
      missing("e", 2, "cs", "2 cs paper napkins", "2 κιβ. χαρτοπετσέτες"),
      missing("f", 1, "pcs", "1 kataifi pastry", "1 φύλλο κανταΐφι"),
    ],
    sent: false,
    edited: false,
    truckInMin: 160,
  },
  {
    id: "ORD-2274",
    customer: CUSTOMERS[4],
    source: "email",
    received: "07:12",
    delivery: "2026-12-24T07:00",
    greet: HELLO[1],
    bye: BYE[1],
    lines: POOL.slice(0, 12).map((pr, j) => sure(String.fromCharCode(97 + j), 2 + ((j * 5) % 9), pr.id)),
    sent: true,
    edited: false,
  },
];

// The other nineteen follow a fixed pattern, so the list is the same on every load.
const SOURCES: Source[] = [
  "viber",
  "whatsapp",
  "viber",
  "email",
  "voice",
  "whatsapp",
  "viber",
  "photo",
  "whatsapp",
  "viber",
  "whatsapp",
  "viber",
  "email",
  "viber",
  "voice",
  "whatsapp",
  "viber",
  "email",
  "viber",
];
const DELIVERIES = [
  "23T09:30",
  "23T10:00",
  "23T10:00",
  "23T10:30",
  "23T11:00",
  "23T11:00",
  "23T11:30",
  "23T12:00",
  "23T12:30",
  "23T13:00",
  "23T13:30",
  "23T14:00",
  "24T06:30",
  "24T07:00",
  "24T07:30",
  "24T08:00",
  "24T08:00",
  "24T09:00",
  "24T10:00",
];
const SENT = new Set([7, 11, 16, 19, 23]);
/** Orders that need a person, and the line that makes them so. */
const TROUBLE: Record<number, () => Line> = {
  5: () =>
    unsure(sure("a", 4, "YOG-0020"), [
      ["YOG-0020", 9],
      ["YOG-0021", 2],
      ["YOG-0030", 0],
    ]),
  9: () =>
    unsure(sure("a", 20, "POT-0003"), [
      ["POT-0003", 11],
      ["POT-0005", 3],
      ["POT-0008", 0],
    ]),
  14: () => missing("a", 3, "pcs", "3 squeezy mustard", "3 μουστάρδα σε μπουκάλι"),
  20: () =>
    unsure(sure("a", 12, "MLK-0015"), [
      ["MLK-0015", 5],
      ["MLK-0016", 4],
      ["MLK-0018", 0],
    ]),
};

const generated: Order[] = SOURCES.map((source, n) => {
  const k = n + 5;
  const count = 2 + ((k * 7) % 5);
  const lines = Array.from({ length: count }, (_, j) =>
    sure(String.fromCharCode(97 + j), 1 + ((k + j * 3) % 9), POOL[(k * 3 + j * 5) % POOL.length].id),
  );
  if (TROUBLE[k]) lines[0] = TROUBLE[k]();
  const minute = 5 + ((k * 37) % 170);
  return {
    id: `ORD-${2230 + k}`,
    customer: CUSTOMERS[k],
    source,
    via: source === "voice" || source === "photo" ? (k % 2 ? "viber" : "whatsapp") : undefined,
    received: `${String(6 + Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`,
    delivery: `2026-12-${DELIVERIES[n]}`,
    greet: source === "photo" ? { en: "", el: "" } : HELLO[k % HELLO.length],
    bye: source === "photo" ? { en: "", el: "" } : BYE[k % BYE.length],
    lines,
    sent: SENT.has(k),
    edited: k === 11 || k === 19,
    truckInMin: SENT.has(k) ? undefined : 180 + n * 15,
  };
});

// One of the day's email orders came as an Excel file: more lines than a message holds, each one a row of the customer's sheet.
const row = (id: string, qty: number, productId: string): Line => ({ ...sure(id, qty, productId), said: product(productId)!.short });
const sheetOrder = generated.find((o) => o.id === "ORD-2247")!;
sheetOrder.attachment = { name: { en: "order-week-52.xlsx", el: "παραγγελία-εβδ-52.xlsx" }, kind: "sheet" };
sheetOrder.greet = {
  en: "Good morning, this week’s order is in the attached file.",
  el: "Καλημέρα, σας στέλνω συνημμένη την παραγγελία της εβδομάδας.",
};
sheetOrder.bye = { en: "", el: "" };
sheetOrder.lines = [
  row("a", 8, "FET-0042"),
  row("b", 40, "TOM-0011"),
  unsure(row("c", 6, "OIL-0105"), [
    ["OIL-0105", 6],
    ["OIL-0115", 1],
    ["OIL-0101", 0],
  ]),
  row("d", 10, "YOG-0020"),
  row("e", 15, "LEM-0007"),
  row("f", 60, "POT-0003"),
  row("g", 12, "CUC-0009"),
  row("h", 20, "ONI-0004"),
  row("i", 24, "HAL-0031"),
  row("j", 4, "OLV-0052"),
  missing("k", 4, "cs", "paper napkins", "χαρτοπετσέτες"),
  row("l", 6, "PIT-0060"),
  row("m", 10, "EGG-0012"),
  row("n", 3, "FLO-0070"),
];

/** The lines a file uploaded in "Add order" is read into. Every upload gets these: nothing reads the real file yet. */
export const UPLOAD_SAMPLE: Line[] = sheetOrder.lines;

const KOSTAS: L = { en: "Kostas", el: "Κώστας" };
const plus = (hhmm: string, min: number) => {
  const total = Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5)) + min;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};
/** Fills in what the ERP hands back for a sent order. The numbers are samples; the real ones come from SoftOne. */
const stamp = (o: Order, day: string, n: number): Order =>
  o.sent
    ? {
        ...o,
        sentAt: `${day}T${plus(o.received, 4 + (n % 7))}`,
        approvedBy: n % 3 === 0 ? KOSTAS : USER.name,
        erpNo: erpNumber(4700 + n),
      }
    : o;
export const erpNumber = (n: number) => `SO-${String(n).padStart(6, "0")}`;
/** The number the next order sent from the screen gets. */
export const NEXT_ERP_NO = 4900;

export const SAMPLE_ORDERS: Order[] = [...featured, ...generated].map((o, i) =>
  stamp(o, NOW.slice(0, 10), 100 + i),
);

/** Orders sent on earlier days: what the Sent screen keeps once the day's list has moved on. */
export const SENT_HISTORY: Order[] = ["21", "20", "19", "18", "17", "16", "15", "14"].flatMap((day, d) =>
  Array.from({ length: 6 }, (_, n) => {
    const k = d * 6 + n;
    const source = SOURCES[(k * 5 + 2) % SOURCES.length];
    const minute = 20 + ((k * 53) % 400);
    const order: Order = {
      id: `ORD-${2190 - k}`,
      // Earlier orders are spread over every customer but the last three, who have never ordered.
      customer: CUSTOMERS[(k * 7 + 3) % (CUSTOMERS.length - 3)],
      source,
      via: source === "voice" || source === "photo" ? (k % 2 ? "viber" : "whatsapp") : undefined,
      received: `${String(6 + Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`,
      delivery: `2026-12-${Number(day) + 1}T${String(7 + (k % 5)).padStart(2, "0")}:${k % 2 ? "30" : "00"}`,
      greet: source === "photo" ? { en: "", el: "" } : HELLO[k % HELLO.length],
      bye: source === "photo" ? { en: "", el: "" } : BYE[k % BYE.length],
      lines: Array.from({ length: 2 + ((k * 3) % 6) }, (_, j) =>
        sure(String.fromCharCode(97 + j), 1 + ((k + j * 4) % 9), POOL[(k * 2 + j * 7) % POOL.length].id),
      ),
      sent: true,
      edited: k % 4 === 1,
    };
    return stamp(order, `2026-12-${day}`, 60 - k);
  }),
);

/** Figures the screens show but that only history can give. Sample values, as drawn in the design. */
export const STATS = {
  // Every change is against the same day last week, because orders follow the weekday. A minus is a fall.
  ordersVsLastWeek: 8.2,
  reviewVsLastWeek: -2,
  sentVsLastWeek: 11.2,
  timePerOrder: "1:42",
  /** Seconds. */
  timeVsLastWeek: -18,
};

/** What a new person sends once to link their Viber or WhatsApp to their login. A sample value. */
export const LINK_CODE = "482 913";

/** The pattern of each app's link code, row by row ("1" is a dark square). Samples: they hold a placeholder
 * address that reaches no one. The real ones hold the app's own chat link with the person's code inside it. */
export const LINK_QR: Record<"viber" | "whatsapp", string[]> = {
  viber: [
    "111111100001101000100010001111111",
    "100000101110111001000000101000001",
    "101110101100010101110101001011101",
    "101110101011000000000111001011101",
    "101110100000110101100011101011101",
    "100000100001101011001110101000001",
    "111111101010101010101010101111111",
    "000000001000100000000010000000000",
    "100000101010011111000010111001110",
    "111010001111001100010001100011100",
    "110111101101000110100000000010110",
    "111110011110101010011001111111101",
    "111111111111111011101010001100001",
    "010100000111111011001011101100011",
    "010111101110001000110000011011110",
    "011010010010111100110010010101101",
    "010010111001000001110011110110001",
    "100110001111110111111101001001111",
    "011101100111011100010111100101101",
    "010000011101111001100011011011111",
    "110101111100111110010001010011011",
    "110111010111010011101001100010100",
    "100111101000110111000110011110010",
    "101100011111010000100000000001110",
    "111011101101001110011001111111011",
    "000000001100110110111000100010101",
    "111111100111100100100101101010100",
    "100000100110100010011001100011111",
    "101110100101011000100000111111010",
    "101110100110001010000011110111111",
    "101110100010111011010101010110111",
    "100000100111100110010010010111100",
    "111111101001100011001011100101010",
  ],
  whatsapp: [
    "111111100110011001100110001111111",
    "100000101001100000100010101000001",
    "101110101010001100110111001011101",
    "101110101111001010101111101011101",
    "101110100001111111100011001011101",
    "100000100010101101001110101000001",
    "111111101010101010101010101111111",
    "000000001110100110010010000000000",
    "100000101011111011000010111001110",
    "100110010100111101010101100011100",
    "101010111110111111000110000010110",
    "100001011001010011111011100111111",
    "011010100101010001000010101000001",
    "100100010000110001110011011100011",
    "000000111001000110101000011000110",
    "010101010110010010101011010011101",
    "101010100010011101100011110110001",
    "101011010100110110111001001001111",
    "010100110111100101110101111101101",
    "011010011111010000000001000011111",
    "010010101011100100111001100111011",
    "100001011110110001011001010110100",
    "101010111010100001001110011011110",
    "100100011100000110100001100001100",
    "111011111000100010001001111110001",
    "000000001101111111111100100010101",
    "111111100011000101000101101010100",
    "100000100110001011111011100011111",
    "101110100010000010001000111111010",
    "101110100101010000110011110111111",
    "101110100110001101011101010111111",
    "100000100001010000010010011111100",
    "111111101101000111001011111101010",
  ],
};

/** The private address a supplier forwards order emails to. A sample: .example addresses reach no one. */
export const INTAKE_EMAIL = "freshfoods@in.orderinbox.example";

/** Words a person has told the app to remember for a product: for one customer, or (customer null) for all. */
export type Alias = { words: string; productId: string; customer: Customer | null };
