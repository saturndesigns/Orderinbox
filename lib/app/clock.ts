// What time it is at the order desk. A real company runs on the real date and time in Greece, wherever the person
// looking or the server happens to be: "tomorrow" in an order means the supplier's tomorrow. The sample runs on the
// one morning its orders describe.
import { NOW } from "@/lib/app/data";

const ZONE = "Europe/Athens";
const parts = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** A moment as the desk's calendar and clock show it: "2026-12-26T08:53". */
export function deskTime(at: Date = new Date()): string {
  const p = Object.fromEntries(parts.formatToParts(at).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** A time a server wrote down ("2026-12-26 06:53:32.98+00"), as the desk shows it. Now, when it cannot be read. */
export function deskTimeOf(written: string | null | undefined): string {
  const at = new Date(
    String(written ?? "")
      .trim()
      .replace(" ", "T")
      .replace(/([+-]\d\d)$/, "$1:00"),
  );
  return deskTime(Number.isNaN(at.getTime()) ? new Date() : at);
}

let real = false;
/** Set by the workspace as it is drawn: the real clock for a company's own orders, the sample's morning otherwise. */
export const runOnRealTime = (on: boolean) => {
  real = on;
};
/** The moment every screen counts from: "2026-12-26T08:53". */
export const now = () => (real ? deskTime() : NOW);
/** The same as a date: "2026-12-26". */
export const todayIs = () => now().slice(0, 10);
