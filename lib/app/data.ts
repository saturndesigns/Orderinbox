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

/**
 * The rest of the customer list, enough for the largest supplier the sample describes. Each is a kind of
 * business and a name, put together the way such places are named. None of
 * the names is used by the customers written out by hand, so those can still be told apart by one word.
 */
function moreCustomers(count: number): [string, string][] {
  const kinds: [string, string][] = [
    ["Taverna", "Ταβέρνα"],
    ["Café", "Καφέ"],
    ["Grill", "Ψησταριά"],
    ["Restaurant", "Εστιατόριο"],
    ["Hotel", "Ξενοδοχείο"],
    ["Meze", "Μεζεδοπωλείο"],
    ["Fish Tavern", "Ψαροταβέρνα"],
    ["Bakery", "Αρτοποιείο"],
    ["Souvlaki", "Σουβλάκι"],
    ["Bar", "Μπαρ"],
    ["Pizzeria", "Πιτσαρία"],
    ["Ouzeri", "Ουζερί"],
    ["Patisserie", "Ζαχαροπλαστείο"],
    ["Kafeneio", "Καφενείο"],
    ["Mini Market", "Μίνι Μάρκετ"],
    ["Bistro", "Μπιστρό"],
    ["Canteen", "Κυλικείο"],
  ];
  const names: [string, string][] = [
    ["Glaros", "Ο Γλάρος"],
    ["Limani", "Το Λιμάνι"],
    ["Varka", "Η Βάρκα"],
    ["Zefyros", "Ο Ζέφυρος"],
    ["Karavi", "Το Καράβι"],
    ["Gefyra", "Η Γέφυρα"],
    ["Kavos", "Ο Κάβος"],
    ["Pigadi", "Το Πηγάδι"],
    ["Klimataria", "Η Κληματαριά"],
    ["Molos", "Ο Μώλος"],
    ["Kastro", "Το Κάστρο"],
    ["Rematia", "Η Ρεματιά"],
    ["Pyrgos", "Ο Πύργος"],
    ["Perivoli", "Το Περιβόλι"],
    ["Agkyra", "Η Άγκυρα"],
    ["Kampos", "Ο Κάμπος"],
    ["Alati", "Το Αλάτι"],
    ["Kalyva", "Η Καλύβα"],
    ["Vrachos", "Ο Βράχος"],
    ["Koutouki", "Το Κουτούκι"],
    ["Ammoudia", "Η Αμμουδιά"],
    ["Lofos", "Ο Λόφος"],
    ["Spiti", "Το Σπίτι"],
    ["Liakada", "Η Λιακάδα"],
    ["Anemos", "Ο Άνεμος"],
    ["Chorio", "Το Χωριό"],
    ["Gonia", "Η Γωνιά"],
    ["Elaionas", "Ο Ελαιώνας"],
    ["Nisi", "Το Νησί"],
    ["Paragka", "Η Παράγκα"],
    ["Ampelonas", "Ο Αμπελώνας"],
    ["Feggari", "Το Φεγγάρι"],
    ["Rodia", "Η Ροδιά"],
    ["Psaras", "Ο Ψαράς"],
    ["Panorama", "Το Πανόραμα"],
    ["Sykia", "Η Συκιά"],
    ["Kapetanios", "Ο Καπετάνιος"],
    ["Balkoni", "Το Μπαλκόνι"],
    ["Mouria", "Η Μουριά"],
    ["Naftilos", "Ο Ναυτίλος"],
    ["Platani", "Το Πλατάνι"],
    ["Skala", "Η Σκάλα"],
    ["Kavouras", "Ο Κάβουρας"],
    ["Tzaki", "Το Τζάκι"],
    ["Vrysi", "Η Βρύση"],
    ["Tzitzikas", "Ο Τζίτζικας"],
    ["Monopati", "Το Μονοπάτι"],
    ["Agora", "Η Αγορά"],
    ["Baxes", "Ο Μπαξές"],
    ["Liotrivi", "Το Λιοτρίβι"],
    ["Geitonia", "Η Γειτονιά"],
    ["Vasilikos", "Ο Βασιλικός"],
    ["Deilino", "Το Δειλινό"],
    ["Paralia", "Η Παραλία"],
    ["Dyosmos", "Ο Δυόσμος"],
    ["Thymari", "Το Θυμάρι"],
    ["Anatoli", "Η Ανατολή"],
    ["Kelari", "Το Κελάρι"],
    ["Avra", "Η Αύρα"],
    ["Bostani", "Το Μποστάνι"],
    ["Karydia", "Η Καρυδιά"],
    ["Agnanti", "Το Αγνάντι"],
    ["Lemonia", "Η Λεμονιά"],
    ["Sokaki", "Το Σοκάκι"],
    ["Dafni", "Η Δάφνη"],
    ["Trata", "Η Τράτα"],
    // Places named after whoever runs them.
    ["Giorgos", "Ο Γιώργος"],
    ["Marika", "Η Μαρίκα"],
    ["Thanasis", "Ο Θανάσης"],
    ["Stelios", "Ο Στέλιος"],
    ["Roula", "Η Ρούλα"],
    ["Vaggelis", "Ο Βαγγέλης"],
    ["Takis", "Ο Τάκης"],
    ["Katerina", "Η Κατερίνα"],
    ["Spyros", "Ο Σπύρος"],
    ["Manolis", "Ο Μανώλης"],
    ["Voula", "Η Βούλα"],
    ["Lefteris", "Ο Λευτέρης"],
    ["Antonis", "Ο Αντώνης"],
    ["Sofia", "Η Σοφία"],
    ["Pantelis", "Ο Παντελής"],
    ["Babis", "Ο Μπάμπης"],
    ["Giannis", "Ο Γιάννης"],
    ["Dimitris", "Ο Δημήτρης"],
    ["Argyris", "Ο Αργύρης"],
    ["Stavros", "Ο Σταύρος"],
    ["Fotis", "Ο Φώτης"],
    ["Christos", "Ο Χρήστος"],
    ["Petros", "Ο Πέτρος"],
    ["Ilias", "Ο Ηλίας"],
    ["Michalis", "Ο Μιχάλης"],
    ["Tasos", "Ο Τάσος"],
    ["Aris", "Ο Άρης"],
  ];
  const made = new Map<string, [string, string]>();
  for (let i = 0; made.size < count; i++) {
    const [en, el] = names[i % names.length];
    const [kindEn, kindEl] = kinds[(i * 5 + Math.floor(i / names.length) * 3) % kinds.length];
    made.set(`${en} ${kindEn}`, [`${en} ${kindEn}`, `${kindEl} ${el}`]);
  }
  return [...made.values()];
}

/** Every customer the sample can draw on. A supplier of a given size has the first so many of them. */
const ALL_CUSTOMERS: Customer[] = (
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
    // After them comes the rest of the list, made up by moreCustomers.
    ["Kochyli Taverna", "Ταβέρνα Το Κοχύλι"],
    ["Roloi Bar", "Bar Το Ρολόι"],
    ["Liostasi Hotel", "Ξενοδοχείο Λιοστάσι"],
    ["Petra Bakery", "Φούρνος Η Πέτρα"],
    ["Akrogiali Fish Tavern", "Ψαροταβέρνα Το Ακρογιάλι"],
    ["Plateia Café", "Καφέ Η Πλατεία"],
    ["Ilios Catering", "Catering Ο Ήλιος"],
    ["Ammos Beach Bar", "Beach Bar Η Άμμος"],
  ] as [string, string][]
)
  .concat(moreCustomers(388))
  .map(([en, el], i) => ({
    code: i === 0 ? "C-00418" : `C-${String(300 + i * 7).padStart(5, "0")}`,
    name: { en, el },
  }));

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
  /** On an order with a file attached: set on a line that came from the words of the message. The rest came from the file. */
  from?: "message";
  /** On a line nothing matched: what the customer called the product, without the amount. "lamb kofta". */
  asked?: string;
  /** What the customer added about this line in their file: "ripe, for salad". Shown under the product. */
  note?: string;
  /**
   * The customer named the unit themselves ("10 crates of eggs"). Where the product is sold in another unit, a
   * person says how many: the app never turns crates into trays on its own. Gone once a person has settled the line.
   */
  unitSaid?: true;
  /** The line as it was read, amount and all, when that is more than the product's name: "2 crates cucumbers (about 20 kg)". */
  wrote?: string;
};

/** Why an order was discarded. "none" is discarding without saying why. */
export type DiscardReason = "not-order" | "duplicate" | "cancelled" | "none";

export type Order = {
  id: string;
  customer: Customer;
  source: Source;
  via?: Carrier;
  /** HH:MM on the day it came in. */
  received: string;
  /** How long a sample order waited, where its times have been moved and no longer say. */
  waitMin?: number;
  /** The day it came in, "2026-12-26". Always set on a real order; the sample's orders of today have none. */
  day?: string;
  /** Local date and time of delivery, "2026-12-23T07:00". */
  delivery: string;
  /**
   * Set when a person has discarded the order: it was not an order, came in twice, or the customer called it
   * off. It is kept, out of the queue and the counts, and can be put back.
   */
  discarded?: { why: DiscardReason; by: string; at: string };
  /** Set when a language model read the message's words. Absent when the app's own rules did. */
  readBy?: "model";
  /**
   * The team member who brought the order in, by name as it was then: whoever forwarded it from their email or
   * their linked phone, or typed it in. Absent when that is not known.
   */
  by?: string;
  /** A file that came with the order: its rows are read into lines. The message can ask for more lines of its own. */
  attachment?: {
    name: L;
    kind: "sheet" | "pdf" | "image" | "audio";
    /**
     * Set on a real file that gave no lines, with why: not a kind that is read (an old .xls, a document), too
     * big, could not be read, or no order lines in it.
     */
    unread?: "kind" | "size" | "broken" | "empty";
    /** What a voice note says, written down. */
    heard?: string;
    /** Where the file itself can be opened from, for a file that came with a real email. */
    href?: string;
    /** Set once the stored file was removed: 30 days after its order was discarded. */
    removed?: boolean;
  };
  /** Set on an order read from a real email: which email, and its words exactly as they were written. */
  emailId?: string;
  raw?: string;
  /** How the customer wrote the lines: one under the other. Left out when they run on as a sentence. */
  layout?: "list";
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
  /** Other addresses this person forwards orders from, each confirmed by them. Real accounts only. */
  addresses?: string[];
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
    customer: ALL_CUSTOMERS[0],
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
    customer: ALL_CUSTOMERS[1],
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
    customer: ALL_CUSTOMERS[2],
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
    customer: ALL_CUSTOMERS[3],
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
    customer: ALL_CUSTOMERS[4],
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
    customer: ALL_CUSTOMERS[k],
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
const row = (id: string, qty: number, productId: string): Line => ({
  ...sure(id, qty, productId),
  said: product(productId)!.short,
});
const sheetOrder = generated.find((o) => o.id === "ORD-2247")!;
sheetOrder.attachment = { name: { en: "order-week-52.xlsx", el: "παραγγελία-εβδ-52.xlsx" }, kind: "sheet" };
// The email asks for a few more things in its own words, so the order has lines from both.
sheetOrder.greet = {
  en: "Good morning, this week’s order is in the attached file. Please also add ",
  el: "Καλημέρα, σας στέλνω συνημμένη την παραγγελία της εβδομάδας. Προσθέστε, παρακαλώ, και ",
};
sheetOrder.bye = { en: ".", el: "." };
const SHEET_LINES: Line[] = [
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
const written = (line: Line): Line => ({ ...line, from: "message" });
sheetOrder.lines = [
  written(sure("p", 4, "SUN-0110")),
  written(sure("q", 2, "ORG-0090")),
  written(
    unsure(sure("r", 12, "MLK-0015"), [
      ["MLK-0015", 5],
      ["MLK-0016", 4],
      ["MLK-0018", 0],
    ]),
  ),
  ...SHEET_LINES,
];

// One Viber order is a long list, each thing on its own line: more than fits on the screen at once.
const listOrder = generated.find((o) => o.id === "ORD-2235")!;
listOrder.layout = "list";
listOrder.greet = { en: "Good morning, for tomorrow please:\n", el: "Καλημέρα, για αύριο παρακαλώ:\n" };
listOrder.bye = { en: "\nThank you, Yannis", el: "\nΕυχαριστώ, Γιάννης" };
listOrder.lines = [
  listOrder.lines[0],
  sure("b", 9, "TOM-0011"),
  sure("c", 3, "FET-0042"),
  unsure(sure("d", 20, "POT-0003"), [
    ["POT-0003", 11],
    ["POT-0005", 3],
    ["POT-0008", 0],
  ]),
  sure("e", 6, "CUC-0009"),
  sure("f", 5, "LEM-0007"),
  sure("g", 10, "ONI-0004"),
  unsure(sure("h", 2, "OIL-0105"), [
    ["OIL-0105", 6],
    ["OIL-0101", 0],
    ["OIL-0115", 0],
  ]),
  sure("i", 6, "HAL-0031"),
  sure("j", 3, "OLV-0052"),
  sure("k", 4, "PIT-0060"),
  sure("l", 5, "EGG-0012"),
  sure("m", 2, "TZA-0025"),
  sure("n", 1, "ORG-0090"),
];

/** A small repeatable source of numbers between 0 and 1, so the sample is the same on every load. */
const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const clock = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const minutesOf = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
/** The desk opens at half past six. What came in before then is waiting, and is sent first, one after another. */
const OPENS = 6 * 60 + 30;
const CLOSES = 20 * 60;

/** The lines a file uploaded in "Add order" is read into. Every upload gets these: nothing reads the real file yet. */
export const UPLOAD_SAMPLE: Line[] = SHEET_LINES;

const KOSTAS: L = { en: "Kostas", el: "Κώστας" };
/** Fills in what the ERP hands back for a sent order. The numbers are samples; the real ones come from SoftOne. */
const stamp = (o: Order, day: string, n: number): Order =>
  o.sent
    ? {
        ...o,
        // Nothing is sent before the desk opens.
        sentAt: o.sentAt ?? `${day}T${clock(Math.max(minutesOf(o.received), OPENS) + 4 + (n % 7))}`,
        approvedBy: n % 3 === 0 ? KOSTAS : USER.name,
        erpNo: erpNumber(4700 + n),
      }
    : o;
export const erpNumber = (n: number) => `SO-${String(n).padStart(6, "0")}`;
/** The number the next order sent from the screen gets. */
export const NEXT_ERP_NO = 4900;

/**
 * How big a supplier the sample describes. It is chosen in "Your settings", so the same prototype can be shown
 * to a family firm and to a regional distributor with figures each would recognise.
 */
export type Size = "small" | "medium" | "large";
export const SIZES: Size[] = ["small", "medium", "large"];
type Shape = {
  /** Orders on an ordinary weekday. */
  perDay: number;
  customers: number;
  /** Products in the supplier's own list. The screen shows the ones ordered most. */
  products: number;
  /** Which of the nineteen patterned orders of today this size has. All of them when left out. */
  keep?: number[];
  /** Orders that came in before the desk opened. */
  overnight: number;
  /** Further orders of this morning: sent already, ready to send, and waiting on a person. */
  more: { sent: number; ready: number; review: number };
  /** Which run of made-up earlier days is used: one where last week sits a little under today. */
  seed: number;
};
export const SHAPES: Record<Size, Shape> = {
  small: {
    perDay: 25,
    customers: 70,
    products: 1900,
    keep: [5, 7, 8, 11, 12, 17],
    overnight: 5,
    more: { sent: 0, ready: 0, review: 0 },
    seed: 23,
  },
  medium: {
    perDay: 60,
    customers: 180,
    products: 6480,
    overnight: 14,
    more: { sent: 0, ready: 0, review: 0 },
    seed: 16,
  },
  large: {
    perDay: 150,
    customers: 420,
    products: 14200,
    overnight: 34,
    more: { sent: 15, ready: 13, review: 5 },
    seed: 1,
  },
};

/**
 * Tavernas and bars order after they close. These came in between midnight and the desk opening, for delivery
 * this morning, and were the first sent.
 */
const overnight = (count: number): Order[] => {
  const late = Math.round(count * 0.64);
  return Array.from({ length: count }, (_, n) => {
    const roll = dice(700 + n);
    const minute =
      n < late
        ? 6 + Math.floor((n * 94) / late) + Math.floor(roll() * 6)
        : 320 + Math.floor(((n - late) * 64) / (count - late)) + Math.floor(roll() * 5);
    const source: Source = (["viber", "whatsapp", "viber", "voice", "viber", "whatsapp", "email"] as const)[
      n % 7
    ];
    const from = Math.floor(roll() * POOL.length);
    return {
      // Numbered just below the morning's orders, the last of them highest.
      id: `ORD-${2234 - (count - 1 - n)}`,
      customer: ALL_CUSTOMERS[32 + n],
      source,
      via: source === "voice" ? (n % 2 ? "viber" : "whatsapp") : undefined,
      received: clock(minute),
      delivery: `2026-12-22T${clock(8 * 60 + ((n * 15) % 240))}`,
      greet: HELLO[(n + 1) % HELLO.length],
      bye: BYE[n % BYE.length],
      lines: Array.from({ length: 3 + Math.floor(roll() * 5) }, (_, j) =>
        sure(String.fromCharCode(97 + j), 1 + Math.floor(roll() * 10), POOL[(from + j * 7) % POOL.length].id),
      ),
      sent: true,
      edited: n % 9 === 5,
      sentAt: `${NOW.slice(0, 10)}T${clock(OPENS + 2 + n * (count > 20 ? 2 : 3))}`,
    };
  });
};

/** Order numbers this morning's written-out orders leave free. */
const SPARE = [
  ...Array.from({ length: 20 }, (_, i) => 2254 + i),
  ...[2275, 2276, 2277, 2278, 2279, 2280, 2282, 2283, 2284, 2286, 2287, 2289, 2290],
];
/** A busier desk's further orders of the morning, after the customers the night's orders came from. */
const further = ({ sent, ready, review }: Shape["more"], firstCustomer: number): Order[] => {
  const trouble = Object.values(TROUBLE);
  return [
    ...Array.from({ length: sent }, (_, i) => ({
      kind: "sent" as const,
      minute: 395 + Math.floor((i * 105) / sent),
    })),
    ...Array.from({ length: ready }, (_, i) => ({
      kind: "ready" as const,
      minute: 455 + Math.floor((i * 79) / ready),
    })),
    ...Array.from({ length: review }, (_, i) => ({
      kind: "review" as const,
      minute: 438 + Math.floor((i * 92) / review),
    })),
  ]
    .sort((a, b) => a.minute - b.minute)
    .slice(0, SPARE.length)
    .map(({ kind, minute }, j) => {
      const roll = dice(900 + j);
      const source: Source = (
        ["viber", "whatsapp", "email", "viber", "photo", "whatsapp", "viber", "voice"] as const
      )[j % 8];
      const from = Math.floor(roll() * POOL.length);
      const lines = Array.from({ length: 2 + Math.floor(roll() * 6) }, (_, n) =>
        sure(String.fromCharCode(97 + n), 1 + Math.floor(roll() * 10), POOL[(from + n * 7) % POOL.length].id),
      );
      if (kind === "review") lines[0] = trouble[j % trouble.length]();
      return {
        id: `ORD-${SPARE[j]}`,
        customer: ALL_CUSTOMERS[firstCustomer + j],
        source,
        via: source === "voice" || source === "photo" ? (j % 2 ? "viber" : "whatsapp") : undefined,
        received: clock(minute),
        delivery: `2026-12-23T${clock(7 * 60 + ((j * 20) % 360))}`,
        greet: source === "photo" ? { en: "", el: "" } : HELLO[j % HELLO.length],
        bye: source === "photo" ? { en: "", el: "" } : BYE[j % BYE.length],
        lines,
        sent: kind === "sent",
        edited: kind === "sent" && j % 6 === 2,
        truckInMin: kind === "sent" ? undefined : 200 + j * 9,
      };
    });
};

/** How many orders each earlier day had for a supplier taking sixty on a weekday: more towards the weekend,
 * fewer on Saturday and none on Sunday, when what is written at night is entered on Monday. */
const EARLIER: [day: string, orders: number][] = [
  ["21", 63],
  ["20", 0],
  ["19", 41],
  ["18", 72],
  ["17", 64],
  ["16", 57],
  ["15", 59],
  ["14", 61],
];
/** When in the day an order arrives: late at night, around the desk opening, through the morning, or after. */
const arrives = (roll: number, part: number) =>
  Math.floor(
    roll < 0.13
      ? 5 + part * 95
      : roll < 0.35
        ? 330 + part * 90
        : roll < 0.82
          ? 420 + part * 240
          : 660 + part * 210,
  );
const CHANNELS: [Source, number][] = [
  ["viber", 0.46],
  ["whatsapp", 0.7],
  ["email", 0.82],
  ["voice", 0.92],
  ["photo", 0.97],
  ["typed", 1],
];
/** After the opening run the desk sends what is ready together, a few times a day. */
const ROUNDS = [
  9 * 60 + 5,
  10 * 60 + 20,
  11 * 60 + 30,
  12 * 60 + 45,
  14 * 60 + 5,
  15 * 60 + 20,
  16 * 60 + 30,
];

/** Orders sent on earlier days: what the Sent screen keeps once the day's list has moved on. */
const earlier = (shape: Shape, customers: Customer[]): Order[] => {
  const roll = dice(shape.seed);
  // How often a customer orders: the regulars most days, the next group a few times a week, most of the rest
  // about weekly, and the last few not at all in these days. Three of the hand-written ones have never ordered.
  const often = Math.max(24, Math.round(customers.length * 0.14));
  const habit: number[] = customers.map((_, i) =>
    i >= 24 && i < 29
      ? 3
      : i >= 29 && i < 32
        ? 0
        : i < often
          ? 8
          : i < customers.length * 0.45
            ? 3
            : i < customers.length * 0.92
              ? 1
              : 0,
  );
  const habits = habit.reduce((a, b) => a + b, 0);
  const regular = () => {
    let at = roll() * habits;
    return customers[habit.findIndex((w) => (at -= w) < 0)];
  };
  let k = 0;
  return EARLIER.flatMap(([day, sixty]) => {
    const count = Math.round((sixty * shape.perDay) / 60);
    const times = Array.from({ length: count }, () => arrives(roll(), roll())).sort((a, b) => a - b);
    let desk = OPENS;
    const queue = new Map<number, number>();
    const sentAt = times.map((min) => {
      // Before opening: sent in turn once the desk opens.
      if (min < OPENS)
        return (desk += shape.perDay > 100 ? 1 + Math.floor(roll() * 2) : 2 + Math.floor(roll() * 2));
      // Some cannot wait and go within minutes. The rest go with the next round, or the one after if a line needed a person.
      if (roll() < 0.25) return min + 4 + Math.floor(roll() * 7);
      const next = ROUNDS.findIndex((r) => r > min);
      if (next < 0) return min + 10 + Math.floor(roll() * 20);
      const round = ROUNDS[Math.min(next + (roll() < 0.2 ? 1 : 0), ROUNDS.length - 1)];
      queue.set(round, (queue.get(round) ?? -1) + 1);
      return round + Math.floor(queue.get(round)! / (shape.perDay > 100 ? 2 : 1));
    });
    const seen = new Set<string>();
    // Newest first, so order numbers fall as the list goes back in time.
    return times
      .map((min, n) => ({ min, sent: sentAt[n] }))
      .reverse()
      .map(({ min, sent }) => {
        const at = roll();
        const source = CHANNELS.find(([, upTo]) => at < upTo)![0];
        const from = Math.floor(roll() * POOL.length);
        // A customer orders once a day at most.
        let customer = regular();
        for (let tries = 0; seen.has(customer.code) && tries < 8; tries++) customer = regular();
        seen.add(customer.code);
        const order: Order = {
          id: `ORD-${2190 - k}`,
          customer,
          source,
          via: source === "voice" || source === "photo" ? (k % 2 ? "viber" : "whatsapp") : undefined,
          received: clock(min),
          delivery: `2026-12-${Number(day) + 1}T${String(7 + (k % 5)).padStart(2, "0")}:${k % 2 ? "30" : "00"}`,
          greet: source === "photo" ? { en: "", el: "" } : HELLO[k % HELLO.length],
          bye: source === "photo" ? { en: "", el: "" } : BYE[k % BYE.length],
          lines: Array.from({ length: 2 + Math.floor(roll() * 7) }, (_, j) =>
            sure(
              String.fromCharCode(97 + j),
              1 + Math.floor(roll() * 10),
              POOL[(from + j * 7) % POOL.length].id,
            ),
          ),
          sent: true,
          edited: roll() < 0.18,
          sentAt: `2026-12-${day}T${clock(Math.min(sent, 23 * 60 + 50))}`,
          approvedBy: k % 3 === 0 ? KOSTAS : USER.name,
          erpNo: erpNumber(4790 - k),
        };
        k++;
        return order;
      });
  });
};

/** How long an order waited: from its message arriving, or from the desk opening if it came before, to the ERP. */
export function waited(o: Order) {
  if (o.waitMin !== undefined) return o.waitMin;
  const sentDay = o.sentAt!.slice(0, 10);
  const days = o.day ? Math.round((Date.parse(sentDay) - Date.parse(o.day)) / 86_400_000) : 0;
  const sent = minutesOf(o.sentAt!.slice(11)) + days * 1440;
  const came = minutesOf(o.received);
  // An order that comes in the evening waits for the next morning's opening, like one from the night.
  const start = came >= CLOSES ? 1440 + OPENS : Math.max(came, OPENS);
  // Sent while the desk was shut: someone was there after all, so it is the plain time in between.
  return sent >= start ? sent - start : Math.max(0, sent - came);
}
/** The average wait of the orders given, in minutes. */
export const averageWait = (sent: Order[]) =>
  sent.length ? Math.round(sent.reduce((n, o) => n + waited(o), 0) / sent.length) : 0;

/** Everything the screens show for a supplier of one size. */
export type Sample = {
  size: Size;
  customers: Customer[];
  /** Today's orders. */
  orders: Order[];
  /** Orders sent on earlier days. */
  history: Order[];
  /** The same day last week up to this time of day, which today's figures are set against: orders in, orders
   * sent to the ERP, and their average wait in minutes. */
  lastWeekByNow: { orders: number; sent: number; wait: number };
  /** How many products the supplier's own list holds. */
  products: number;
  perDay: number;
};
const made = new Map<Size, Sample>();
/** The sample for a size. Built once, and the same every time. */
export function sample(size: Size): Sample {
  const ready = made.get(size);
  if (ready) return ready;
  const shape = SHAPES[size];
  const customers = ALL_CUSTOMERS.slice(0, shape.customers);
  const orders = [
    ...featured,
    ...generated.filter((_, n) => !shape.keep || shape.keep.includes(n + 5)),
    ...overnight(shape.overnight),
    ...further(shape.more, 32 + shape.overnight),
  ].map((o, i) => stamp(o, NOW.slice(0, 10), 100 + i));
  const history = earlier(shape, customers);
  const day = new Date(`${NOW.slice(0, 10)}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 7);
  const then = history.filter((o) => o.sentAt!.startsWith(day.toISOString().slice(0, 10)));
  const gone = then.filter((o) => o.sentAt!.slice(11) <= NOW.slice(11));
  const built: Sample = {
    size,
    customers,
    orders,
    history,
    lastWeekByNow: {
      orders: then.filter((o) => o.received <= NOW.slice(11)).length,
      sent: gone.length,
      wait: averageWait(gone),
    },
    products: shape.products,
    perDay: shape.perDay,
  };
  made.set(size, built);
  return built;
}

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

/** The private address a supplier forwards order emails to. It is real: mail sent to it is received and read. */
export const INTAKE_EMAIL = "freshfoods@in.useorderinbox.com";

/** Words a person has told the app to remember for a product: for one customer, or (customer null) for all. */
export type Alias = { words: string; productId: string; customer: Customer | null };
