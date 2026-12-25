// The files a customer sends that are not spreadsheets: a photo of a written list, a PDF order form, a voice
// note. A photo is made small and upright before a language model looks at it; a PDF goes as it is; a voice note
// is first turned into words. Nothing here trusts a file's name or what it says it is beyond choosing how to read it.
import "server-only";

export type MediaKind = "image" | "pdf" | "audio";

/** A picture or PDF as the language model is handed it. */
export type Seen = { kind: "image" | "pdf"; name: string; mediaType: string; data: string };

/** The biggest photo, PDF and recording that are fetched and read. */
export const MAX_IMAGE = 15 * 1024 * 1024;
export const MAX_PDF = 8 * 1024 * 1024;
export const MAX_SOUND = 3_000_000;
/** How many pictures or PDFs, and how many recordings, are read from one email. */
export const MOST_SEEN = 3;
export const MOST_HEARD = 2;

const ending = (name: string) => /\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toLowerCase() ?? "";

/** Which of the three a file is, by what it says it is and how its name ends. Null for anything else. */
export function mediaKind(name: string, type: string): MediaKind | null {
  const kind = type.toLowerCase().split(";")[0].trim();
  const ext = ending(name);
  if (kind === "application/pdf" || ext === "pdf") return "pdf";
  if (/^image\/(jpe?g|png|webp|heic|heif)$/.test(kind) || /^(jpe?g|png|webp|heic|heif)$/.test(ext))
    return "image";
  if (/^audio\//.test(kind) || /^(ogg|oga|opus|m4a|mp3|wav|aac|amr)$/.test(ext)) return "audio";
  return null;
}

/** What a recording is, for the speech model, which goes by this and not by the file's name. */
export function soundType(name: string, type: string): string {
  const kind = type.toLowerCase().split(";")[0].trim();
  if (/^audio\/[\w.+-]+$/.test(kind)) return kind;
  const ext = ending(name);
  return ext === "m4a" || ext === "aac"
    ? "audio/mp4"
    : ext === "mp3"
      ? "audio/mpeg"
      : ext === "wav"
        ? "audio/wav"
        : ext === "amr"
          ? "audio/amr"
          : "audio/ogg";
}

/**
 * A photo as the model is handed it: turned the way it was taken, no bigger than it needs to be to read
 * handwriting, and saved as a JPEG whatever it came as. Null when it is not a picture that can be opened.
 */
export async function shrink(bytes: Uint8Array): Promise<{ mediaType: string; data: string } | null> {
  try {
    const sharp = (await import("sharp")).default;
    const small = await sharp(bytes, { limitInputPixels: 80_000_000, failOn: "none" })
      .rotate()
      .resize({ width: 1568, height: 1568, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer();
    return { mediaType: "image/jpeg", data: small.toString("base64") };
  } catch (e) {
    // Said in the server's own log, with nothing of the picture: a kind that cannot be opened shows up here.
    console.warn(`photo: could not be opened (${e instanceof Error ? e.message.slice(0, 80) : "unknown"})`);
    return null;
  }
}

/** Whether these bytes open as a PDF at all. */
export const isPdf = (bytes: Uint8Array) =>
  bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;

/** A file's name as it is shown to the model: one line, no marks that could be taken for the prompt's own. */
export const plainName = (name: string) =>
  name
    .replace(/[\s<>"&]+/g, " ")
    .trim()
    .slice(0, 80) || "file";
