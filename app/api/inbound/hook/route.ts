// Where Resend says "an email has just arrived". Anyone can call this, so nothing it is sent is believed: all it
// does is make the app look at the mailbox itself, at most about once a second. The answer says only whether a
// look happened and how many orders it made.
import { after } from "next/server";
import { sweepSoon } from "@/lib/inbound/sweep";
import { waConfig, waTick } from "@/lib/inbound/whatsapp";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const answer = async (hint: string | null, request: Request) => {
  // The same nudge looks after WhatsApp drafts left alone: at most once a minute, after this is answered.
  const wa = waConfig();
  if (wa) after(() => waTick(wa).catch(() => 0));
  const did = await sweepSoon(hint, request.headers.get("x-vercel-oidc-token"));
  // Not set up here (the open sample): nothing to do, and nothing for Resend to try again. A look that failed
  // is worth another try, which Resend makes by itself on anything but a 2xx.
  const status = did.ok || did.why === "off" ? 200 : 503;
  return Response.json(did, { status, headers: { "Cache-Control": "no-store" } });
};

export async function POST(request: Request) {
  // The one thing taken from what was sent: which email to wait a moment for, if the mailbox doesn't show it yet.
  let hint: string | null = null;
  try {
    const text = await request.text();
    if (text.length <= 20_000) {
      const id: unknown = JSON.parse(text)?.data?.email_id;
      if (typeof id === "string" && /^[\w-]{1,80}$/.test(id)) hint = id;
    }
  } catch {
    // No hint, then.
  }
  return answer(hint, request);
}

export async function GET(request: Request) {
  return answer(null, request);
}
