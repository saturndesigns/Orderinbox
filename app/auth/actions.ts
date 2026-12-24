"use server";

import { createSupabaseServer, settleAccount } from "@/lib/supabase/server";

/** After a sign-in made on the page itself (a password, or a typed code): invites are taken up, a first company made. */
export async function recordSignIn(): Promise<void> {
  const supabase = await createSupabaseServer();
  if (supabase) await settleAccount(supabase);
}

/** Who is signed in and which supplier they belong to, for the app to show. Null when nobody is. */
export async function whoAmI(): Promise<{
  email: string;
  supplier: string | null;
  address: string | null;
} | null> {
  const supabase = await createSupabaseServer();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return null;
  const { data: mine } = await supabase.from("suppliers").select("name, slug").limit(1).maybeSingle();
  return {
    email: data.user.email,
    supplier: mine?.name ?? null,
    address: mine ? `${mine.slug}@in.useorderinbox.com` : null,
  };
}
