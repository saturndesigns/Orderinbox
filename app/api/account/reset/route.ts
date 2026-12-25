// "I forgot my password". Takes an address and, if it has an account, emails it a link to choose a new
// password. The answer is the same whatever the address: this never says whether an account exists. The proof
// that opens the account is made by the database's side and goes into the email only; the browser that asked
// never sees it.
import { after } from "next/server";
import { identity } from "@/lib/inbound/sweep";
import { sendReset } from "@/lib/mail";
import { answer, sent } from "@/lib/supabase/api";
import { supabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

const EMAIL = /^[^@\s<>]{1,64}@[^@\s<>]{3,190}$/;

export async function POST(request: Request) {
  const config = supabaseConfig();
  if (!config) return answer(null, 404);
  const body = await sent(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!body || !EMAIL.test(email)) return answer({ ok: false }, 400);
  const el = body.lang === "el";
  const origin = new URL(request.url).origin;
  const given = request.headers.get("x-vercel-oidc-token");
  // The work is done after the answer has gone, so how long it takes says nothing about the address either.
  after(async () => {
    try {
      const token = await identity(given);
      if (!token) return console.warn("password reset: no identity token");
      const res = await fetch(`${config.url}/functions/v1/account`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: config.key, "x-vercel-oidc": token },
        body: JSON.stringify({ do: "reset", email }),
        signal: AbortSignal.timeout(12_000),
      });
      const got = (await res.json().catch(() => null)) as {
        ok?: boolean;
        proof?: unknown;
        why?: unknown;
      } | null;
      if (!got?.ok)
        return console.warn(
          `password reset: refused (${typeof got?.why === "string" && /^[a-z-]{1,24}$/.test(got.why) ? got.why : res.status})`,
        );
      // No account at that address, or too many asks for it: nothing is sent, and nothing is said.
      if (typeof got.proof !== "string" || !/^[\w-]{16,200}$/.test(got.proof)) return;
      const link = `${origin}${el ? "/el/app" : "/app"}/new-password?token=${got.proof}`;
      if (!(await sendReset(email, link, el ? "el" : "en"))) console.warn("password reset: email not sent");
    } catch {
      console.warn("password reset: could not be done");
    }
  });
  return answer({ ok: true });
}
