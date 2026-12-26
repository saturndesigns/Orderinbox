// What the bell lists: things that happened, newest first. Each is worked out from the orders and the held
// emails themselves, so the list is never out of step with them and nothing extra has to be kept.
import { deskTimeOf } from "@/lib/app/clock";
import type { Order } from "@/lib/app/data";
import type { HeldEmail } from "@/lib/inbound/email";
import { cameOn } from "@/lib/app/logic";

export type FeedItem =
  /** One order arrived. */
  | { kind: "new"; id: string; at: string; order: Order }
  /** Several arrived together by the same channel: one row for them all. */
  | { kind: "many"; id: string; at: string; orders: Order[] }
  /** An order not yet sent whose delivery time has passed. */
  | { kind: "overdue"; id: string; at: string; order: Order }
  /** A colleague sent orders to the ERP. */
  | { kind: "sent"; id: string; at: string; by: string; orders: Order[] }
  /** A colleague discarded an order. */
  | { kind: "discarded"; id: string; at: string; by: string; order: Order }
  /** An email from a sender who is not on the team, waiting on the Email page. */
  | { kind: "held"; id: string; at: string; email: HeldEmail };

/** How far back the bell goes. */
const DAYS = 30;
/** This many orders arriving in one minute by one channel are told as one. */
const TOGETHER = 3;

const daysBefore = (now: string, n: number) =>
  new Date(Date.parse(`${now.slice(0, 10)}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);

/**
 * The feed at `now` (desk time, "2026-12-26T10:30"). `me` is the signed-in person's name in both languages:
 * what they did themselves is not news to them.
 */
export function feedOf(orders: Order[], held: HeldEmail[], now: string, me: string[]): FeedItem[] {
  const since = daysBefore(now, DAYS);
  const items: FeedItem[] = [];
  const mine = (name: string) => me.includes(name);

  // Arrivals, with those of one minute and channel gathered.
  const arrived = new Map<string, Order[]>();
  for (const o of orders) {
    const at = `${cameOn(o)}T${o.received}`;
    if (at > now || at.slice(0, 10) < since) continue;
    const key = `${at}/${o.source}`;
    arrived.set(key, [...(arrived.get(key) ?? []), o]);
  }
  for (const [key, group] of arrived) {
    const at = key.slice(0, 16);
    if (group.length >= TOGETHER) items.push({ kind: "many", id: `many/${key}`, at, orders: group });
    else for (const order of group) items.push({ kind: "new", id: `new/${order.id}`, at, order });
  }

  // Sends by a colleague, gathered by who and when.
  const sends = new Map<string, Order[]>();
  for (const o of orders) {
    if (!o.sent || !o.sentAt || !o.approvedBy || o.sentAt > now || o.sentAt.slice(0, 10) < since) continue;
    if (mine(o.approvedBy.en) || mine(o.approvedBy.el)) continue;
    const key = `${o.sentAt}/${o.approvedBy.en}`;
    sends.set(key, [...(sends.get(key) ?? []), o]);
  }
  for (const [key, group] of sends)
    items.push({ kind: "sent", id: `sent/${key}`, at: key.slice(0, 16), by: key.slice(17), orders: group });

  for (const o of orders) {
    if (o.discarded && !mine(o.discarded.by)) {
      const at = deskTimeOf(o.discarded.at);
      if (at <= now && at.slice(0, 10) >= since)
        items.push({ kind: "discarded", id: `discarded/${o.id}`, at, by: o.discarded.by, order: o });
    }
    if (!o.sent && !o.discarded && o.delivery < now && o.delivery.slice(0, 10) >= since)
      items.push({ kind: "overdue", id: `overdue/${o.id}`, at: o.delivery, order: o });
  }

  for (const email of held) {
    const at = deskTimeOf(email.at);
    if (at.slice(0, 10) >= since) items.push({ kind: "held", id: `held/${email.id}`, at, email });
  }
  // Newest first; among things of one minute, what needs a person before what does not.
  const weight = { held: 0, overdue: 1, new: 2, many: 3, discarded: 4, sent: 5 } as const;
  return items.sort((a, b) => b.at.localeCompare(a.at) || weight[a.kind] - weight[b.kind]);
}

/** Whether an item is newer than the person's last look. `seen` is desk time to the minute, or null for never. */
export const isUnread = (item: FeedItem, seen: string | null, read: Set<string>) =>
  seen !== null && !read.has(item.id) && item.at >= seen;

/**
 * The kinds of notification a person can turn off. "ready" is not a kind of its own: with it off, a new order
 * is told only when it needs a person (review or not found).
 */
export const BELL_KINDS = ["new", "ready", "overdue", "sent", "discarded", "held"] as const;
export type BellKind = (typeof BELL_KINDS)[number];

/** Whether an item is one this person wants, given the kinds they turned off and what counts as needing them. */
export function wanted(item: FeedItem, off: BellKind[], needs: (o: Order) => boolean): boolean {
  if (item.kind === "new") return !off.includes("new") && (!off.includes("ready") || needs(item.order));
  if (item.kind === "many")
    return !off.includes("new") && (!off.includes("ready") || item.orders.some(needs));
  return !off.includes(item.kind);
}
