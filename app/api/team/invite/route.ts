// What the page behind an invite link shows before the person joins: the company, the address that was invited,
// the role and who invited them. Whoever holds the link may ask; a wrong, used or week-old link shows nothing.
import { answer } from "@/lib/supabase/api";
import { createSupabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const supabase = await createSupabaseServer();
  if (!supabase) return answer(null, 404);
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!/^[\w-]{30,100}$/.test(token)) return answer({ ok: false });
  const { data, error } = await supabase.rpc("invite_info", { p_token: token });
  if (error) return answer({ ok: false }, 502);
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return answer({ ok: false });
  return answer({
    ok: true,
    company: String(row.company),
    email: String(row.email),
    role: String(row.role),
    inviter: String(row.inviter ?? ""),
  });
}
