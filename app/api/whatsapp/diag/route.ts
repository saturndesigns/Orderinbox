// A one-off look at how Meta has the WhatsApp number set up: which apps the account sends its notifications to,
// and the number's own state. It reads only, shows no key, and answers only to the handshake word.
import { waConfig } from "@/lib/inbound/whatsapp";

const WABA = "1175936938384355";
const MESSAGING = "1703102974635748";

export async function GET(request: Request) {
  const config = waConfig();
  const word = new URL(request.url).searchParams.get("word");
  if (!config || word !== config.verify) return new Response("", { status: 404 });
  const ask = async (path: string) => {
    try {
      const res = await fetch(`https://graph.facebook.com/v27.0/${path}`, {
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
      apps: await ask(`${MESSAGING}/subscribed_apps`),
      messaging: await ask(`${MESSAGING}?fields=id,name`),
      numbers: await ask(`${MESSAGING}/phone_numbers?fields=id,display_phone_number,status`),
      whatsapp: await ask(`${WABA}?fields=id,name`),
      assigned: await ask(`${MESSAGING}/assigned_users?business=442592814531615`),
      token: await ask(`me?fields=id,name`),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
