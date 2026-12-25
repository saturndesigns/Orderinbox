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

/** Emails someone the link to join a supplier's team. True when Resend took the email. */
export async function sendInvite(to: string, link: string, company: string, inviter: string, lang: Lang) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const el = lang === "el";
  const who = company.replace(/[\r\n]/g, " ").slice(0, 80) || "Order Inbox";
  const by = inviter.replace(/[\r\n]/g, " ").slice(0, 80);
  const subject = el ? `Πρόσκληση στο Order Inbox: ${who}` : `You’re invited to ${who} on Order Inbox`;
  const lines = el
    ? [
        by
          ? `Ο/Η ${by} σε προσκάλεσε στο γραφείο παραγγελιών της ${who} στο Order Inbox.`
          : `Έχεις πρόσκληση στο γραφείο παραγγελιών της ${who} στο Order Inbox.`,
        "Άνοιξε τον σύνδεσμο, βάλε το όνομά σου και διάλεξε κωδικό:",
        "Ο σύνδεσμος ισχύει για 7 ημέρες και είναι μόνο για εσένα. Αν δεν περίμενες αυτό το email, αγνόησέ το.",
      ]
    : [
        by
          ? `${by} invited you to ${who}’s order desk on Order Inbox.`
          : `You’re invited to ${who}’s order desk on Order Inbox.`,
        "Open the link, add your name and choose a password:",
        "The link works for 7 days and is for you alone. If you weren’t expecting this, ignore this email.",
      ];
  const button = el ? `Συμμετοχή: ${who}` : `Join ${who}`;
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

/**
 * Emails someone who forgot their password the link to choose a new one. True when Resend took the email.
 * The link is the only secret in it, and it opens the account: it is sent to the account's own address only.
 */
export async function sendReset(to: string, link: string, lang: Lang) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const el = lang === "el";
  const subject = el ? "Διάλεξε νέο κωδικό για το Order Inbox" : "Choose a new password for Order Inbox";
  const lines = el
    ? [
        `Κάποιος ζήτησε επαναφορά του κωδικού για αυτή τη διεύθυνση (${to}) στο Order Inbox.`,
        "Αν ήσουν εσύ, διάλεξε νέο κωδικό:",
        "Ο σύνδεσμος ισχύει μία φορά, για μία ώρα. Αν δεν ήσουν εσύ, αγνόησε αυτό το email: ο κωδικός σου μένει όπως είναι.",
      ]
    : [
        `Someone asked to reset the password for this address (${to}) on Order Inbox.`,
        "If that was you, choose a new one:",
        "The link works once, for one hour. If it wasn’t you, ignore this email: your password stays as it is.",
      ];
  const button = el ? "Νέος κωδικός" : "Choose a new password";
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
