// Reads an order a person has typed in at the desk ("Write it out") with the same language model that reads
// order emails. Only for someone signed in to a company. It answers with no lines when there is no model, or it
// gave no answer, and the screen then reads the words by its own rules.
import { readWithModel } from "@/lib/inbound/model";
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer({ lines: null });
  if ("out" in who) return answer({ lines: null }, 401);
  const body = await sent(request);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!body || !text || text.length > 4000) return answer({ lines: null }, 400);
  return answer({ lines: await readWithModel(text) });
}
