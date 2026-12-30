import "server-only";
import { createSupabaseServer, getMe } from "./server";

/** An answer that is never kept by a browser or anything in between. */
export const answer = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The signed-in person's company and a database connection that acts as them, or the reason there is none. */
export async function mine() {
  const supabase = await createSupabaseServer();
  // Accounts are off: this is the open sample, where nothing is kept.
  if (!supabase) return { off: true as const };
  const me = await getMe();
  if (!me?.supplierId) return { out: true as const };
  return {
    supabase,
    supplier: me.supplierId,
    address: me.address,
    user: me.userId,
    email: me.email,
    company: me.supplier ?? "",
  };
}

/** A change may only come from the app's own pages: sent as JSON, and from this site. */
export async function sent(request: Request): Promise<Record<string, unknown> | null> {
  if (!/^application\/json\b/i.test(request.headers.get("content-type") ?? "")) return null;
  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    try {
      if (new URL(origin).host !== host) return null;
    } catch {
      return null;
    }
  }
  try {
    const text = await request.text();
    if (text.length > 260_000) return null;
    const body: unknown = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** The address inside "Maria <maria@akti.example>", in small letters. Empty when there is none. */
export const addressOf = (from: string) =>
  (/<([^<>]+)>/.exec(from)?.[1] ?? from)
    .trim()
    .toLowerCase()
    .replace(/^mailto:/, "");

type Db = NonNullable<Awaited<ReturnType<typeof createSupabaseServer>>>;

/**
 * Whose emails become orders for a supplier: its own people, by the address they log in with and by any other
 * address they have confirmed as theirs. With them, the emails a person has set aside.
 */
export async function sendersOf(supabase: Db, supplier: string) {
  const [team, linked, ignored] = await Promise.all([
    supabase.from("members").select("email, name, user_id").eq("supplier_id", supplier),
    supabase
      .from("senders")
      .select("email, user_id")
      .eq("supplier_id", supplier)
      .not("confirmed_at", "is", null),
    supabase.from("ignored_emails").select("email_id").eq("supplier_id", supplier),
  ]);
  if (team.error || linked.error || ignored.error) return null;
  // Whose each address or linked phone is, by name: an order says who brought it in.
  const people = new Map((team.data ?? []).map((m) => [String(m.user_id), String(m.name ?? "").trim()]));
  const names: Record<string, string> = {};
  for (const m of team.data ?? []) if (m.name) names[String(m.email).toLowerCase()] = String(m.name).trim();
  for (const s of linked.data ?? []) {
    const name = people.get(String(s.user_id));
    if (name) names[String(s.email).toLowerCase()] = name;
  }
  return {
    names,
    team: (team.data ?? []).map((m) => String(m.email).toLowerCase()),
    senders: (linked.data ?? []).map((s) => String(s.email)),
    ignored: (ignored.data ?? []).map((i) => String(i.email_id)),
  };
}
