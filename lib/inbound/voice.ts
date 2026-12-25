// Turning a spoken order into words. The recording goes to a speech model through Vercel's AI Gateway, which
// the app reaches as itself (the short-lived identity token Vercel gives its functions), so there is no key to
// keep. The words then go into the same box a typed order does, for a person to check before anything is read.
import "server-only";
import { getVercelOidcToken } from "@vercel/oidc";

/** Tried in order: the first that answers is used. */
const MODELS = (process.env.VOICE_MODEL ?? "elevenlabs/scribe-v2,openai/gpt-4o-mini-transcribe")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
export const MAX_AUDIO = 3_000_000;

async function credential(): Promise<string | null> {
  if (process.env.AI_GATEWAY_API_KEY) return process.env.AI_GATEWAY_API_KEY;
  try {
    const token = await getVercelOidcToken();
    if (token) return token;
  } catch {
    // Not on Vercel.
  }
  return process.env.VERCEL_OIDC_TOKEN || null;
}

// A ceiling on how often one running copy of the app asks, so a fault cannot run up a bill.
const asked: number[] = [];
const within = () => {
  const now = Date.now();
  while (asked.length > 0 && now - asked[0] > 600_000) asked.shift();
  if (asked.length >= 60) return false;
  asked.push(now);
  return true;
};

/** The words in a recording, or null when no speech model gave an answer. */
export async function transcribe(audio: Uint8Array, mediaType: string): Promise<string | null> {
  const token = await credential();
  if (!token || !within()) return null;
  const body = JSON.stringify({ audio: Buffer.from(audio).toString("base64"), mediaType });
  for (const model of MODELS) {
    try {
      const res = await fetch(
        `${process.env.AI_GATEWAY_BASE_URL ?? "https://ai-gateway.vercel.sh"}/v4/ai/transcription-model`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "ai-gateway-protocol-version": "0.0.1",
            "ai-transcription-model-specification-version": "4",
            "ai-model-id": model,
            "Content-Type": "application/json",
          },
          body,
          signal: AbortSignal.timeout(25_000),
        },
      );
      if (!res.ok) {
        // Said in the server's own log, with nothing from the recording.
        console.warn(`voice: ${model} answered ${res.status}`);
        continue;
      }
      const got: unknown = await res.json();
      const text = (got as { text?: unknown })?.text;
      if (typeof text === "string") return text.trim().slice(0, 4000);
    } catch {
      console.warn(`voice: ${model} gave no answer in time`);
    }
  }
  return null;
}
