// When the signed-in person last looked at their notifications. Kept against the person, not the device, so
// what is new is the same on their phone and their desk. GET reads it; POST sets it to now.
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer({ seen: null }, 404);
  if ("out" in who) return answer({ seen: null }, 401);
  const { data, error } = await who.supabase.rpc("bell_seen", { p_mark: false });
  return error ? answer({ seen: null }, 502) : answer({ seen: data ?? null });
}

export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  if (!(await sent(request))) return answer(null, 400);
  const { data, error } = await who.supabase.rpc("bell_seen", { p_mark: true });
  return error ? answer(null, 502) : answer({ seen: data ?? null });
}
