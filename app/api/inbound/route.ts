// The emails forwarded to the supplier's order address, newest first, for the app to read into draft orders.
// Resend receives and keeps them; this asks Resend for them. With no key set, it answers that reading is off.
import { Resend } from "resend";
import { INTAKE_EMAIL } from "@/lib/app/data";
import type { HeldEmail, InboundAnswer, InboundEmail } from "@/lib/inbound/email";
import { modelOn } from "@/lib/inbound/model";
import { deskFor, readEmail } from "@/lib/inbound/read";
import { addressOf, mine, sendersOf } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const MOST = 10;
/** The last answer for each order address, so several people looking at once share one question to Resend. */
const last = new Map<string, { at: number; answer: InboundAnswer }>();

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
  let names: Record<string, string> = {};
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
    names = list.names;
  }
  // The answer is shared for a few seconds between people looking at once, as long as the lists are the same.
  const cacheKey = `${address}|${allowed ? [...allowed].sort().join(",") : "*"}|${[...ignored].sort().join(",")}`;
  const recent = last.get(cacheKey);
  if (recent && Date.now() - recent.at < 4_000) return answer(recent.answer);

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

  // The model reads an email once, before it becomes an order. One that is an order already is handed over as
  // it is: nobody is going to read it again.
  let unread: Set<string> | null = null;
  if (!("off" in who) && modelOn() && mineNow.length > 0) {
    const made = await who.supabase
      .from("orders")
      .select("email_id")
      .eq("supplier_id", who.supplier)
      .in(
        "email_id",
        mineNow.map((e) => e.id),
      )
      .not("data", "is", null);
    if (!made.error) {
      const done = new Set((made.data ?? []).map((row) => String(row.email_id)));
      unread = new Set(mineNow.filter((e) => !done.has(e.id)).map((e) => e.id));
    }
  }
  const emails: InboundEmail[] = [];
  for (const e of mineNow) {
    const read = await readEmail(resend, e, { model: Boolean(unread?.has(e.id)), desk: deskFor(e) });
    const by = names[addressOf(e.from)];
    if (read) emails.push(by ? { ...read.email, by } : read.email);
  }
  const now = { on: true, emails, ...(allowed ? { held } : {}) };
  // Old entries are dropped so the store does not grow with every change to the lists.
  if (last.size > 200) last.clear();
  last.set(cacheKey, { at: Date.now(), answer: now });
  return answer(now);
}
