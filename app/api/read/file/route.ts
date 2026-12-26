// Reads a file a person has chosen in "Add order": a spreadsheet's rows, the items in a photo or PDF of an
// order, or the words of a voice note and the items in them. Only for someone signed in to a company, only from
// the app's own pages. A file that gave an order is kept, privately, under the company it belongs to, so it can
// be opened again from the order; the same address, asked for a kept file, hands it back to that company's people.
import { isPdf, MAX_SOUND, mediaKind, shrink, soundType } from "@/lib/inbound/media";
import {
  deskCustomers,
  deskToday,
  modelOn,
  readDeskOrder,
  readWithModel,
  type DeskCustomer,
} from "@/lib/inbound/model";
import { passOn } from "@/lib/inbound/pass";
import { readSheet, sheetKind } from "@/lib/inbound/sheet";
import { transcribe } from "@/lib/inbound/voice";
import { answer, mine } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** A little under what a request to the server may carry. */
const MOST = 4_300_000;
const BUCKET = "order-files";

type Mine = Exclude<Awaited<ReturnType<typeof mine>>, { off: true } | { out: true }>;

/**
 * Keeps the file under the company's id, with a name of its own making: the customer's name for it is only ever
 * shown, never used as a place. Null when it could not be kept; the order is made all the same.
 */
async function keep(who: Mine, bytes: Uint8Array, name: string, type: string): Promise<string | null> {
  const ext = /\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toLowerCase() ?? "bin";
  const key = `${who.supplier}/${crypto.randomUUID()}.${ext}`;
  try {
    const put = await who.supabase.storage
      .from(BUCKET)
      .upload(key, bytes, { contentType: type || "application/octet-stream", upsert: false });
    if (put.error) {
      console.warn("order file: could not be kept");
      return null;
    }
    return key;
  } catch {
    console.warn("order file: could not be kept");
    return null;
  }
}

/** A kept file, for someone in the company it belongs to. */
export async function GET(request: Request) {
  const none = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  const who = await mine();
  if ("off" in who) return none(404);
  if ("out" in who) return none(401);
  const asked = new URL(request.url).searchParams;
  const key = asked.get("key") ?? "";
  // Only a place this route itself could have made, under this person's own company.
  const fits = /^([0-9a-f-]{36})\/[0-9a-f-]{36}\.([a-z0-9]{1,5})$/.exec(key);
  if (!fits || fits[1] !== who.supplier) return none(404);
  try {
    const got = await who.supabase.storage.from(BUCKET).download(key);
    if (got.error || !got.data) return none(404);
    const name = (asked.get("name") ?? "").slice(0, 160) || `file.${fits[2]}`;
    return passOn(await got.data.arrayBuffer(), name, fits[2]);
  } catch {
    return none(404);
  }
}

export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer({ off: true }, 404);
  if ("out" in who) return answer({ problem: "broken" }, 401);
  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    try {
      if (new URL(origin).host !== host) return answer({ problem: "broken" }, 403);
    } catch {
      return answer({ problem: "broken" }, 403);
    }
  }
  let name = "file";
  let type = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  let bytes: Uint8Array;
  // Sent with the company's customer list and the day, the file is also asked who it is from and when it is wanted.
  let customers: DeskCustomer[] | null = null;
  let today = "";
  if (Number(request.headers.get("content-length") ?? 0) > MOST + 200_000)
    return answer({ problem: "size" }, 413);
  if (type === "multipart/form-data") {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!form || !(file instanceof File)) return answer({ problem: "broken" }, 400);
    name = file.name.slice(0, 160) || "file";
    type = file.type.split(";")[0].trim().toLowerCase();
    bytes = new Uint8Array(await file.arrayBuffer());
    try {
      const list = deskCustomers(JSON.parse(String(form.get("customers") ?? "[]").slice(0, 150_000)));
      if (list.length > 0) customers = list;
    } catch {
      // No list that can be read: the file is read for its items alone.
    }
    today = deskToday(form.get("now"));
  } else {
    try {
      name = decodeURIComponent(request.headers.get("x-file-name") ?? "").slice(0, 160) || "file";
    } catch {
      // A name that will not decode is not needed to read the file.
    }
    bytes = new Uint8Array(await request.arrayBuffer());
  }
  if (bytes.length > MOST) return answer({ problem: "size" }, 413);
  if (bytes.length === 0) return answer({ problem: "broken" }, 400);
  /** The items in the file, with who it is from and when where a customer list came with it. */
  const items = async (attached: Parameters<typeof readWithModel>[1]) => {
    if (!customers) return { lines: await readWithModel("", attached), heading: null };
    const got = await readDeskOrder("", customers, today, attached);
    return { lines: got?.lines ?? null, heading: got?.heading ?? null };
  };

  if (sheetKind(name, type)) {
    const read = readSheet(bytes, name, type);
    return answer(
      "rows" in read
        ? { kind: "sheet", rows: read.rows, file: await keep(who, bytes, name, type) }
        : { kind: "sheet", problem: read.problem },
    );
  }
  const kind = mediaKind(name, type);
  if (!kind) return answer({ problem: "kind" });

  if (kind === "audio") {
    if (bytes.length > MAX_SOUND) return answer({ kind, problem: "size" });
    const heard = await transcribe(bytes, soundType(name, type));
    if (heard === null) return answer({ kind, problem: "broken" });
    if (!heard) return answer({ kind, heard, lines: [] });
    // With no model, the words go back and the app's own rules read them.
    return answer({
      kind,
      heard,
      ...(await items([{ id: "file", name, heard }])),
      file: await keep(who, bytes, name, type),
    });
  }
  // Nothing but the language model can look at a picture.
  if (!modelOn()) return answer({ kind, problem: "broken" });
  const seen =
    kind === "pdf"
      ? isPdf(bytes)
        ? { mediaType: "application/pdf", data: Buffer.from(bytes).toString("base64") }
        : null
      : await shrink(bytes);
  if (!seen) return answer({ kind, problem: "broken" });
  const got = await items([{ id: "file", name, seen: { kind, name, ...seen } }]);
  return answer(
    got.lines
      ? { kind, lines: got.lines, heading: got.heading, file: await keep(who, bytes, name, type) }
      : { kind, problem: "broken" },
  );
}
