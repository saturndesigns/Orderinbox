// The emails forwarded to the supplier's order address, newest first, for the app to read into draft orders.
// Resend receives and keeps them; this asks Resend for them. With no key set, it answers that reading is off.
import { Resend } from "resend";
import { INTAKE_EMAIL } from "@/lib/app/data";
import type { HeldEmail, InboundAnswer, InboundEmail, InboundFile } from "@/lib/inbound/email";
import { MAX_FILE, readSheet, sheetKind } from "@/lib/inbound/sheet";
import { addressOf, mine, sendersOf } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const MOST = 10;
/** An email does not change once it has arrived, so each one is fetched in full only once. */
const kept = new Map<string, InboundEmail>();
/** The last answer for each order address, so several people looking at once share one question to Resend. */
const last = new Map<string, { at: number; answer: InboundAnswer }>();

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
 * The rows of a spreadsheet that came with an email. Resend hands out a short-lived address for the file; it is
 * fetched from there, never from anywhere the email itself names. `again` marks a failure that may pass.
 */
async function rowsOf(
  resend: Resend,
  emailId: string,
  file: { id: string; name: string; type: string; size: number },
): Promise<Pick<InboundFile, "rows" | "problem"> & { again?: boolean }> {
  if (!sheetKind(file.name, file.type)) return { problem: "kind" };
  if (file.size > MAX_FILE) return { problem: "size" };
  try {
    const got = await resend.emails.receiving.attachments.get({ emailId, id: file.id });
    if (got.error || !got.data?.download_url) return { problem: "broken", again: true };
    const url = new URL(got.data.download_url);
    // Only a local stand-in for Resend, used when trying things out, may answer over plain http.
    if (url.protocol !== "https:" && !process.env.RESEND_BASE_URL) return { problem: "broken" };
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { problem: "broken", again: true };
    if (Number(res.headers.get("content-length") ?? 0) > MAX_FILE) return { problem: "size" };
    const bytes = new Uint8Array(await res.arrayBuffer());
    const read = readSheet(bytes, file.name, file.type);
    return "rows" in read ? { rows: read.rows } : { problem: read.problem };
  } catch {
    return { problem: "broken", again: true };
  }
}

const answer = (body: InboundAnswer) => Response.json(body, { headers: { "Cache-Control": "no-store" } });

export async function GET() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return answer({ on: false, emails: [] });
  // With accounts on, a person sees only the mail sent to their own company's address, and has to be signed in.
  // Only mail from the company's own people, or from a sender they have allowed, is read into orders. Mail
  // from anyone else is held: named for a person to decide on, but not opened.
  let address = INTAKE_EMAIL;
  let allowed: Set<string> | null = null;
  let ignored = new Set<string>();
  const who = await mine();
  if ("out" in who) return Response.json({ on: false, emails: [] }, { status: 401 });
  if (!("off" in who)) {
    if (!who.address) return Response.json({ on: false, emails: [] }, { status: 401 });
    address = who.address;
    const list = await sendersOf(who.supabase, who.supplier);
    // The lists could not be read: nothing is let through on a guess. Asked again next time.
    if (!list) return answer({ on: true, emails: [], held: [] });
    allowed = new Set([...list.team, ...list.senders]);
    ignored = new Set(list.ignored);
  }
  // The answer is shared for a few seconds between people looking at once, as long as the lists are the same.
  const cacheKey = `${address}|${allowed ? [...allowed].sort().join(",") : "*"}|${[...ignored].sort().join(",")}`;
  const recent = last.get(cacheKey);
  if (recent && Date.now() - recent.at < 10_000) return answer(recent.answer);

  const resend = new Resend(key);
  const list = await resend.emails.receiving.list({ limit: 50 });
  if (list.error || !list.data) return answer(recent?.answer ?? { on: true, emails: [] });

  // Only mail sent to this supplier's address. Anything else in the account is none of the app's business.
  const sentHere = list.data.data.filter((e) =>
    [...(e.to ?? []), ...(e.received_for ?? [])].some((a) => a.toLowerCase().includes(address)),
  );
  const mineNow = sentHere.filter((e) => !allowed || allowed.has(addressOf(e.from))).slice(0, MOST);
  const held: HeldEmail[] = allowed
    ? sentHere
        .filter((e) => !allowed.has(addressOf(e.from)) && !ignored.has(e.id))
        .slice(0, 20)
        .map((e) => ({
          id: e.id,
          from: e.from.slice(0, 200),
          subject: (e.subject ?? "").slice(0, 200),
          at: e.created_at,
        }))
    : [];

  const emails: InboundEmail[] = [];
  for (const e of mineNow) {
    let email = kept.get(e.id);
    if (!email) {
      const full = await resend.emails.receiving.get(e.id);
      if (full.error || !full.data) continue;
      const files: InboundFile[] = [];
      let again = false;
      for (const a of e.attachments ?? []) {
        // Pictures inside the message itself (a logo in a signature) are not files the customer attached.
        if (!a.filename || a.content_disposition === "inline") continue;
        const file = { id: a.id, name: a.filename, type: a.content_type };
        // One spreadsheet is read for each email: the first. Anything else is only named.
        if (files.some((f) => f.rows)) files.push({ ...file, problem: "kind" });
        else {
          const { again: later, ...read } = await rowsOf(resend, e.id, { ...file, size: a.size });
          again ||= Boolean(later);
          files.push({ ...file, ...read });
        }
      }
      email = {
        id: e.id,
        from: e.from,
        subject: e.subject ?? "",
        text: (full.data.text ?? toText(full.data.html ?? "")).slice(0, 6000),
        at: e.created_at,
        files,
      };
      // A file that could not be fetched this time is asked for again next time.
      if (again) {
        emails.push(email);
        continue;
      }
      kept.set(e.id, email);
    }
    emails.push(email);
  }
  const now = { on: true, emails, ...(allowed ? { held } : {}) };
  // Old entries are dropped so the store does not grow with every change to the lists.
  if (last.size > 200) last.clear();
  last.set(cacheKey, { at: Date.now(), answer: now });
  return answer(now);
}
