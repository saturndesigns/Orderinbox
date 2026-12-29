// Orders forwarded to Order Inbox's own WhatsApp number. Meta tells the app a message has arrived; the app
// checks Meta signed it, works out which company the sender's phone forwards to, fetches any photo, PDF or voice
// note, and posts the message on to that company's own order address. From there it is an order email like any
// other: read, held or allowed by exactly the rules that already decide that.
//
// A phone is linked once, with a code shown to a signed-in person, which they send from that phone. Nothing a
// message says is believed beyond that code and its own text; which company it is for is the database's answer.
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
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
        if (type === "text") one.text = str(obj(msg.text).body);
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
async function ask(body: Record<string, unknown>): Promise<{ company: Company | null } | null> {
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
    const got = (await res.json()) as { ok?: boolean; company?: unknown };
    if (!got.ok) return null;
    const c = obj(got.company);
    const slug = str(c.slug, 63);
    return { company: /^[a-z0-9][a-z0-9-]{0,62}$/.test(slug) ? { slug, name: str(c.name, 80) } : null };
  } catch {
    return null;
  }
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

/** A short reply in the chat. Whether it went is not waited on: the order does not depend on it. */
async function say(to: string, text: string, config: NonNullable<ReturnType<typeof waConfig>>) {
  try {
    await fetch(`${GRAPH()}/${config.phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: text.slice(0, 900) },
      }),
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
  other:
    "Αυτό δεν μπορώ να το διαβάσω. Στείλε κείμενο, φωτογραφία, PDF ή φωνητικό μήνυμα.\n\nI can’t read that. Send text, a photo, a PDF or a voice note.",
};

/** What became of one message. `again` asks Meta to send the notification once more. */
export type Took = "order" | "linked" | "refused" | "stranger" | "other" | "again";

async function take(m: WaMessage, config: NonNullable<ReturnType<typeof waConfig>>): Promise<Took> {
  // A code on its own, or in the message the link wrote for the person: this phone is being linked.
  const code = m.files.length === 0 ? CODE.exec(m.text.toUpperCase())?.[0] : undefined;
  if (code) {
    const linked = await ask({ do: "link", phone: m.from, code });
    if (!linked) return "again";
    await say(m.from, linked.company ? SAID.linked(linked.company.name) : SAID.badCode, config);
    return linked.company ? "linked" : "refused";
  }
  const who = await ask({ do: "who", phone: m.from });
  if (!who) return "again";
  if (!who.company) {
    await say(m.from, SAID.stranger, config);
    return "stranger";
  }
  if (m.other && !m.text) {
    await say(m.from, SAID.other, config);
    return "other";
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return "again";

  const attachments: { filename: string; content: Buffer; contentType: string }[] = [];
  const notes: string[] = [];
  let posted = 0;
  for (const f of m.files) {
    const most =
      f.kind === "audio"
        ? MAX_SOUND
        : f.kind === "pdf"
          ? MAX_PDF
          : f.kind === "sheet"
            ? 4_000_000
            : MAX_IMAGE;
    const got = await bytesOf(f.id, most, config.token);
    if ("problem" in got) {
      if (got.again) return "again";
      notes.push(`[${f.name}: ${got.problem === "size" ? "too big to read" : "could not be opened"}]`);
      continue;
    }
    if (posted + got.bytes.length > MAX_POSTED) {
      notes.push(`[${f.name}: too big to read]`);
      continue;
    }
    posted += got.bytes.length;
    attachments.push({ filename: f.name, content: got.bytes, contentType: f.type });
  }
  const text = [m.text, ...notes].filter(Boolean).join("\n\n");
  try {
    const sent = await new Resend(key).emails.send(
      {
        from: `WhatsApp <${waSender(m.from)}>`,
        to: [`${who.company.slug}@in.useorderinbox.com`],
        subject: "WhatsApp",
        // An email needs some words; a photo or voice note on its own has none of its own.
        text: text || " ",
        ...(attachments.length ? { attachments } : {}),
      },
      // Meta sends a notification again when it is not answered in time: the same message is posted once.
      { idempotencyKey: `wa/${m.id.replace(/[^\w-]/g, "_").slice(-200)}` },
    );
    return sent.error ? "again" : "order";
  } catch {
    return "again";
  }
}

/** Takes in a notification Meta signed. True when all of it is dealt with; false asks Meta to send it again. */
export async function takeIn(raw: string, config: NonNullable<ReturnType<typeof waConfig>>): Promise<Took[]> {
  if (raw.length > MAX_BODY) return [];
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return [];
  }
  const took: Took[] = [];
  for (const m of messagesIn(body, config.phoneId)) took.push(await take(m, config));
  return took;
}
