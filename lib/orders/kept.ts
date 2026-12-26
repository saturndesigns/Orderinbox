import "server-only";
// Reads a company's saved orders as the app shows them. Used by the page, which sends them along with itself so
// the screen does not have to ask again, and by the orders route, which the open app asks every few seconds.
import { deskTimeOf } from "@/lib/app/clock";
import { NOW } from "@/lib/app/data";
import { KEPT_LINK, type KeptOrder } from "@/lib/app/keep";
import type { createSupabaseServer } from "@/lib/supabase/server";

type Server = NonNullable<Awaited<ReturnType<typeof createSupabaseServer>>>;
type Row = KeptOrder & { created_at: string; updated_at: string };

/** The rows as the database has them, or null when they could not be read. */
export async function keptRows(supabase: Server, supplier: string): Promise<Row[] | null> {
  const { data, error } = await supabase
    .from("orders")
    .select("number, data, version, created_at, updated_at")
    .eq("supplier_id", supplier)
    .not("data", "is", null)
    .order("updated_at", { ascending: false })
    .limit(500);
  return error ? null : ((data ?? []) as Row[]);
}

/** The rows as the app shows them: dated, and without the link to a file that is due to be removed. */
export const shownOrders = (rows: Row[]): KeptOrder[] =>
  rows.map(({ created_at, updated_at, ...row }) =>
    dated(fileToRemove(row.data) ? { ...row, data: withoutFile(row.data) } : row, created_at, updated_at),
  );

const KEPT_FOR = 30 * 86_400_000;
/** The stored file of an order discarded more than 30 days ago, or null when there is nothing to remove. */
export function fileToRemove(order: KeptOrder["data"]): string | null {
  const href = order.attachment?.href;
  const at = Date.parse(order.discarded?.at ?? "");
  if (!href || !href.startsWith(KEPT_LINK) || !(Date.now() - at > KEPT_FOR)) return null;
  const key = new URLSearchParams(href.slice(KEPT_LINK.length)).get("key") ?? "";
  return /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.[a-z0-9]{1,5}$/.test(key) ? key : null;
}
/** The order with its file marked as removed: the name stays, the link goes. */
export function withoutFile(order: KeptOrder["data"]): KeptOrder["data"] {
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
