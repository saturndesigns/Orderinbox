import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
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
  // The name they gave is kept against their place in the team, for colleagues to see.
  await supabase.rpc("set_my_name");
}

/** Who is signed in, with the company they belong to and its order address. */
export type Me = {
  email: string;
  name: string;
  supplier: string | null;
  address: string | null;
  /** A demo company: its desk shows the sample's orders as well as its own. */
  demo: boolean;
  /** The company's id in the database. For server code. */
  supplierId: string | null;
  /** The person's own id in the database. For server code. */
  userId: string;
};

/** The signed-in person, checked with Supabase, or null. Anything going wrong counts as nobody signed in. */
export const getMe = cache(async function getMe(): Promise<Me | null> {
  try {
    const supabase = await createSupabaseServer();
    if (!supabase) return null;
    // The sign-in token is checked here against the project's published keys where it can be, which saves a
    // trip to the sign-in service on every request; where it cannot, Supabase is asked as before. Asked once
    // for a request, however many parts of it want to know.
    const { data: checked } = await supabase.auth.getClaims();
    const claims = checked?.claims;
    const meta = (claims?.user_metadata ?? {}) as Record<string, unknown>;
    const data = {
      user:
        claims && typeof claims.sub === "string" && typeof claims.email === "string"
          ? { id: claims.sub, email: claims.email, user_metadata: meta }
          : null,
    };
    if (!data.user?.email) return null;
    // Row security shows a person only the supplier they are a member of.
    const { data: mine } = await supabase
      .from("suppliers")
      .select("id, name, slug, demo")
      .limit(1)
      .maybeSingle();
    // Their first name as they gave it when signing up; failing that, the start of their email address.
    const given =
      typeof data.user.user_metadata?.full_name === "string" ? data.user.user_metadata.full_name.trim() : "";
    const name = (given.split(/\s+/)[0] || data.user.email.split("@")[0]).slice(0, 30);
    return {
      email: data.user.email,
      name: name.slice(0, 1).toUpperCase() + name.slice(1),
      supplier: mine?.name ?? null,
      address: mine ? `${mine.slug}@in.useorderinbox.com` : null,
      demo: mine?.demo === true,
      supplierId: mine?.id ?? null,
      userId: data.user.id,
    };
  } catch {
    return null;
  }
});
