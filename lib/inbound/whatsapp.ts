// Orders forwarded to Order Inbox's own WhatsApp number. Meta tells the app a message has arrived; the app
// checks Meta signed it, works out which company the sender's phone forwards to, fetches any photo, PDF or voice
// note, and posts the message on to that company's own order address. From there it is an order email like any
// other: read, held or allowed by exactly the rules that already decide that.
//
// What a phone sends is a draft first. Each message is read for what it means (an order, more for the draft,
// "create it", "cancel it") and the order is made when the person says so, or after the draft has been left
// alone for half an hour.
//
// A phone is linked once, with a code shown to a signed-in person, which they send from that phone. Nothing a
// message says is believed beyond that code and its own text; which company it is for is the database's answer.
import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import { MAX_IMAGE, MAX_PDF, MAX_SOUND } from "@/lib/inbound/media";
import { identity } from "@/lib/inbound/sweep";
import { readIntent, type Intent } from "@/lib/inbound/wa-intent";
import { supabaseConfig } from "@/lib/supabase/config";

export { WA_NUMBER, WA_NUMBER_SHOWN } from "@/lib/inbound/wa-contact";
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
  /** The button the person tapped under a reply. */
  tap?: "create" | "cancel";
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
        const tap = str(obj(obj(msg.interactive).button_reply).id, 40);
        if (type === "text") one.text = str(obj(msg.text).body);
        else if (type === "interactive" && (tap === "create" || tap === "cancel")) one.tap = tap;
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

type Config = NonNullable<ReturnType<typeof waConfig>>;
type Lang = "el" | "en";

/** Posts to the number's own messages address. Never waited on for more than a few seconds. */
async function send(body: Record<string, unknown>, config: Config) {
  try {
    await fetch(`${GRAPH()}/${config.phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", ...body }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // Not said, then.
  }
}

/**
 * A short reply in the chat. Whether it went is not waited on: the order does not depend on it. With `buttons`,
 * the reply carries "create" and "cancel", which come back as taps.
 */
async function say(to: string, text: string, config: Config, buttons?: Lang) {
  const body = text.slice(0, 900);
  await send(
    buttons
      ? {
          to,
          type: "interactive",
          interactive: {
            type: "button",
            body: { text: body },
            action: {
              buttons: [
                {
                  type: "reply",
                  reply: { id: "create", title: buttons === "el" ? "Δημιουργία" : "Create order" },
                },
                { type: "reply", reply: { id: "cancel", title: buttons === "el" ? "Ακύρωση" : "Cancel" } },
              ],
            },
          },
        }
      : { to, type: "text", text: { body } },
    config,
  );
}

/** Shows the person their message was read and that an answer is being written. */
const typing = (id: string, config: Config) =>
  send({ status: "read", message_id: id, typing_indicator: { type: "text" } }, config);

/** Said while linking, when nobody has written anything to tell the language from: both languages. */
const SAID = {
  linked: (name: string) =>
    `Συνδέθηκε με ${name || "το Order Inbox"}. Προώθησέ μου μια παραγγελία όποτε θέλεις.\n\nLinked to ${name || "Order Inbox"}. Forward me an order whenever you like.`,
  badCode:
    "Αυτός ο κωδικός δεν ισχύει πια. Άνοιξε το Order Inbox και ζήτησε καινούργιο.\n\nThat code no longer works. Open Order Inbox and ask for a new one.",
  stranger:
    "Αυτό το τηλέφωνο δεν έχει συνδεθεί ακόμη με λογαριασμό Order Inbox. Άνοιξε το Order Inbox, πήγαινε στο «Viber και WhatsApp» και σύνδεσέ το.\n\nThis phone isn’t linked to an Order Inbox account yet. Open Order Inbox, go to “Viber and WhatsApp” and link it.",
  other:
    "Αυτό δεν μπορώ να το διαβάσω. Στείλε κείμενο, φωτογραφία, PDF ή φωνητικό μήνυμα.\n\nI can’t read that. Send text, a photo, a PDF or a voice note.",
};

/** Said about a draft, in the language the person wrote in. */
const DRAFT: Record<Lang, Record<string, (about: string) => string>> = {
  el: {
    started: (a) => `Πρόχειρη παραγγελία:\n${a}\n\nΠάτησε «Δημιουργία» όταν είναι έτοιμη, ή στείλε κι άλλα.`,
    added: (a) => `Προστέθηκε. Πρόχειρη παραγγελία:\n${a}`,
    waiting: (a) => `Η πρόχειρη παραγγελία περιμένει ακόμη:\n${a}`,
    created: () => "Δημιουργήθηκε. Η παραγγελία είναι στο Order Inbox για έλεγχο.",
    createdNew: (a) => `Η προηγούμενη παραγγελία δημιουργήθηκε. Νέα πρόχειρη παραγγελία:\n${a}`,
    cancelled: () => "Ακυρώθηκε. Δεν δημιουργήθηκε παραγγελία.",
    nothing: () => "Δεν υπάρχει πρόχειρη παραγγελία. Στείλε ή προώθησε μια παραγγελία για να ξεκινήσεις.",
    help: () => "Στείλε ή προώθησε μια παραγγελία: κείμενο, φωτογραφία, PDF ή φωνητικό μήνυμα.",
    failed: () => "Δεν μπόρεσα να τη δημιουργήσω τώρα. Δοκίμασε ξανά σε λίγο.",
    reminder: () =>
      "Η πρόχειρη παραγγελία περιμένει ακόμη. Αν δεν κάνεις κάτι, θα δημιουργηθεί μόνη της σε 20 λεπτά.",
    auto: () => "Η πρόχειρη παραγγελία δημιουργήθηκε αυτόματα και είναι στο Order Inbox για έλεγχο.",
  },
  en: {
    started: (a) => `Draft order:\n${a}\n\nTap “Create order” when it’s ready, or send more.`,
    added: (a) => `Added. Draft order:\n${a}`,
    waiting: (a) => `The draft order is still waiting:\n${a}`,
    created: () => "Created. The order is in Order Inbox for review.",
    createdNew: (a) => `The earlier order was created. New draft order:\n${a}`,
    cancelled: () => "Cancelled. No order was created.",
    nothing: () => "There’s no draft order. Send or forward an order to start one.",
    help: () => "Send or forward an order: text, a photo, a PDF or a voice note.",
    failed: () => "I couldn’t create it just now. Try again in a moment.",
    reminder: () =>
      "The draft order is still waiting. If you do nothing, it will be created by itself in 20 minutes.",
    auto: () => "The draft order was created automatically and is in Order Inbox for review.",
  },
};

/** What became of one message. `again`: something could not be reached, and the message is still waiting. */
export type Took =
  "draft" | "order" | "cancelled" | "waiting" | "linked" | "refused" | "stranger" | "other" | "again";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** How long a phone has to send nothing more before what it sent is read and answered. */
const QUIET = () => {
  const s = Number(process.env.WHATSAPP_QUIET_SECONDS);
  return Number.isFinite(s) && s >= 0 && s <= 60 ? s : 3;
};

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

type Row = { msg: WaMessage; fresh: boolean };

/**
 * The draft a phone has open, oldest message first. Asked without `all`, the database answers only the one
 * caller whose messages have gone quiet and not been answered yet, and marks which of them are new.
 */
async function draftOf(phone: string, all: boolean): Promise<Row[] | null> {
  const got = await ask({ do: "draft", phone, all, quiet: Math.max(0, QUIET() - 1) });
  if (!got) return null;
  return list(got.rows).flatMap((r) => {
    const msg = kept(obj(r).msg);
    return msg && msg.from === phone ? [{ msg, fresh: obj(r).fresh === true }] : [];
  });
}

/** The language a person wrote in, as far as their words show: Greek unless they wrote without it. */
const langOf = (messages: WaMessage[]): Lang => {
  const words = messages.map((m) => m.text).join(" ");
  return /[\u0370-\u03ff]/.test(words) || !/[a-z]{3}/i.test(words) ? "el" : "en";
};

/** A message as the model is shown it: its words, and a mark for each file it carried. */
const shown = (m: WaMessage) =>
  [
    m.text,
    ...m.files.map((f) =>
      f.kind === "audio" ? "[voice note]" : f.kind === "image" ? "[photo]" : `[${f.kind} file]`,
    ),
  ]
    .filter(Boolean)
    .join(" ");

/** What a draft holds, said plainly, for when there is no summary of its items. */
function plain(messages: WaMessage[], lang: Lang) {
  const files = messages.reduce((n, m) => n + m.files.length, 0);
  const texts = messages.filter((m) => m.text).length;
  const part = (n: number, one: string, many: string) => (n === 0 ? "" : `${n} ${n === 1 ? one : many}`);
  return (
    (lang === "el"
      ? [part(texts, "μήνυμα", "μηνύματα"), part(files, "αρχείο", "αρχεία")]
      : [part(texts, "message", "messages"), part(files, "file", "files")]
    )
      .filter(Boolean)
      .join(", ") || (lang === "el" ? "1 μήνυμα" : "1 message")
  );
}

/** Makes one order of a draft's messages. False when it could not be posted: the draft is left as it was. */
async function create(messages: WaMessage[], company: Company, config: Config): Promise<boolean> {
  if (messages.length === 0) return false;
  const first = messages[0].id;
  const ref = nameOf(first);
  if (!(await post(messages, company, config, ref, first))) return false;
  await ask({ do: "done", ids: messages.map((m) => m.id), ref });
  return true;
}

/**
 * Reads what a phone has just sent, once it has gone quiet, and does what it means for the draft. Of several
 * callers woken by the same burst of messages, the database answers one; the others find nothing and are done.
 */
async function settle(phone: string, company: Company, config: Config): Promise<Took> {
  const rows = await draftOf(phone, false);
  if (!rows) return "again";
  const fresh = rows.filter((r) => r.fresh).map((r) => r.msg);
  if (fresh.length === 0) return "waiting";
  const earlier = rows.filter((r) => !r.fresh).map((r) => r.msg);
  const all = [...earlier, ...fresh];
  const lang = langOf(fresh.some((m) => m.text) ? fresh : all);
  const said = DRAFT[lang];
  // A photo or voice note with no words is always part of an order. Words are read for what they mean; with no
  // answer from the model, they are kept with the draft, so nothing the person sent is lost.
  const read = fresh.some((m) => m.text)
    ? await readIntent(earlier.map(shown), fresh.map(shown).join("\n"))
    : null;
  // With no answer from the model, the plainest ways of saying "create" and "cancel" are still understood.
  const bare = fresh.length === 1 && fresh[0].files.length === 0 ? fresh[0].text.trim().toLowerCase() : "";
  const plainly: Intent | null = /^(create|create order|done|δημιουργία|δημιουργησε|δημιούργησε)[.!]?$/.test(
    bare,
  )
    ? "create"
    : /^(cancel|cancel order|ακύρωση|ακυρωση|ακύρωσε|ακυρωσε)[.!]?$/.test(bare)
      ? "cancel"
      : null;
  let intent: Intent = read?.intent ?? plainly ?? (earlier.length ? "add" : "order");
  if (earlier.length === 0 && intent === "add") intent = "order";
  if (earlier.length === 0 && intent === "add_create") intent = "order";
  const files = (of: WaMessage[]) => of.reduce((n, m) => n + m.files.length, 0);
  const about = (of: WaMessage[]) => {
    const n = files(of);
    const more = n
      ? lang === "el"
        ? `${n} ${n === 1 ? "αρχείο" : "αρχεία"}`
        : `${n} ${n === 1 ? "file" : "files"}`
      : "";
    return read?.summary ? [read.summary, more].filter(Boolean).join(" + ") : plain(of, lang);
  };
  const dropFresh = () => ask({ do: "drop", ids: fresh.map((m) => m.id) });

  if (intent === "other") {
    await dropFresh();
    if (earlier.length) await say(phone, said.waiting(about(earlier)), config, lang);
    else await say(phone, said.help(""), config);
    return "other";
  }
  if (intent === "cancel") {
    await ask({ do: "drop", ids: all.map((m) => m.id) });
    await say(phone, earlier.length ? said.cancelled("") : said.nothing(""), config);
    return "cancelled";
  }
  if (intent === "create") {
    await dropFresh();
    if (earlier.length === 0) {
      await say(phone, said.nothing(""), config);
      return "other";
    }
    const made = await create(earlier, company, config);
    await say(phone, made ? said.created("") : said.failed(""), config, made ? undefined : lang);
    return made ? "order" : "again";
  }
  if (intent === "add_create") {
    const made = await create(all, company, config);
    await say(phone, made ? said.created("") : said.failed(""), config, made ? undefined : lang);
    return made ? "order" : "again";
  }
  if (intent === "order" && earlier.length) {
    // A separate order while one was waiting: the one waiting is made, and this starts the next. If it cannot
    // be made just now, everything stays together in the draft.
    if (await create(earlier, company, config)) {
      await say(phone, said.createdNew(about(fresh)), config, lang);
      return "order";
    }
    await say(phone, said.added(about(all)), config, lang);
    return "draft";
  }
  await say(phone, (earlier.length ? said.added : said.started)(about(all)), config, lang);
  return "draft";
}

/** A tap on "create" or "cancel" under a reply: done to the whole draft, with nothing read. */
async function tapped(
  phone: string,
  what: "create" | "cancel",
  company: Company,
  config: Config,
): Promise<Took> {
  const rows = await draftOf(phone, true);
  if (!rows) return "again";
  const all = rows.map((r) => r.msg);
  const lang = langOf(all);
  const said = DRAFT[lang];
  if (all.length === 0) {
    await say(phone, said.nothing(""), config);
    return "other";
  }
  if (what === "cancel") {
    await ask({ do: "drop", ids: all.map((m) => m.id) });
    await say(phone, said.cancelled(""), config);
    return "cancelled";
  }
  const made = await create(all, company, config);
  await say(phone, made ? said.created("") : said.failed(""), config, made ? undefined : lang);
  return made ? "order" : "again";
}

let ticked = 0;
/**
 * Looks after drafts left alone: one reminder after ten minutes, and after thirty the order is made anyway, and
 * the person told. Called every minute by the schedule, and whenever the app is nudged; a nudge asks the
 * database at most once a minute, the schedule always asks.
 */
export async function waTick(config: Config, always = false): Promise<number> {
  if (!always && Date.now() - ticked < 60_000) return 0;
  ticked = Date.now();
  const got = await ask({ do: "due" });
  let did = 0;
  for (const d of list(got?.due).slice(0, 20)) {
    const phone = str(obj(d).phone, 20);
    if (!/^[0-9]{7,15}$/.test(phone)) continue;
    const who = await companyOf({ do: "who", phone });
    const rows = who?.company ? await draftOf(phone, true) : null;
    if (!who?.company || !rows || rows.length === 0) continue;
    const all = rows.map((r) => r.msg);
    const lang = langOf(all);
    if (obj(d).kind === "create") {
      if (await create(all, who.company, config)) await say(phone, DRAFT[lang].auto(""), config);
    } else await say(phone, DRAFT[lang].reminder(""), config, lang);
    did += 1;
  }
  return did;
}

/** Takes in a notification Meta signed: links phones, answers strangers, and keeps the rest as drafts. */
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
    } else if (m.tap) {
      took.push(await tapped(m.from, m.tap, who.company, config));
    } else if (m.other && !m.text) {
      await say(m.from, SAID.other, config);
      took.push("other");
    } else if (
      await ask({ do: "park", phone: m.from, id: m.id, msg: { ...m, other: undefined, tap: undefined } })
    ) {
      // Read, and an answer on its way: said at once, since the answer itself takes a few seconds.
      void typing(m.id, config);
      waiting.set(m.from, who.company);
    } else took.push("again");
  }
  if (waiting.size === 0) return took;
  // A text and a photo forwarded together arrive a second or two apart, each in a notification of its own.
  await wait(QUIET() * 1000);
  for (const [phone, company] of waiting) took.push(await settle(phone, company, config));
  return took;
}
