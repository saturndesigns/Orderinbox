// Making orders the moment an email lands, with nobody at a screen. Resend tells the app an email has arrived;
// the app then looks at the mailbox itself (what Resend said is only a nudge, never believed), asks the database
// which of the emails are from a company's own people and not yet orders, reads those and saves them.
//
// The app holds no database password for this. It proves who it is with the short-lived identity token Vercel
// gives each of its functions, and a small function on the database's side checks that token before writing.
import "server-only";
import { getVercelOidcToken } from "@vercel/oidc";
import { Resend } from "resend";
import { PRODUCTS, sample, type Order } from "@/lib/app/data";
import { orderFromEmail } from "@/lib/app/logic";
import { cameIn, deskFor, readEmail, type Listed } from "@/lib/inbound/read";
import { supabaseConfig } from "@/lib/supabase/config";

/** What a sweep did. `why` names the reason it did nothing: never anything from an email. */
export type Swept = {
  ok: boolean;
  made: number;
  why?: "off" | "identity" | "mailbox" | "database";
  /** The database side's own one-word reason, when it gave one. */
  detail?: string;
};

const ORDER_ADDRESS = /^([a-z0-9][a-z0-9-]{0,62})@in\.useorderinbox\.com$/;
const addressOf = (from: string) =>
  (/<([^<>]+)>/.exec(from)?.[1] ?? from)
    .trim()
    .toLowerCase()
    .replace(/^mailto:/, "");
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** The token that says "this is the Order Inbox app on Vercel". Null anywhere else. */
export async function identity(given: string | null): Promise<string | null> {
  if (given) return given;
  try {
    const token = await getVercelOidcToken();
    if (token) return token;
  } catch {
    // Not on Vercel, or the project has identity tokens switched off.
  }
  return process.env.VERCEL_OIDC_TOKEN || null;
}

type Take = { supplier_id: string; email_id: string; order_number: string };

async function ask(
  url: string,
  key: string,
  token: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; take?: Take[]; saved?: number; why?: unknown } | null> {
  try {
    const res = await fetch(`${url}/functions/v1/inbox`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, "x-vercel-oidc": token },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12_000),
    });
    return (await res.json()) as { ok: boolean };
  } catch {
    return null;
  }
}

/** The one word the database side gave for refusing, and only if it is a plain word. */
const word = (got: { why?: unknown } | null) =>
  typeof got?.why === "string" && /^[a-z-]{1,24}$/.test(got.why) ? { detail: got.why } : {};

/** The mailbox as it was at the last full look that left nothing waiting, on this running copy of the app. */
let settled: { mark: string; at: number } | null = null;

async function sweep(hint: string | null, given: string | null): Promise<Swept> {
  const key = process.env.RESEND_API_KEY;
  const config = supabaseConfig();
  if (!key || !config) return { ok: false, made: 0, why: "off" };
  const token = await identity(given);
  if (!token) return { ok: false, made: 0, why: "identity" };

  const resend = new Resend(key);
  let list = await resend.emails.receiving.list({ limit: 50 });
  if (list.error || !list.data) return { ok: false, made: 0, why: "mailbox" };
  // Resend can say an email has arrived a moment before it shows in the list.
  if (hint && !list.data.data.some((e) => e.id === hint)) {
    await wait(1500);
    const again = await resend.emails.receiving.list({ limit: 50 });
    if (!again.error && again.data) list = again;
  }

  // Oldest first, so the numbers follow the order the emails came in. Only mail sent to an order address.
  const here: { slug: string; id: string; from: string; e: Listed }[] = [];
  for (const e of [...list.data!.data].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const slugs = new Set<string>();
    for (const a of [...(e.to ?? []), ...(e.received_for ?? [])]) {
      const slug = ORDER_ADDRESS.exec(addressOf(a))?.[1];
      if (slug) slugs.add(slug);
    }
    for (const slug of slugs) here.push({ slug, id: e.id, from: addressOf(e.from), e });
  }
  if (here.length === 0) return { ok: true, made: 0 };

  // Looked at on a timer every few seconds, the mailbox is nearly always exactly as it was. When the last full
  // look left nothing waiting and the same emails are there, the database is not asked again, except once a
  // minute, which is how an email from a sender allowed since then gets picked up.
  const mark = here.map((h) => `${h.slug}/${h.id}`).join(" ");
  if (!hint && settled && settled.mark === mark && Date.now() - settled.at < 60_000)
    return { ok: true, made: 0 };
  settled = null;

  const asked = await ask(config.url, config.key, token, {
    do: "claim",
    emails: here.map(({ slug, id, from }) => ({ slug, id, from })),
  });
  if (!asked?.ok || !Array.isArray(asked.take))
    return { ok: false, made: 0, why: "database", ...word(asked) };

  // Whose address or linked phone each email came from, so the order can say who brought it in. Not knowing is
  // no reason to hold an order back.
  const broughtBy = new Map<string, string>();
  for (const supplier of new Set(asked.take.map((t) => t.supplier_id))) {
    const emails = asked.take
      .filter((t) => t.supplier_id === supplier)
      .flatMap((t) => here.find((h) => h.id === t.email_id)?.from ?? []);
    try {
      const res = await fetch(`${config.url}/functions/v1/whatsapp`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: config.key, "x-vercel-oidc": token },
        body: JSON.stringify({ do: "names", supplier, emails }),
        signal: AbortSignal.timeout(8000),
      });
      const got = (await res.json()) as { ok?: boolean; names?: Record<string, unknown> };
      if (got.ok && got.names)
        for (const [email, name] of Object.entries(got.names))
          if (typeof name === "string" && name.trim())
            broughtBy.set(`${supplier}/${email}`, name.trim().slice(0, 80));
    } catch {
      // Left unsaid.
    }
  }

  // Read the same way a screen reads them, so an order is the same whoever makes it.
  const customers = sample("medium").customers;
  const orders: { supplier: string; number: string; data: Order }[] = [];
  for (const t of asked.take) {
    const item = here.find((h) => h.id === t.email_id);
    if (!item) continue;
    const read = await readEmail(resend, item.e, { model: true, desk: deskFor(item.e) });
    // A file that would not come this time: left for the next look, when it may.
    if (!read || read.again) continue;
    orders.push({
      supplier: t.supplier_id,
      number: t.order_number,
      data: {
        ...orderFromEmail(read.email, customers, PRODUCTS, cameIn(read.email.at), t.order_number),
        ...(broughtBy.has(`${t.supplier_id}/${item.from}`)
          ? { by: broughtBy.get(`${t.supplier_id}/${item.from}`) }
          : {}),
      },
    });
  }
  let made = 0;
  // A few at a time, so one request never carries more than the database's side will take.
  for (let i = 0; i < orders.length; i += 3) {
    const saved = await ask(config.url, config.key, token, { do: "save", orders: orders.slice(i, i + 3) });
    if (!saved?.ok) return { ok: false, made, why: "database", ...word(saved) };
    made += Number(saved.saved ?? 0);
  }
  // Nothing was put off for the next look: the mailbox as it stands is dealt with.
  if (orders.length === asked.take.length) settled = { mark, at: Date.now() };
  return { ok: true, made };
}

let running: Promise<Swept> | null = null;
let next: Promise<Swept> | null = null;
let endedAt = 0;

/**
 * One sweep at a time. A nudge that comes while one is running waits for it and then runs one more, shared by
 * every nudge that came in the meantime, so a burst of emails costs two looks at the mailbox, not twenty.
 */
export function sweepSoon(hint: string | null, given: string | null): Promise<Swept> {
  const start = async () => {
    const since = Date.now() - endedAt;
    if (since < 800) await wait(800 - since);
    try {
      return await sweep(hint, given);
    } catch {
      return { ok: false, made: 0, why: "mailbox" as const };
    } finally {
      endedAt = Date.now();
    }
  };
  if (!running) {
    running = start().finally(() => (running = null));
    return running;
  }
  next ??= running.then(() => {
    next = null;
    running = start().finally(() => (running = null));
    return running;
  });
  return next;
}
