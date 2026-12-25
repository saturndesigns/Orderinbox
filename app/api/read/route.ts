// Reads an order a person has typed or spoken at the desk ("Write it out") with the same language model that
// reads order emails. Only for someone signed in to a company. Sent the company's customer list with the words,
// it also says who the order is for and when, where the words say. It answers with no lines when there is no
// model, or it gave no answer, and the screen then reads the words by its own rules.
import { readDeskOrder, readWithModel, type DeskCustomer } from "@/lib/inbound/model";
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

/** One line of a name: no line breaks or bars, which are what set one customer apart from the next in the list. */
const name = (v: unknown) =>
  typeof v === "string"
    ? v
        .replace(/[\s|<>]+/g, " ")
        .trim()
        .slice(0, 80)
    : "";

export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer({ lines: null });
  if ("out" in who) return answer({ lines: null }, 401);
  const body = await sent(request);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!body || !text || text.length > 4000) return answer({ lines: null }, 400);
  if (!Array.isArray(body.customers)) return answer({ lines: await readWithModel(text) });

  const customers: DeskCustomer[] = [];
  for (const c of body.customers.slice(0, 600)) {
    const code = typeof c?.code === "string" && /^[\w.-]{1,24}$/.test(c.code) ? c.code : "";
    const en = name(c?.en);
    const el = name(c?.el);
    if (code && (en || el)) customers.push({ code, en, el });
  }
  const today =
    typeof body.now === "string" && /^\d{4}-\d\d-\d\d/.test(body.now)
      ? body.now.slice(0, 10)
      : new Date().toISOString().slice(0, 10);
  const got = await readDeskOrder(text, customers, today);
  return answer({ lines: got?.lines ?? null, heading: got?.heading ?? null });
}
