// Orders forwarded to Order Inbox's own WhatsApp number. Meta tells the app a message has arrived; the app
// checks Meta signed it, works out which company the sender's phone forwards to, fetches any photo, PDF or voice
// note, and posts the message on to that company's own order address. From there it is an order email like any
// other: read, held or allowed by exactly the rules that already decide that.
//
// A phone is linked once, with a code shown to a signed-in person, which they send from that phone. Nothing a
// message says is believed beyond that code and its own text; which company it is for is the database's answer.
import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import { MAX_IMAGE, MAX_PDF, MAX_SOUND } from "@/lib/inbound/media";
import { identity } from "@/lib/inbound/sweep";
import { supabaseConfig } from "@/lib/supabase/config";

/** Order Inbox's WhatsApp number, digits only, as a wa.me link wants it. */
export const WA_NUMBER = "306984562866";
/** The same, as a person reads it. */
export const WA_NUMBER_SHOWN = "+30 698 456 2866";
/** A linked phone, written as the sender of what it forwards. */
export const WA_SENDER = /^wa-([0-9]{7,15})@in\.useorderinbox\.com$/;
export const waSender = (phone: string) => `wa-${phone}@in.useorderinbox.com`;
/** A link code: "OI" and eight letters or digits, none that are easy to misread. */
const CODE = /(?<![A-Z0-9])OI[A-HJ-NP-Z2-9]{8}(?![A-Z0-9])/;
export const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const GRAPH = () => process.env.WHATSAPP_GRAPH_URL || "https://graph.facebook.com/v25.0";
/** The biggest message body read, and the most files posted on from one message. */
const MAX_BODY = 300_000;
const MAX_POSTED = 12 * 1024 * 1024;

/** What is needed to receive at all. Null: WhatsApp is not set up here. */
export function waConfig() {
  const secret = process.env.WHATSAPP_APP_SECRET;
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  const verify = process.env.WHATSAPP_VERIFY_TOKEN;
  return secret && token && phoneId && verify ? { secret, token, phoneId, verify } : null;
}

/** Whether Meta signed these exact bytes with the app's own secret. */
export function signed(raw: string, header: string | null, secret: string) {
  const given = /^sha256=([0-9a-f]{64})$/.exec(header ?? "")?.[1];
  if (!given) return false;
  const made = createHmac("sha256", secret).update(raw, "utf8").digest();
  const sent = Buffer.from(given, "hex");
  return sent.length === made.length && timingSafeEqual(sent, made);
}

/** One message as it is taken from what Meta sent: who from, its words, and the files it names. */
export type WaMessage = {
  id: string;
  from: string;
  at: string;
  text: string;
  files: { id: string; name: string; type: string; kind: "image" | "pdf" | "audio" | "sheet" }[];
  /** A kind of message that cannot be an order: a video, a sticker, a place on a map. */
  other?: string;
  /** The order the person tapped "add to" under a reply: its name. */
  add?: string;
};

const str = (v: unknown, most = 4000) => (typeof v === "string" ? v.slice(0, most) : "");
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const list = (v: unknown) => (Array.isArray(v) ? (v as unknown[]) : []);

/** The messages in a notification that were sent to this number. Anything else in it is left alone. */
export function messagesIn(body: unknown, phoneId: string): WaMessage[] {
  const out: WaMessage[] = [];
  for (const entry of list(obj(body).entry)) {
    for (const change of list(obj(entry).changes)) {
      const value = obj(obj(change).value);
      if (obj(change).field !== "messages" || obj(value.metadata).phone_number_id !== phoneId) continue;
      for (const m of list(value.messages).slice(0, 20)) {
        const msg = obj(m);
        const id = str(msg.id, 200);
        const from = str(msg.from, 20);
        if (!/^[\w=.:+/-]{6,200}$/.test(id) || !/^[0-9]{7,15}$/.test(from)) continue;
        const seconds = Number(msg.timestamp);
        const at = new Date(
          Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : Date.now(),
        ).toISOString();
        const type = str(msg.type, 20);
        const media = obj(msg[type]);
        const mediaId = str(media.id, 100);
        const mime = str(media.mime_type, 100).toLowerCase().split(";")[0].trim();
        const one: WaMessage = { id, from, at, text: "", files: [] };
        const tapped = str(obj(obj(msg.interactive).button_reply).id, 40);
        if (type === "text") one.text = str(obj(msg.text).body);
        else if (type === "interactive" && /^add:[a-z0-9]{6,16}$/.test(tapped)) one.add = tapped.slice(4);
        else if (type === "image" && /^[\w-]{1,100}$/.test(mediaId)) {
          one.text = str(media.caption);
          one.files.push({ id: mediaId, name: "photo.jpg", type: mime || "image/jpeg", kind: "image" });
        } else if (type === "audio" && /^[\w-]{1,100}$/.test(mediaId)) {
          const ext = /mpeg/.test(mime)
            ? "mp3"
            : /mp4|aac/.test(mime)
              ? "m4a"
              : /amr/.test(mime)
                ? "amr"
                : "ogg";
          one.files.push({
            id: mediaId,
            name: `voice-note.${ext}`,
            type: mime || "audio/ogg",
            kind: "audio",
          });
        } else if (type === "document" && /^[\w-]{1,100}$/.test(mediaId)) {
          one.text = str(media.caption);
          const name =
            str(media.filename, 120)
              .replace(/[\r\n"\\/<>]/g, " ")
              .trim() || "document";
          const kind =
            /pdf/.test(mime) || /\.pdf$/i.test(name)
              ? "pdf"
              : /sheet|excel|csv/.test(mime) || /\.(xlsx?|csv)$/i.test(name)
                ? "sheet"
                : /^image\//.test(mime)
                  ? "image"
                  : null;
          if (kind) one.files.push({ id: mediaId, name, type: mime || "application/octet-stream", kind });
          else one.other = "document";
        } else one.other = type || "unknown";
        out.push(one);
      }
    }
  }
  return out;
}

type Company = { slug: string; name: string };

/** Asks the database's side. Null when it could not be asked: worth another try. */
async function ask(body: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const config = supabaseConfig();
  const token = await identity(null);
  if (!config || !token) return null;
  try {
    const res = await fetch(`${config.url}/functions/v1/whatsapp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: config.key, "x-vercel-oidc": token },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    const got = obj(await res.json());
    return got.ok ? got : null;
  } catch {
    return null;
  }
}

/** The company a phone forwards to, as the database says: null inside when it is not linked. */
async function companyOf(body: Record<string, unknown>): Promise<{ company: Company | null } | null> {
  const got = await ask(body);
  if (!got) return null;
  const c = obj(got.company);
  const slug = str(c.slug, 63);
  return { company: /^[a-z0-9][a-z0-9-]{0,62}$/.test(slug) ? { slug, name: str(c.name, 80) } : null };
}

/** A file's bytes, fetched from Meta with the app's own key. Only ever from Meta's own addresses. */
async function bytesOf(
  id: string,
  most: number,
  token: string,
): Promise<{ bytes: Buffer } | { problem: "size" | "broken"; again?: boolean }> {
  try {
    const where = await fetch(`${GRAPH()}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!where.ok) return { problem: "broken", again: where.status >= 500 || where.status === 429 };
    const info = obj(await where.json());
    if (Number(info.file_size ?? 0) > most) return { problem: "size" };
    const url = new URL(str(info.url, 2000));
    const metas = /(^|\.)(fbsbx\.com|facebook\.com|fbcdn\.net|whatsapp\.net)$/.test(url.hostname);
    // Only a local stand-in for Meta, used when trying things out, may be anywhere else.
    if (!(url.protocol === "https:" && metas) && !process.env.WHATSAPP_GRAPH_URL)
      return { problem: "broken" };
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return { problem: "broken", again: true };
    if (Number(res.headers.get("content-length") ?? 0) > most) return { problem: "size" };
    const bytes = Buffer.from(await res.arrayBuffer());
    return bytes.length > most ? { problem: "size" } : { bytes };
  } catch {
    return { problem: "broken", again: true };
  }
}

/**
 * A short reply in the chat. Whether it went is not waited on: the order does not depend on it. With `add`, the
 * reply carries one button, which sends back the name of the order to add to.
 */
async function say(to: string, text: string, config: NonNullable<ReturnType<typeof waConfig>>, add?: string) {
  const body = text.slice(0, 900);
  try {
    await fetch(`${GRAPH()}/${config.phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(
        add
          ? {
              messaging_product: "whatsapp",
              to,
              type: "interactive",
              interactive: {
                type: "button",
                body: { text: body },
                action: {
                  buttons: [{ type: "reply", reply: { id: `add:${add}`, title: "Προσθήκη / Add more" } }],
                },
              },
            }
          : { messaging_product: "whatsapp", to, type: "text", text: { body } },
      ),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // Not said, then.
  }
}

const SAID = {
  linked: (name: string) =>
    `Συνδέθηκε με ${name || "το Order Inbox"}. Προώθησέ μου μια παραγγελία όποτε θέλεις.\n\nLinked to ${name || "Order Inbox"}. Forward me an order whenever you like.`,
  badCode:
    "Αυτός ο κωδικός δεν ισχύει πια. Άνοιξε το Order Inbox και ζήτησε καινούργιο.\n\nThat code no longer works. Open Order Inbox and ask for a new one.",
  stranger:
    "Αυτό το τηλέφωνο δεν έχει συνδεθεί ακόμη με λογαριασμό Order Inbox. Άνοιξε το Order Inbox, πήγαινε στο «Viber και WhatsApp» και σύνδεσέ το.\n\nThis phone isn’t linked to an Order Inbox account yet. Open Order Inbox, go to “Viber and WhatsApp” and link it.",
  got: (orders: number) =>
    orders === 1
      ? "Το πήρα. Η παραγγελία είναι στο Order Inbox για έλεγχο.\n\nGot it. The order is in Order Inbox for review."
      : `Τα πήρα. ${orders} παραγγελίες είναι στο Order Inbox για έλεγχο.\n\nGot them. ${orders} orders are in Order Inbox for review.`,
  addGo:
    "Στείλε ό,τι θέλεις να προσθέσεις μέσα στα επόμενα 10 λεπτά.\n\nSend what you want to add in the next 10 minutes.",
  addLate:
    "Πέρασε η ώρα για προσθήκη σε εκείνη την παραγγελία. Στείλ’ το ως νέα παραγγελία.\n\nIt’s too late to add to that order. Send it as a new order.",
  added:
    "Προστέθηκε. Η παραγγελία με όλα μαζί είναι στο Order Inbox για έλεγχο.\n\nAdded. One order with everything is in Order Inbox for review.",
  addedNew:
    "Κάποιος δουλεύει ήδη εκείνη την παραγγελία, οπότε αυτό μπήκε ως νέα.\n\nSomeone is already working on that order, so this came in as a new one.",
  other:
    "Αυτό δεν μπορώ να το διαβάσω. Στείλε κείμενο, φωτογραφία, PDF ή φωνητικό μήνυμα.\n\nI can’t read that. Send text, a photo, a PDF or a voice note.",
};

/** What became of one message. `again`: something could not be reached, and the message is still waiting. */
export type Took = "order" | "waiting" | "linked" | "refused" | "stranger" | "other" | "again";

type Config = NonNullable<ReturnType<typeof waConfig>>;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** How long a phone has to send nothing more before what it sent becomes an order. */
const QUIET = () => {
  const s = Number(process.env.WHATSAPP_QUIET_SECONDS);
  return Number.isFinite(s) && s >= 0 && s <= 60 ? s : 8;
};
/** Messages further apart than this are different orders, however they came to be waiting together. */
const SAME_ORDER = 60_000;

/** A message as it was kept while it waited: only what `messagesIn` itself made is taken back. */
function kept(v: unknown): WaMessage | null {
  const m = obj(v);
  const id = str(m.id, 200);
  const from = str(m.from, 20);
  if (!id || !/^[0-9]{7,15}$/.test(from)) return null;
  const files = list(m.files).flatMap((f) => {
    const file = obj(f);
    const fid = str(file.id, 100);
    const kind = str(file.kind, 10);
    return /^[\w-]{1,100}$/.test(fid) && /^(image|pdf|audio|sheet)$/.test(kind)
      ? [{ id: fid, name: str(file.name, 120) || "file", type: str(file.type, 100), kind: kind as "image" }]
      : [];
  });
  return { id, from, at: str(m.at, 40), text: str(m.text), files };
}

/** Several messages from one phone, posted on to its company as one order. */
async function post(
  group: WaMessage[],
  company: Company,
  config: Config,
  ref: string,
  key_: string,
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const attachments: { filename: string; content: Buffer; contentType: string }[] = [];
  const notes: string[] = [];
  const named = new Map<string, number>();
  let posted = 0;
  for (const f of group.flatMap((m) => m.files)) {
    const most =
      f.kind === "audio"
        ? MAX_SOUND
        : f.kind === "pdf"
          ? MAX_PDF
          : f.kind === "sheet"
            ? 4_000_000
            : MAX_IMAGE;
    // Three photos sent together are all called the same: each gets a number so none hides another.
    const n = (named.get(f.name) ?? 0) + 1;
    named.set(f.name, n);
    const name = n === 1 ? f.name : f.name.replace(/(\.[a-z0-9]{1,5})?$/i, `-${n}$1`);
    const got = await bytesOf(f.id, most, config.token);
    if ("problem" in got) {
      if (got.again) return false;
      notes.push(`[${name}: ${got.problem === "size" ? "too big to read" : "could not be opened"}]`);
      continue;
    }
    if (posted + got.bytes.length > MAX_POSTED) {
      notes.push(`[${name}: too big to read]`);
      continue;
    }
    posted += got.bytes.length;
    attachments.push({ filename: name, content: got.bytes, contentType: f.type });
  }
  const text = [...group.map((m) => m.text), ...notes].filter(Boolean).join("\n\n");
  try {
    const sent = await new Resend(key).emails.send(
      {
        from: `WhatsApp <${waSender(group[0].from)}>`,
        to: [`${company.slug}@in.useorderinbox.com`],
        // The order's name, so it can be found again if the person adds to it.
        subject: `WhatsApp #${ref}`,
        // An email needs some words; a photo or voice note on its own has none of its own.
        text: text || " ",
        ...(attachments.length ? { attachments } : {}),
      },
      // Tried again after a failure, the same messages are posted once.
      { idempotencyKey: `wa/${key_.replace(/[^\w-]/g, "_").slice(-200)}` },
    );
    return !sent.error;
  } catch {
    return false;
  }
}

/** A short name for an order made from these messages: the same every time for the same messages. */
const nameOf = (first: string) => createHash("sha256").update(first).digest("hex").slice(0, 10);

/**
 * The email an order was posted as, found again in the mailbox by the phone it came from and the name it was
 * posted under. Null when it is not there (yet).
 */
async function emailOf(phone: string, company: Company, ref: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  try {
    const all = await new Resend(key).emails.receiving.list({ limit: 50 });
    if (all.error || !all.data) return null;
    const to = `${company.slug}@in.useorderinbox.com`;
    const found = all.data.data.find(
      (e) =>
        e.subject === `WhatsApp #${ref}` &&
        e.from.toLowerCase().includes(waSender(phone)) &&
        [...(e.to ?? []), ...(e.received_for ?? [])].some((a) => a.toLowerCase().includes(to)),
    );
    return found && /^[\w-]{1,80}$/.test(found.id) ? found.id : null;
  } catch {
    return null;
  }
}

/**
 * Makes orders of what a phone has waiting, once it has gone quiet. Of several callers woken by the same burst
 * of messages, the database hands the messages to one; the others find nothing and are done.
 */
async function settle(phone: string, company: Company, config: Config): Promise<Took> {
  const got = await ask({ do: "take", phone, quiet: Math.max(0, QUIET() - 1) });
  if (!got) return "again";
  const rows = list(got.rows).flatMap((r) => {
    const msg = kept(obj(r).msg);
    const at = Date.parse(str(obj(r).at, 40));
    const ref = str(obj(r).ref, 16);
    return msg && msg.from === phone && Number.isFinite(at) ? [{ msg, at, ref }] : [];
  });
  // What the person asked to add to: the messages of an order already made, with the name it was posted under.
  const before = rows.filter((r) => r.ref);
  const fresh = rows.filter((r) => !r.ref);
  if (fresh.length === 0) return "waiting";
  // What arrived together is one order. Anything left from long before is its own.
  const groups: WaMessage[][] = [];
  fresh.forEach((r, i) => {
    if (i > 0 && r.at - fresh[i - 1].at <= SAME_ORDER) groups[groups.length - 1].push(r.msg);
    else groups.push([r.msg]);
  });

  // Adding to an order: it is set aside only if nobody has edited, approved or discarded it, and then one order
  // is made of everything. Otherwise what was added becomes an order of its own.
  let joined: "added" | "new" | null = null;
  let carried = 0;
  if (before.length > 0) {
    const old = before[0].ref;
    const email = await emailOf(phone, company, old);
    const became = email ? str((await ask({ do: "retire", slug: company.slug, email }))?.became, 8) : "";
    if (became === "gone") {
      const earlier = before.filter((r) => r.ref === old).map((r) => r.msg);
      carried = earlier.length;
      groups[groups.length - 1] = [...earlier, ...groups[groups.length - 1]];
      joined = "added";
    } else joined = "new";
  }

  let all = true;
  let last = "";
  for (const [i, group] of groups.entries()) {
    const withOld = joined === "added" && i === groups.length - 1;
    // The name and the key come from the first message that is new, so adding to an order posts a new email.
    const first = withOld ? `${group[carried].id}+` : group[0].id;
    const ref = nameOf(first);
    if (!(await post(group, company, config, ref, first))) {
      // Left waiting: taken again the next time this phone sends something.
      all = false;
      continue;
    }
    // Kept for an hour under the order's name, so more can be added to it.
    await ask({ do: "done", ids: group.map((m) => m.id), ref });
    last = ref;
  }
  // An order that could not be added to is not offered again.
  if (joined === "new") await ask({ do: "drop", ids: before.map((r) => r.msg.id) });
  if (all)
    await say(
      phone,
      joined === "added" ? SAID.added : joined === "new" ? SAID.addedNew : SAID.got(groups.length),
      config,
      last,
    );
  return all ? "order" : "again";
}

/** Takes in a notification Meta signed: links phones, answers strangers, and makes orders of the rest. */
export async function takeIn(raw: string, config: Config): Promise<Took[]> {
  if (raw.length > MAX_BODY) return [];
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return [];
  }
  const took: Took[] = [];
  const waiting = new Map<string, Company>();
  for (const m of messagesIn(body, config.phoneId)) {
    // A code on its own, or in the message the link wrote for the person: this phone is being linked.
    const code = m.files.length === 0 ? CODE.exec(m.text.toUpperCase())?.[0] : undefined;
    if (code) {
      const linked = await companyOf({ do: "link", phone: m.from, code });
      if (linked) await say(m.from, linked.company ? SAID.linked(linked.company.name) : SAID.badCode, config);
      took.push(!linked ? "again" : linked.company ? "linked" : "refused");
      continue;
    }
    const who = waiting.has(m.from)
      ? { company: waiting.get(m.from)! }
      : await companyOf({ do: "who", phone: m.from });
    if (!who) took.push("again");
    else if (!who.company) {
      await say(m.from, SAID.stranger, config);
      took.push("stranger");
    } else if (m.add) {
      // "Add to this order" was tapped: what this phone sends next goes with that order, if it is still recent.
      const open = await ask({ do: "add", phone: m.from, ref: m.add });
      if (open) await say(m.from, open.open === true ? SAID.addGo : SAID.addLate, config);
      took.push(open ? "other" : "again");
    } else if (m.other && !m.text) {
      await say(m.from, SAID.other, config);
      took.push("other");
    } else if (
      await ask({ do: "park", phone: m.from, id: m.id, msg: { ...m, other: undefined, add: undefined } })
    ) {
      waiting.set(m.from, who.company);
    } else took.push("again");
  }
  if (waiting.size === 0) return took;
  // A text and a photo forwarded together arrive a second or two apart, each in a notification of its own.
  await wait(QUIET() * 1000);
  for (const [phone, company] of waiting) took.push(await settle(phone, company, config));
  return took;
}
