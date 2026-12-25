// A spoken order, recorded in "Add order", comes here as sound and goes back as words. Only for someone signed
// in to a company, only from the app's own pages, and only a short recording.
import { MAX_AUDIO, transcribe } from "@/lib/inbound/voice";
import { answer, mine } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const KINDS = /^audio\/(webm|mp4|mpeg|ogg|wav|x-m4a|aac)\b/i;

export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer({ text: null }, 404);
  if ("out" in who) return answer({ text: null }, 401);
  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    try {
      if (new URL(origin).host !== host) return answer({ text: null }, 403);
    } catch {
      return answer({ text: null }, 403);
    }
  }
  const kind = KINDS.exec(request.headers.get("content-type") ?? "")?.[0].toLowerCase();
  if (!kind) return answer({ text: null }, 415);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_AUDIO) return answer({ text: null }, 413);
  const audio = new Uint8Array(await request.arrayBuffer());
  if (audio.length > MAX_AUDIO) return answer({ text: null }, 413);
  // Too short to hold a word: a tap, not an order.
  if (audio.length < 1500) return answer({ text: "" });
  const text = await transcribe(audio, kind);
  return answer({ text }, text === null ? 502 : 200);
}
