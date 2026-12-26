// Reading one received email in full: its text and, for a spreadsheet that came with it, its rows. Shared by the
// screen's own look at the mailbox and by the server making orders the moment an email lands.
import "server-only";
import type { Resend } from "resend";
import type { InboundEmail, InboundFile } from "@/lib/inbound/email";
import { NOW, sample } from "@/lib/app/data";
import { deskTimeOf } from "@/lib/app/clock";
import { emailBody } from "@/lib/app/logic";
import { supabaseConfig } from "@/lib/supabase/config";
import {
  isPdf,
  MAX_IMAGE,
  MAX_PDF,
  MAX_SOUND,
  mediaKind,
  MOST_HEARD,
  MOST_SEEN,
  shrink,
  soundType,
} from "@/lib/inbound/media";
import { modelOn, readDeskOrder, readWithModel, type Attached, type DeskCustomer } from "@/lib/inbound/model";
import { MAX_FILE, readSheet, sheetKind } from "@/lib/inbound/sheet";
import { transcribe } from "@/lib/inbound/voice";

/** An email as Resend lists it, before it is opened. */
export type Listed = NonNullable<
  Awaited<ReturnType<Resend["emails"]["receiving"]["list"]>>["data"]
>["data"][number];

/** The company's customers and the day, for asking who an attachment is from and when it is wanted. */
export type Desk = { customers: DeskCustomer[]; today: string };

/** An email does not change once it has arrived, so each one is fetched in full only once. */
const kept = new Map<string, InboundEmail>();
/** The emails whose photos, PDFs and voice notes have been read here, so none is paid for twice. */
const enriched = new Set<string>();

/**
 * The moment an email came in, on the desk's own clock: what it calls "tomorrow" is counted from there, however
 * much later it is read. Without accounts it is the sample's morning.
 */
export const cameIn = (at: string) => (supabaseConfig() ? deskTimeOf(at) : NOW);

/** The customers and the day an emailed order is read against: the same ones the order is then made with. */
export const deskFor = (e: Listed): Desk => ({
  customers: sample("medium").customers.map((c) => ({ code: c.code, en: c.name.en, el: c.name.el })),
  today: cameIn(e.created_at).slice(0, 10),
});

const toText = (html: string) =>
  html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

/**
 * A file that came with an email, as bytes. Resend hands out a short-lived address for the file; it is fetched
 * from there, never from anywhere the email itself names. `again` marks a failure that may pass.
 */
async function bytesOf(
  resend: Resend,
  emailId: string,
  fileId: string,
  most: number,
): Promise<{ bytes: Uint8Array } | { problem: "size" | "broken"; again?: boolean }> {
  try {
    const got = await resend.emails.receiving.attachments.get({ emailId, id: fileId });
    if (got.error || !got.data?.download_url) return { problem: "broken", again: true };
    const url = new URL(got.data.download_url);
    // Only a local stand-in for Resend, used when trying things out, may answer over plain http.
    if (url.protocol !== "https:" && !process.env.RESEND_BASE_URL) return { problem: "broken" };
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { problem: "broken", again: true };
    if (Number(res.headers.get("content-length") ?? 0) > most) return { problem: "size" };
    const bytes = new Uint8Array(await res.arrayBuffer());
    return bytes.length > most ? { problem: "size" } : { bytes };
  } catch {
    return { problem: "broken", again: true };
  }
}

/** The rows of a spreadsheet that came with an email. */
async function rowsOf(
  resend: Resend,
  emailId: string,
  file: { id: string; name: string; type: string; size: number },
): Promise<Pick<InboundFile, "rows" | "problem"> & { again?: boolean }> {
  if (!sheetKind(file.name, file.type)) return { problem: "kind" };
  if (file.size > MAX_FILE) return { problem: "size" };
  const got = await bytesOf(resend, emailId, file.id, MAX_FILE);
  if ("problem" in got) return got;
  const read = readSheet(got.bytes, file.name, file.type);
  return "rows" in read ? { rows: read.rows } : { problem: read.problem };
}

/**
 * The email in full, or null when Resend would not give it. With `model`, the message is also read by the
 * language model, when one is set up: asked for only for an email that is not an order yet, so each is read once. `again` says a file could not be fetched this time:
 * the email is handed over as it stands, and asked for afresh next time.
 */
export async function readEmail(
  resend: Resend,
  e: Listed,
  { model = false, desk }: { model?: boolean; desk?: Desk } = {},
): Promise<{ email: InboundEmail; again: boolean } | null> {
  const had = kept.get(e.id);
  if (had) {
    // Kept from an earlier look that had no need of the model; this one has.
    if (model && !enriched.has(e.id)) {
      if (await enrich(resend, had, desk)) return { email: had, again: true };
      enriched.add(e.id);
    }
    return { email: had, again: false };
  }
  const full = await resend.emails.receiving.get(e.id);
  if (full.error || !full.data) return null;
  const files: InboundFile[] = [];
  let again = false;
  for (const a of e.attachments ?? []) {
    // Pictures inside the message itself (a logo in a signature) are not files the customer attached.
    if (!a.filename || a.content_disposition === "inline") continue;
    const file = { id: a.id, name: a.filename, type: a.content_type, size: a.size };
    const kind = sheetKind(a.filename, a.content_type) ? null : mediaKind(a.filename, a.content_type);
    // A photo, a PDF or a voice note is named here, and read further down once it is known it is wanted.
    if (kind) files.push({ ...file, kind });
    // One spreadsheet is read for each email: the first. Anything else is only named.
    else if (files.some((f) => f.rows)) files.push({ ...file, problem: "kind" });
    else {
      const { again: later, ...read } = await rowsOf(resend, e.id, file);
      again ||= Boolean(later);
      files.push({ ...file, ...read });
    }
  }
  const email: InboundEmail = {
    id: e.id,
    from: e.from,
    subject: e.subject ?? "",
    text: (full.data.text ?? toText(full.data.html ?? "")).slice(0, 6000),
    at: e.created_at,
    files,
  };
  if (model) {
    if (await enrich(resend, email, desk)) again = true;
    else enriched.add(e.id);
  }
  if (!again) {
    if (kept.size > 500) {
      kept.clear();
      enriched.clear();
    }
    kept.set(e.id, email);
  }
  return { email, again };
}

/**
 * Reads what the rules cannot: a voice note is turned into words, and the message goes to the language model
 * with those words and any photo or PDF that came with it. Asked for only for an email that is not an order yet.
 * A file that could not be read is marked, and the order is made from the rest. True when a file could not be
 * fetched this time and the whole email should be tried again.
 */
async function enrich(resend: Resend, email: InboundEmail, desk?: Desk): Promise<boolean> {
  const attached: Attached[] = [];
  let seen = 0;
  let heard = 0;
  for (const f of email.files) {
    if (!f.kind || f.problem || f.seen || f.heard !== undefined) continue;
    const sound = f.kind === "audio";
    // Without a language model nothing can look at a picture; a voice note can still be written down.
    if (!sound && !modelOn()) continue;
    if (sound ? heard++ >= MOST_HEARD : seen++ >= MOST_SEEN) continue;
    const most = sound ? MAX_SOUND : f.kind === "pdf" ? MAX_PDF : MAX_IMAGE;
    if ((f.size ?? 0) > most) {
      f.problem = "size";
      continue;
    }
    const got = await bytesOf(resend, email.id, f.id, most);
    if ("problem" in got) {
      if (got.again) return true;
      f.problem = got.problem;
      continue;
    }
    if (sound) {
      const text = await transcribe(got.bytes, soundType(f.name, f.type));
      if (text === null) f.problem = "broken";
      else {
        f.heard = text;
        if (text) attached.push({ id: f.id, name: f.name, heard: text });
      }
    } else if (f.kind === "pdf") {
      if (!isPdf(got.bytes)) f.problem = "broken";
      else
        attached.push({
          id: f.id,
          name: f.name,
          seen: {
            kind: "pdf",
            name: f.name,
            mediaType: "application/pdf",
            data: Buffer.from(got.bytes).toString("base64"),
          },
        });
    } else {
      const small = await shrink(got.bytes);
      if (!small) f.problem = "broken";
      else attached.push({ id: f.id, name: f.name, seen: { kind: "image", name: f.name, ...small } });
    }
  }
  if (!modelOn()) return false;
  const body = emailBody(email.text).body;
  // An order form or a photo often names the customer and the day itself, so with one in hand those are asked too.
  const ask = async (files: Attached[]) => {
    if (!desk || files.length === 0) {
      const lines = await readWithModel(body, files);
      return lines ? { lines } : null;
    }
    return readDeskOrder(body, desk.customers, desk.today, files, "email");
  };
  let looked = attached;
  let got = await ask(looked);
  // Should the model give no answer with pictures in hand, the words are still worth reading on their own.
  if (!got && attached.some((a) => "seen" in a)) {
    looked = attached.filter((a) => "heard" in a);
    got = await ask(looked);
  }
  if (!got) return false;
  email.read = got;
  for (const a of looked) {
    const file = email.files.find((f) => f.id === a.id);
    if (file && "seen" in a) file.seen = true;
  }
  return false;
}
