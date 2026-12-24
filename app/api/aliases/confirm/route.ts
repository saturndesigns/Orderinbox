// The link in the confirmation email leads to a page with one button; the button asks here. Whoever holds the
// link may confirm, signed in or not: holding it is the proof that the address is theirs. It is a button and
// not the link itself so that a mail program that opens links to check them does not confirm anything.
import { answer, sent } from "@/lib/supabase/api";
import { createSupabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createSupabaseServer();
  if (!supabase) return answer(null, 404);
  const body = await sent(request);
  const token = typeof body?.token === "string" ? body.token : "";
  if (!/^[\w-]{30,100}$/.test(token)) return answer({ ok: false });
  const { data, error } = await supabase.rpc("confirm_alias", { p_token: token });
  if (error) return answer({ ok: false }, 502);
  return answer(typeof data === "string" && data ? { ok: true, email: data } : { ok: false });
}
