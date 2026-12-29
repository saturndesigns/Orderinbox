// Linking a person's WhatsApp to their account. This lists the phones a person has linked, hands them a fresh
// code to send from their phone (the code is the proof the phone is theirs), and unlinks a phone.
import { createHash, randomInt } from "node:crypto";
import {
  CODE_LETTERS,
  WA_NUMBER,
  WA_NUMBER_SHOWN,
  WA_SENDER,
  waConfig,
  waSender,
} from "@/lib/inbound/whatsapp";
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const off = { on: false, number: "", phones: [] as string[] };

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer(off);
  if ("out" in who) return answer(off, 401);
  if (!waConfig()) return answer(off);
  const { data, error } = await who.supabase
    .from("senders")
    .select("email")
    .eq("supplier_id", who.supplier)
    .eq("user_id", who.user)
    .like("email", "wa-%@in.useorderinbox.com")
    .not("confirmed_at", "is", null)
    .order("created_at");
  if (error) return answer({ on: true, number: WA_NUMBER_SHOWN, phones: [] }, 502);
  const phones = (data ?? []).flatMap((s) => WA_SENDER.exec(String(s.email))?.[1] ?? []);
  return answer({ on: true, number: WA_NUMBER_SHOWN, phones });
}

/** A fresh code, good for a day, and the link that opens the chat with it already written. */
export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  if (!waConfig() || !(await sent(request))) return answer(null, 400);
  let code = "OI";
  for (let i = 0; i < 8; i++) code += CODE_LETTERS[randomInt(CODE_LETTERS.length)];
  const { error } = await who.supabase.rpc("request_wa_link", {
    p_supplier: who.supplier,
    p_token_hash: createHash("sha256").update(code).digest("hex"),
  });
  if (error) return answer(null, error.code === "42501" ? 403 : 502);
  return answer({ code, link: `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(code)}` });
}

export async function DELETE(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const phone = typeof body?.phone === "string" ? body.phone : "";
  if (!/^[0-9]{7,15}$/.test(phone)) return answer(null, 400);
  const { error } = await who.supabase.rpc("remove_alias", {
    p_supplier: who.supplier,
    p_email: waSender(phone),
  });
  return error ? answer(null, error.code === "42501" ? 403 : 502) : answer({ ok: true });
}
