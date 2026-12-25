// Reads a file a person has chosen in "Add order": a spreadsheet's rows, the items in a photo or PDF of an
// order, or the words of a voice note and the items in them. Only for someone signed in to a company, only from
// the app's own pages, and nothing of the file is kept: it is read and let go.
import { isPdf, MAX_SOUND, mediaKind, shrink, soundType } from "@/lib/inbound/media";
import { modelOn, readWithModel } from "@/lib/inbound/model";
import { readSheet, sheetKind } from "@/lib/inbound/sheet";
import { transcribe } from "@/lib/inbound/voice";
import { answer, mine } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** A little under what a request to the server may carry. */
const MOST = 4_300_000;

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
  try {
    name = decodeURIComponent(request.headers.get("x-file-name") ?? "").slice(0, 160) || "file";
  } catch {
    // A name that will not decode is not needed to read the file.
  }
  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (Number(request.headers.get("content-length") ?? 0) > MOST) return answer({ problem: "size" }, 413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MOST) return answer({ problem: "size" }, 413);
  if (bytes.length === 0) return answer({ problem: "broken" }, 400);

  if (sheetKind(name, type)) {
    const read = readSheet(bytes, name, type);
    return answer(
      "rows" in read ? { kind: "sheet", rows: read.rows } : { kind: "sheet", problem: read.problem },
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
    return answer({ kind, heard, lines: await readWithModel("", [{ id: "file", name, heard }]) });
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
  const lines = await readWithModel("", [{ id: "file", name, seen: { kind, name, ...seen } }]);
  return answer(lines ? { kind, lines } : { kind, problem: "broken" });
}
