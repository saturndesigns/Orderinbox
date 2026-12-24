// Opens a file that came with an order email. The app links here; this checks the email was sent to the
// person's own company, fetches the file from Resend, and passes it on to the browser to show.
import { Resend } from "resend";
import { INTAKE_EMAIL } from "@/lib/app/data";
import { supabaseConfig } from "@/lib/supabase/config";
import { getMe } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** The biggest file passed on from here; a server answer cannot be much bigger. */
const PASS_ON = 4 * 1024 * 1024;
/** The kinds of file a browser can show without running anything, by the end of their name. */
const SHOWN: Record<string, string> = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  csv: "text/plain; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  heic: "image/heic",
};

const no = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return no(404);
  let address = INTAKE_EMAIL;
  if (supabaseConfig()) {
    const me = await getMe();
    if (!me?.address) return no(401);
    address = me.address;
  }
  const asked = new URL(request.url).searchParams;
  const emailId = asked.get("email") ?? "";
  const fileId = asked.get("file") ?? "";
  if (!/^[\w-]{1,80}$/.test(emailId) || !/^[\w-]{1,80}$/.test(fileId)) return no(400);

  const resend = new Resend(key);
  const email = await resend.emails.receiving.get(emailId);
  if (email.error || !email.data) return no(404);
  // Only a file on an email sent to this supplier's own address.
  const mine = [...(email.data.to ?? []), ...(email.data.received_for ?? [])].some((a) =>
    a.toLowerCase().includes(address),
  );
  if (!mine || !(email.data.attachments ?? []).some((a) => a.id === fileId)) return no(404);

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
  const name = (file.data.filename ?? "file").replace(/[\r\n"\\/]/g, " ").slice(0, 120);
  const ext = /\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toLowerCase() ?? "";
  const type = SHOWN[ext];
  const plain = name.replace(/[^\x20-\x7e]/g, "_");
  return new Response(bytes, {
    headers: {
      "Content-Type": type ?? "application/octet-stream",
      "Content-Disposition": `${type ? "inline" : "attachment"}; filename="${plain}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Content-Length": String(bytes.byteLength),
      // A file handed over as a download may not run or load anything if a browser opens it all the same.
      // The kinds that are shown are left alone: a phone's own viewer for spreadsheets and PDFs needs to work.
      ...(type ? {} : { "Content-Security-Policy": "sandbox; default-src 'none'" }),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
