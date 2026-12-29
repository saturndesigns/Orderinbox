// The addresses a person forwards orders from, beyond the one they log in with. Each is theirs alone, and counts
// only after they click a link emailed to it. This lists a person's own, starts the linking of a new one, and
// removes one.
import { createHash, randomBytes } from "node:crypto";
import { sendAddressLink } from "@/lib/mail";
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const EMAIL = /^[^@\s<>]{1,64}@[^@\s<>]{3,190}$/;

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer({ on: false, login: "", addresses: [] });
  if ("out" in who) return answer({ on: false, login: "", addresses: [] }, 401);
  const { data, error } = await who.supabase
    .from("senders")
    .select("email, confirmed_at")
    .eq("supplier_id", who.supplier)
    .eq("user_id", who.user)
    // A linked WhatsApp phone is kept the same way, and is shown on its own page.
    .not("email", "like", "wa-%@in.useorderinbox.com")
    .order("created_at");
  if (error) return answer({ on: true, login: who.email, addresses: [] }, 502);
  return answer({
    on: true,
    login: who.email,
    addresses: (data ?? []).map((a) => ({ email: String(a.email), confirmed: a.confirmed_at !== null })),
  });
}

/** Starts linking an address: keeps the fingerprint of a new secret and emails the address a link carrying it. */
export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  // Order Inbox's own addresses are never a person's: a phone is linked with its code, not with an email.
  if (!body || !EMAIL.test(email) || /@(in\.)?useorderinbox\.com$/.test(email))
    return answer({ result: "bad" }, 400);
  const el = body.lang === "el";
  const token = randomBytes(32).toString("base64url");
  const { data, error } = await who.supabase.rpc("request_alias", {
    p_supplier: who.supplier,
    p_email: email,
    p_token_hash: createHash("sha256").update(token).digest("hex"),
  });
  if (error) return answer({ result: "fail" }, error.code === "42501" ? 403 : 502);
  if (data !== "sent") return answer({ result: String(data) });
  const link = `${new URL(request.url).origin}${el ? "/el/app" : "/app"}/linked?token=${token}`;
  if (await sendAddressLink(email, link, who.company, el ? "el" : "en")) return answer({ result: "sent" });
  // The email did not go: the address is not left waiting for a link that never arrived.
  await who.supabase.rpc("remove_alias", { p_supplier: who.supplier, p_email: email });
  return answer({ result: "fail" }, 502);
}

export async function DELETE(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email)) return answer(null, 400);
  const { error } = await who.supabase.rpc("remove_alias", { p_supplier: who.supplier, p_email: email });
  return error ? answer(null, error.code === "42501" ? 403 : 502) : answer({ ok: true });
}
