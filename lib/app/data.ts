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
  ] as const
).map(([en, el], i) => ({ code: i === 0 ? "C-00418" : `C-00${300 + i * 7}`, name: { en, el } }));

/** How the order reached us. Voice notes and photos arrive inside Viber or WhatsApp; `via` says which. */
export type Source = "viber" | "whatsapp" | "email" | "voice" | "photo" | "phone";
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
/** The supplier whose workspace this is. A sample name. */
export const SUPPLIER = "Fresh Foods";
export const USER = { name: { en: "Eleni", el: "Ελένη" }, initial: { en: "E", el: "Ε" } };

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
    source: "phone",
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
  "phone",
  "viber",
  "whatsapp",
  "viber",
  "email",
  "viber",
  "voice",
  "whatsapp",
  "viber",
  "phone",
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
      customer: CUSTOMERS[(k * 7 + 3) % CUSTOMERS.length],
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
  ordersVsLastWeek: 8.2,
  reviewVsYesterday: -2,
  sentVsLastWeek: 11.2,
  timePerOrder: "1:42",
  timeSaved: "0:18",
  /** Orders per half hour from 06:00, as a share of the busiest half hour. */
  received: [30, 44, 62, 80, 96, 100, 92, 78, 66, 52, 40, 34, 24, 18, 14, 12],
  sent: [18, 26, 40, 58, 72, 100, 84, 66, 48, 38, 30, 22, 16, 12, 10, 8],
  hours: ["06", "07", "08", "09", "10", "11", "12", "13"],
};

/** What a new person sends once to link their Viber or WhatsApp to their login. A sample value. */
export const LINK_CODE = "482 913";

/** The private address a supplier forwards order emails to. A sample: .example addresses reach no one. */
export const INTAKE_EMAIL = "freshfoods@in.orderinbox.example";

/** Words a person has told the app to remember for a product: for one customer, or (customer null) for all. */
export type Alias = { words: string; productId: string; customer: Customer | null };
