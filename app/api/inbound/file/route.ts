// Opens a file that came with an order email. The app links here; this checks the email was sent to the
// person's own company, asks Resend for a short-lived address for the file, and sends the browser there.
import { Resend } from "resend";
import { INTAKE_EMAIL } from "@/lib/app/data";
import { supabaseConfig } from "@/lib/supabase/config";
import { getMe } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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
  const to = new URL(file.data.download_url);
  if (to.protocol !== "https:" && !process.env.RESEND_BASE_URL) return no(404);
  return new Response(null, {
    status: 302,
    headers: { Location: to.toString(), "Cache-Control": "no-store" },
  });
}
