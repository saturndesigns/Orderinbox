// Who may send orders to a supplier's order address. The supplier's own people always may; this keeps the list
// of other addresses they have allowed, and lets an email from anyone else be set aside.
import { answer, mine, sendersOf, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const EMAIL = /^[^@\s<>]{1,64}@[^@\s<>]{3,190}$/;
/** More than any supplier needs, and few enough to read through. */
const MOST = 200;

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer({ on: false, team: [], senders: [] });
  if ("out" in who) return answer({ on: false, team: [], senders: [] }, 401);
  const list = await sendersOf(who.supabase, who.supplier);
  if (!list) return answer({ on: true, team: [], senders: [] }, 502);
  return answer({ on: true, team: list.team, senders: list.senders });
}

/** `{ email }` allows a sender; `{ ignore }` sets one held email aside. */
export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  if (!body) return answer(null, 400);
  if (typeof body.ignore === "string") {
    if (!/^[\w-]{1,80}$/.test(body.ignore)) return answer(null, 400);
    const { error } = await who.supabase
      .from("ignored_emails")
      .upsert({ supplier_id: who.supplier, email_id: body.ignore }, { ignoreDuplicates: true });
    return error ? answer(null, error.code === "42501" ? 403 : 502) : answer({ ok: true });
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email)) return answer(null, 400);
  const { count } = await who.supabase
    .from("senders")
    .select("email", { count: "exact", head: true })
    .eq("supplier_id", who.supplier);
  if ((count ?? 0) >= MOST) return answer({ full: true }, 409);
  const { error } = await who.supabase
    .from("senders")
    .upsert({ supplier_id: who.supplier, email }, { ignoreDuplicates: true });
  return error ? answer(null, error.code === "42501" ? 403 : 502) : answer({ ok: true });
}

export async function DELETE(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email)) return answer(null, 400);
  const { error } = await who.supabase
    .from("senders")
    .delete()
    .eq("supplier_id", who.supplier)
    .eq("email", email);
  return error ? answer(null, error.code === "42501" ? 403 : 502) : answer({ ok: true });
}
