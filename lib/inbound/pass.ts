// Hands a customer's file to the browser to look at. A customer's file is never trusted: only kinds a browser
// shows without running anything are shown; the rest are handed over as a download, and nothing in any of them
// may run or load anything.
import "server-only";

/** The kinds of file a browser can show without running anything, by the end of their name. */
const SHOWN: Record<string, string> = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  csv: "text/plain; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  heic: "image/heic",
};

/** The file as an answer: shown where it is a kind that can be, saved otherwise, and never kept by a browser. */
export function passOn(bytes: ArrayBuffer | Uint8Array, filename: string, shownAs?: string): Response {
  const name = (filename || "file").replace(/[\r\n"\\/]/g, " ").slice(0, 120);
  const ext = shownAs ?? /\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toLowerCase() ?? "";
  const type = SHOWN[ext];
  const plain = name.replace(/[^\x20-\x7e]/g, "_");
  return new Response(bytes as BodyInit, {
    headers: {
      "Content-Type": type ?? "application/octet-stream",
      "Content-Disposition": `${type ? "inline" : "attachment"}; filename="${plain}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Content-Length": String(bytes.byteLength),
      // A file handed over as a download may not run or load anything if a browser opens it all the same.
      // The kinds that are shown are left alone: a phone's own viewer for spreadsheets and PDFs needs to work.
      ...(type ? {} : { "Content-Security-Policy": "sandbox; default-src 'none'" }),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
