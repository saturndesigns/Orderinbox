// Reading one received email in full: its text and, for a spreadsheet that came with it, its rows. Shared by the
// screen's own look at the mailbox and by the server making orders the moment an email lands.
import "server-only";
import type { Resend } from "resend";
import type { InboundEmail, InboundFile } from "@/lib/inbound/email";
import { MAX_FILE, readSheet, sheetKind } from "@/lib/inbound/sheet";

/** An email as Resend lists it, before it is opened. */
export type Listed = NonNullable<
  Awaited<ReturnType<Resend["emails"]["receiving"]["list"]>>["data"]
>["data"][number];

/** An email does not change once it has arrived, so each one is fetched in full only once. */
const kept = new Map<string, InboundEmail>();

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

/**
 * The email in full, or null when Resend would not give it. `again` says a file could not be fetched this time:
 * the email is handed over as it stands, and asked for afresh next time.
 */
export async function readEmail(
  resend: Resend,
  e: Listed,
): Promise<{ email: InboundEmail; again: boolean } | null> {
  const had = kept.get(e.id);
  if (had) return { email: had, again: false };
  const full = await resend.emails.receiving.get(e.id);
  if (full.error || !full.data) return null;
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
  const email: InboundEmail = {
    id: e.id,
    from: e.from,
    subject: e.subject ?? "",
    text: (full.data.text ?? toText(full.data.html ?? "")).slice(0, 6000),
    at: e.created_at,
    files,
  };
  if (!again) {
    if (kept.size > 500) kept.clear();
    kept.set(e.id, email);
  }
  return { email, again };
}
