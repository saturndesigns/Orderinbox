// A demo company's desk: the sample's orders moved to today, so they sit beside the real orders that land while
// the product is being shown. The sample describes one morning up to 08:56; here that morning ends now, whatever
// the time is, and its earlier days end yesterday.
import { NOW, waited, type Order, type Sample } from "@/lib/app/data";

const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const clock = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** The sample as it would look had its morning been this one: `now` is the desk's time, "2026-12-26T15:10". */
export function sampleAt(sample: Sample, now: string): Pick<Sample, "orders" | "history"> {
  const today = now.slice(0, 10);
  const days = Math.round((Date.parse(today) - Date.parse(NOW.slice(0, 10))) / 86_400_000);
  const by = minutes(now.slice(11)) - minutes(NOW.slice(11));
  const last = minutes(now.slice(11));
  const day = (date: string) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
  // Early in the day the sample's morning does not fit before now. Moved as it is, everything would land on
  // 00:00, so it is squeezed into the time since midnight instead, keeping its order.
  const span = minutes(NOW.slice(11));
  const time = (hhmm: string) =>
    by < 0
      ? clock(Math.min(last, Math.round((minutes(hhmm) * last) / span)))
      : clock(Math.min(last, minutes(hhmm) + by));
  return {
    orders: sample.orders.map((o): Order => {
      const received = time(o.received);
      return {
        ...o,
        day: today,
        received,
        delivery: `${day(o.delivery.slice(0, 10))}${o.delivery.slice(10)}`,
        ...(o.sentAt
          ? {
              // Never before it came in, and how long it waited stays what the sample says.
              sentAt: `${today}T${clock(Math.max(minutes(received), minutes(time(o.sentAt.slice(11)))))}`,
              waitMin: waited(o),
            }
          : {}),
      };
    }),
    history: sample.history.map((o): Order => ({
      ...o,
      delivery: `${day(o.delivery.slice(0, 10))}${o.delivery.slice(10)}`,
      sentAt: `${day(o.sentAt!.slice(0, 10))}${o.sentAt!.slice(10)}`,
    })),
  };
}
