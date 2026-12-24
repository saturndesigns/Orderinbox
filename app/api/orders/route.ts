// A supplier's real orders, kept in the database. The app reads them when it opens, takes a number for each new
// one, and saves an order whenever a person changes it. The database checks who may do what (only people of the
// company, and not those who can only look) and refuses a save made on top of an old copy of the order.
import { FILE_LINK, type Claimed, type KeptOrder } from "@/lib/app/keep";
import { createSupabaseServer, getMe } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const answer = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The signed-in person's company and a database connection that acts as them, or the reason there is none. */
async function mine() {
  const supabase = await createSupabaseServer();
  // Accounts are off: this is the open sample, where nothing is kept.
  if (!supabase) return { off: true as const };
  const me = await getMe();
  if (!me?.supplierId) return { out: true as const };
  return { supabase, supplier: me.supplierId };
}

/** A change may only come from the app's own pages: sent as JSON, and from this site. */
async function sent(request: Request): Promise<Record<string, unknown> | null> {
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

const NUMBER = /^ORD-\d{4,9}$/;

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer({ on: false, orders: [] });
  if ("out" in who) return answer({ on: false, orders: [] }, 401);
  const { data, error } = await who.supabase
    .from("orders")
    .select("number, data, version")
    .eq("supplier_id", who.supplier)
    .not("data", "is", null)
    .order("updated_at", { ascending: false })
    .limit(500);
  if (error) return answer({ on: true, orders: [] }, 502);
  return answer({ on: true, orders: (data ?? []) as KeptOrder[] });
}

/** Takes the next order number. Given an email, hands back the order already made from that email, if there is one. */
export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  if (!body) return answer(null, 400);
  const emailId = body.emailId ?? null;
  if (emailId !== null && (typeof emailId !== "string" || !/^[\w-]{1,80}$/.test(emailId)))
    return answer(null, 400);
  const { data, error } = await who.supabase.rpc("claim_order", {
    p_supplier: who.supplier,
    ...(emailId ? { p_email_id: emailId } : {}),
  });
  const row = Array.isArray(data) ? data[0] : null;
  if (error || !row) return answer(null, error?.code === "42501" ? 403 : 502);
  const claimed: Claimed = { number: row.order_number, data: row.order_data, version: row.order_version };
  return answer(claimed);
}

/** Saves an order on top of the version the person was looking at. 409 with the newer one when someone else saved first. */
export async function PUT(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const order = body?.data;
  if (
    !body ||
    typeof body.number !== "string" ||
    !NUMBER.test(body.number) ||
    !Number.isInteger(body.version) ||
    !order ||
    typeof order !== "object" ||
    Array.isArray(order)
  )
    return answer(null, 400);
  const data = order as Record<string, unknown>;
  if (data.id !== body.number || !Array.isArray(data.lines) || data.lines.length > 400)
    return answer(null, 400);
  // The only link an order carries is to its own file. Anything else put there is dropped.
  const file = data.attachment as Record<string, unknown> | undefined;
  if (file && typeof file === "object" && "href" in file) {
    if (typeof file.href !== "string" || !file.href.startsWith(FILE_LINK)) delete file.href;
  }
  const { data: rows, error } = await who.supabase.rpc("save_order", {
    p_supplier: who.supplier,
    p_number: body.number,
    p_data: data,
    p_version: body.version,
  });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (error) return answer(null, error.code === "42501" ? 403 : error.code === "22023" ? 400 : 502);
  if (!row) return answer(null, 404);
  if (!row.saved) return answer({ saved: false, data: row.order_data, version: row.order_version }, 409);
  return answer({ saved: true, version: row.order_version });
}
