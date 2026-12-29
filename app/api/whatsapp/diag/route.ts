// A one-off look at how Meta has the WhatsApp number set up: which apps the account sends its notifications to,
// and the number's own state. It reads only, shows no key, and answers only to the handshake word.
import { waConfig } from "@/lib/inbound/whatsapp";

const WABA = "1175936938384355";

export async function GET(request: Request) {
  const config = waConfig();
  const word = new URL(request.url).searchParams.get("word");
  if (!config || word !== config.verify) return new Response("", { status: 404 });
  const ask = async (path: string) => {
    try {
      const res = await fetch(`https://graph.facebook.com/v25.0/${path}`, {
        headers: { Authorization: `Bearer ${config.token}` },
        cache: "no-store",
      });
      return { status: res.status, body: await res.json().catch(() => null) };
    } catch (e) {
      return { failed: String(e) };
    }
  };
  return Response.json(
    {
      apps: await ask(`${WABA}/subscribed_apps`),
      phone: await ask(
        `${config.phoneId}?fields=display_phone_number,verified_name,status,name_status,code_verification_status,platform_type,quality_rating,account_mode,webhook_configuration,health_status`,
      ),
      account: await ask(
        `${WABA}?fields=name,account_review_status,business_verification_status,ownership_type`,
      ),
      token: await ask(`me?fields=id,name`),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
