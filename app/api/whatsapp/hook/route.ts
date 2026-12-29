// Where Meta says "a WhatsApp message has just arrived for Order Inbox's number". Anyone can call this, so a
// message is taken in only when Meta signed it with the app's own secret. The answer says nothing about what
// was in it.
import { after } from "next/server";
import { signed, takeIn, waTick, waConfig } from "@/lib/inbound/whatsapp";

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
  // Said in the server's own log, with nothing secret in it: whether Meta's check arrived and why it passed or not.
  console.log(
    `whatsapp check: ${ok ? "passed" : "refused"} mode=${asked.get("hub.mode") === "subscribe"} word=${asked.get("hub.verify_token") === config.verify} challenge=${challenge.length} from=${(request.headers.get("user-agent") ?? "").slice(0, 60)}`,
  );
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
  // Answered at once, as Meta asks. The work goes on after the answer: a message waits a few seconds for
  // anything forwarded with it, which is longer than Meta should be kept waiting. What could not be finished
  // stays in the database and is picked up with the phone's next message.
  after(async () => {
    try {
      const took = await takeIn(raw, config);
      await waTick(config);
      if (took.includes("again"))
        console.warn(`whatsapp: ${took.filter((t) => t === "again").length} left waiting`);
    } catch {
      console.warn("whatsapp: a notification could not be taken in");
    }
  });
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
