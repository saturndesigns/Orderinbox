// Where Meta says "a WhatsApp message has just arrived for Order Inbox's number". Anyone can call this, so a
// message is taken in only when Meta signed it with the app's own secret. The answer says nothing about what
// was in it: only whether it was taken, so Meta knows whether to send it again.
import { signed, takeIn, waConfig } from "@/lib/inbound/whatsapp";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const plain = (text: string, status: number) =>
  new Response(text, { status, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });

/** Meta's one-time check that this address is the app's: it sends a word only the app knows and expects its own back. */
export async function GET(request: Request) {
  const config = waConfig();
  if (!config) return plain("", 404);
  const asked = new URL(request.url).searchParams;
  const challenge = asked.get("hub.challenge") ?? "";
  const ok =
    asked.get("hub.mode") === "subscribe" &&
    asked.get("hub.verify_token") === config.verify &&
    /^[\w-]{1,200}$/.test(challenge);
  return ok ? plain(challenge, 200) : plain("", 403);
}

export async function POST(request: Request) {
  const config = waConfig();
  if (!config) return plain("", 404);
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return plain("", 400);
  }
  if (!signed(raw, request.headers.get("x-hub-signature-256"), config.secret)) return plain("", 401);
  const took = await takeIn(raw, config);
  // Something could not be reached this time: anything but a 2xx and Meta sends the notification again.
  return Response.json(
    { ok: !took.includes("again"), took: took.length },
    { status: took.includes("again") ? 503 : 200, headers: { "Cache-Control": "no-store" } },
  );
}
