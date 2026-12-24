// Where an emailed link, or Google, sends a person back to. It turns what they carry into a signed-in session.
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { safeNext } from "@/lib/supabase/config";
import { createSupabaseServer, settleAccount } from "@/lib/supabase/server";

const KINDS = new Set(["email", "magiclink", "signup", "invite", "recovery"]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const fail = (why: string) =>
    NextResponse.redirect(new URL(`/app/login?error=${why}&next=${encodeURIComponent(next)}`, url.origin));
  const supabase = await createSupabaseServer();
  if (!supabase) return fail("link");
  // Google sends people back with ?error= when they cancel or something goes wrong on its side.
  if (url.searchParams.get("error")) return fail("google");

  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") ?? "email";
  const code = url.searchParams.get("code");
  if (tokenHash && KINDS.has(type)) {
    // A link checked here on the server works in any browser, such as the one inside a mail app.
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
    if (error) return fail("link");
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return fail("link");
  } else {
    return fail("link");
  }
  await settleAccount(supabase);
  return NextResponse.redirect(new URL(next, url.origin));
}
