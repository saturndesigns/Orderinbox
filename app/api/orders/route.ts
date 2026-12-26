// A supplier's real orders, kept in the database. The app reads them when it opens, takes a number for each new
// one, and saves an order whenever a person changes it. The database checks who may do what (only people of the
// company, and not those who can only look) and refuses a save made on top of an old copy of the order.
import { deskTimeOf } from "@/lib/app/clock";
import { NOW } from "@/lib/app/data";
import { after } from "next/server";
import { KEPT_LINK, opens, type Claimed, type KeptOrder } from "@/lib/app/keep";
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const NUMBER = /^ORD-\d{4,9}$/;

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer({ on: false, orders: [] });
  if ("out" in who) return answer({ on: false, orders: [] }, 401);
  const { data, error } = await who.supabase
    .from("orders")
    .select("number, data, version, created_at, updated_at")
    .eq("supplier_id", who.supplier)
    .not("data", "is", null)
    .order("updated_at", { ascending: false })
    .limit(500);
  if (error) return answer({ on: true, orders: [] }, 502);
  // A file a person uploaded is kept while its order can still be restored: for 30 days after the order was
  // discarded. After that the file is removed for good and the order says so. The database allows the removal
  // only for such a file, and only to people who handle the company's orders.
  const old = (data ?? []).filter((row) => fileToRemove(row.data) !== null);
  if (old.length > 0)
    after(async () => {
      for (const row of old.slice(0, 5)) {
        const key = fileToRemove(row.data);
        if (!key) continue;
        const { data: removed, error: failed } = await who.supabase.storage.from("order-files").remove([key]);
        // Nothing removed and nothing wrong means this person may not remove it: left for someone who may.
        if (failed || !removed || removed.length === 0) continue;
        await who.supabase.rpc("save_order", {
          p_supplier: who.supplier,
          p_number: row.number,
          p_data: withoutFile(row.data),
          p_version: row.version,
        });
      }
    });
  return answer({
    on: true,
    orders: (data ?? []).map(({ created_at, updated_at, ...row }) =>
      dated(fileToRemove(row.data) ? { ...row, data: withoutFile(row.data) } : row, created_at, updated_at),
    ),
  });
}

const KEPT_FOR = 30 * 86_400_000;
/** The stored file of an order discarded more than 30 days ago, or null when there is nothing to remove. */
function fileToRemove(order: KeptOrder["data"]): string | null {
  const href = order.attachment?.href;
  const at = Date.parse(order.discarded?.at ?? "");
  if (!href || !href.startsWith(KEPT_LINK) || !(Date.now() - at > KEPT_FOR)) return null;
  const key = new URLSearchParams(href.slice(KEPT_LINK.length)).get("key") ?? "";
  return /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.[a-z0-9]{1,5}$/.test(key) ? key : null;
}
/** The order with its file marked as removed: the name stays, the link goes. */
function withoutFile(order: KeptOrder["data"]): KeptOrder["data"] {
  if (!order.attachment) return order;
  const { href: _gone, ...rest } = order.attachment;
  return { ...order, attachment: { ...rest, removed: true } };
}

/**
 * Orders made before real dates were kept all say the sample's morning. They are shown by when they were really
 * taken into the database, and, once sent, last changed. Nothing is rewritten unless someone changes the order.
 */
function dated(row: KeptOrder, made: string, changed: string): KeptOrder {
  if (row.data.day) return row;
  const came = deskTimeOf(made);
  return {
    ...row,
    data: {
      ...row.data,
      day: came.slice(0, 10),
      received: came.slice(11),
      ...(row.data.sentAt === NOW ? { sentAt: deskTimeOf(changed) } : {}),
    },
  };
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
    if (!opens(file.href)) delete file.href;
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
