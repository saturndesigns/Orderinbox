// Opens a file that came with an order email. The app links here; this checks the email was sent to the
// person's own company, fetches the file from Resend, and passes it on to the browser to show.
import { Resend } from "resend";
import { INTAKE_EMAIL } from "@/lib/app/data";
import { passOn } from "@/lib/inbound/pass";
import { mine } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

/** The biggest file passed on from here; a server answer cannot be much bigger. */
const PASS_ON = 4 * 1024 * 1024;
const no = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return no(404);
  let address = INTAKE_EMAIL;
  const who = await mine();
  if ("out" in who) return no(401);
  if (!("off" in who)) {
    if (!who.address) return no(401);
    address = who.address;
  }
  const asked = new URL(request.url).searchParams;
  const emailId = asked.get("email") ?? "";
  const fileId = asked.get("file") ?? "";
  if (!/^[\w-]{1,80}$/.test(emailId) || !/^[\w-]{1,80}$/.test(fileId)) return no(400);

  const resend = new Resend(key);
  const email = await resend.emails.receiving.get(emailId);
  if (email.error || !email.data) return no(404);
  // Only a file on an email sent to this supplier's own address.
  const here = [...(email.data.to ?? []), ...(email.data.received_for ?? [])].some((a) =>
    a.toLowerCase().includes(address),
  );
  if (!here || !(email.data.attachments ?? []).some((a) => a.id === fileId)) return no(404);

  const file = await resend.emails.receiving.attachments.get({ emailId, id: fileId });
  if (file.error || !file.data?.download_url) return no(404);
  const from = new URL(file.data.download_url);
  if (from.protocol !== "https:" && !process.env.RESEND_BASE_URL) return no(404);
  // A big file is fetched by the browser straight from where it is kept.
  const away = () =>
    new Response(null, { status: 302, headers: { Location: from.toString(), "Cache-Control": "no-store" } });
  if (file.data.size > PASS_ON) return away();

  // Otherwise the file is passed on from here, marked to be shown and not saved: a phone then opens a
  // spreadsheet, PDF or photo on the spot. A customer's file is never trusted: only kinds a browser shows
  // without running anything are shown; the rest are handed over as a download, and nothing in any of them
  // may run or load anything.
  let bytes: ArrayBuffer;
  try {
    const got = await fetch(from, { signal: AbortSignal.timeout(8000) });
    if (!got.ok) return away();
    bytes = await got.arrayBuffer();
  } catch {
    return away();
  }
  if (bytes.byteLength > PASS_ON) return away();
  return passOn(bytes, file.data.filename ?? "file");
}
