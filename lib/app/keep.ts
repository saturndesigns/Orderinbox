// Keeping a supplier's real orders in the database: the ones read from its own order address and the ones its
// staff add by hand. The sample's orders are never kept. These are the pieces the screen and the server share.
import type { Order } from "@/lib/app/data";

/** An order as the database holds it: its number, the order itself, and how many times it has been saved. */
export type KeptOrder = { number: string; data: Order; version: number };
/** A number taken for a new order. `data` is there when the order was already made (from the same email). */
export type Claimed = { number: string; data: Order | null; version: number };

/**
 * An order as text that is the same however its fields are ordered, to tell whether two copies say the same.
 * The database does not keep the order fields were written in.
 */
export function canon(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canon).join(",")}]`;
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canon(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

/** The same order under another number. Its lines are numbered after the order, so they change with it. */
export const renumber = (order: Order, number: string): Order => ({
  ...order,
  id: number,
  lines: order.lines.map((l) => ({
    ...l,
    id: l.id.startsWith(`${order.id}-`) ? number + l.id.slice(order.id.length) : l.id,
  })),
});

/** Where a file that came with a real email is opened from. Nothing else is ever used as a link on an order. */
export const FILE_LINK = "/api/inbound/file?";
/** Where a file a person uploaded in "Add order" is opened from. */
export const KEPT_LINK = "/api/read/file?";
/** Whether a link on an order is one of the two the app itself makes. */
export const opens = (href?: unknown): href is string =>
  typeof href === "string" && (href.startsWith(FILE_LINK) || href.startsWith(KEPT_LINK));
