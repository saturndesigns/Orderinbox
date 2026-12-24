"use server";

import { createSupabaseServer, settleAccount } from "@/lib/supabase/server";

/** After a sign-in made on the page itself (a password, or a typed code): invites are taken up, a first company made. */
export async function recordSignIn(): Promise<void> {
  const supabase = await createSupabaseServer();
  if (supabase) await settleAccount(supabase);
}
