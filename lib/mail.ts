import "server-only";
import { Resend } from "resend";
import type { Lang } from "@/lib/i18n";

/** Who Order Inbox's own emails come from. Nobody reads replies to it. */
const FROM = process.env.MAIL_FROM ?? "Order Inbox <no-reply@in.useorderinbox.com>";

const safe = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Emails an address the link that proves it belongs to the person who asked to forward orders from it.
 * True when Resend took the email. The link is the only secret in it.
 */
export async function sendAddressLink(to: string, link: string, company: string, lang: Lang) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const el = lang === "el";
  const who = company.replace(/[\r\n]/g, " ").slice(0, 80);
  const subject = el
    ? "Επιβεβαίωσε αυτή τη διεύθυνση για το Order Inbox"
    : "Confirm this address for Order Inbox";
  const lines = el
    ? [
        `Κάποιος από ${who || "την ομάδα σου"} ζήτησε να προωθεί παραγγελίες στο Order Inbox από αυτή τη διεύθυνση (${to}).`,
        "Αν ήσουν εσύ, επιβεβαίωσέ τη:",
        "Ο σύνδεσμος ισχύει για 24 ώρες. Αν δεν ήσουν εσύ, αγνόησε αυτό το email: δεν αλλάζει τίποτα.",
      ]
    : [
        `Someone at ${who || "your team"} asked to forward orders to Order Inbox from this address (${to}).`,
        "If that was you, confirm it:",
        "The link works for 24 hours. If it wasn’t you, ignore this email: nothing changes.",
      ];
  const button = el ? "Επιβεβαίωση διεύθυνσης" : "Confirm this address";
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f241b;max-width:480px">
<p style="margin:0 0 12px">${safe(lines[0])}</p>
<p style="margin:0 0 16px">${safe(lines[1])}</p>
<p style="margin:0 0 20px"><a href="${safe(link)}" style="display:inline-block;background:#3f5a2a;color:#ffffff;text-decoration:none;font-weight:600;padding:11px 18px;border-radius:10px">${safe(button)}</a></p>
<p style="margin:0;color:#6b7164;font-size:13px">${safe(lines[2])}</p>
</div>`;
  try {
    const sent = await new Resend(key).emails.send({
      from: FROM,
      to: [to],
      subject,
      html,
      text: `${lines[0]}\n\n${lines[1]}\n${link}\n\n${lines[2]}`,
    });
    return !sent.error;
  } catch {
    return false;
  }
}
