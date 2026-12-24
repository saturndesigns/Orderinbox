// Sets aside an email held from a sender who is not one of the supplier's people, so it is not shown again.
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!/^[\w-]{1,80}$/.test(id)) return answer(null, 400);
  const { error } = await who.supabase
    .from("ignored_emails")
    .upsert({ supplier_id: who.supplier, email_id: id }, { ignoreDuplicates: true });
  return error ? answer(null, error.code === "42501" ? 403 : 502) : answer({ ok: true });
}
