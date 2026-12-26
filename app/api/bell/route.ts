// The signed-in person's notifications: when they last looked, and which kinds they have turned off. Kept
// against the person, not the device, so their phone and their desk agree. GET reads both. POST with no `off`
// sets "last looked" to now; POST with `off` (kinds joined by commas, or empty for none) saves the choices.
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const KINDS = ["new", "ready", "overdue", "sent", "discarded", "held"];

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer({ seen: null, off: [] }, 404);
  if ("out" in who) return answer({ seen: null, off: [] }, 401);
  const [seen, off] = await Promise.all([
    who.supabase.rpc("bell_seen", { p_mark: false }),
    who.supabase.rpc("bell_off", {}),
  ]);
  if (seen.error) return answer({ seen: null, off: [] }, 502);
  return answer({ seen: seen.data ?? null, off: Array.isArray(off.data) ? off.data : [] });
}

export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  if (!body) return answer(null, 400);
  if (typeof body.off === "string") {
    const off = body.off.split(",").filter((k) => KINDS.includes(k));
    const { data, error } = await who.supabase.rpc("bell_off", { p_off: off });
    return error ? answer(null, 502) : answer({ off: Array.isArray(data) ? data : off });
  }
  const { data, error } = await who.supabase.rpc("bell_seen", { p_mark: true });
  return error ? answer(null, 502) : answer({ seen: data ?? null });
}
