import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";

/** Supabase for server code: pages, actions and route handlers. Null when accounts are off. */
export async function createSupabaseServer() {
  const config = supabaseConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // A page can't set cookies; the middleware keeps the session fresh instead.
        }
      },
    },
  });
}

type Server = NonNullable<Awaited<ReturnType<typeof createSupabaseServer>>>;

/**
 * Run once after every sign-in. Takes up any invite waiting for this person's email address; and when they
 * signed up naming a company and belong to none yet, creates it with them as its owner.
 */
export async function settleAccount(supabase: Server) {
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return;
  await supabase.rpc("join_invited");
  const { count } = await supabase.from("members").select("user_id", { count: "exact", head: true });
  const company = typeof user.user_metadata?.company === "string" ? user.user_metadata.company.trim() : "";
  if (!count && company) await supabase.rpc("create_supplier", { p_name: company.slice(0, 80) });
}
