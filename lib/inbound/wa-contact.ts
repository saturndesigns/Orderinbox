// Order Inbox's own WhatsApp number, and the contact a person saves for it. Kept apart from the receiver so a
// page can show them: nothing here is secret.

/** The number, digits only, as a wa.me link wants it. */
export const WA_NUMBER = "306984562866";
/** The same, as a person reads it. */
export const WA_NUMBER_SHOWN = "+30 698 456 2866";
/** The name it is saved under: what a person then picks when they forward. */
export const WA_CONTACT_NAME = "Order Inbox";

/** Where the card is served, on whichever site the page is open. */
export const WA_CONTACT_PATH = "/api/whatsapp/contact";

/** One long line of a card, folded the way the format asks: 75 characters, then lines that open with a space. */
function folded(line: string): string {
  const parts = [line.slice(0, 75)];
  for (let at = 75; at < line.length; at += 74) parts.push(` ${line.slice(at, at + 74)}`);
  return parts.join("\r\n");
}

/**
 * The contact as a card a phone can save: the name, the number, the website and, when given, the picture.
 * Without a picture a phone may show one of its own for the number, so the served card always carries the mark.
 */
export function waVcard(photo?: string): string {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:;${WA_CONTACT_NAME};;;`,
    `FN:${WA_CONTACT_NAME}`,
    `TEL;TYPE=CELL:+${WA_NUMBER}`,
    "URL:https://useorderinbox.com",
    ...(photo ? [folded(`PHOTO;ENCODING=b;TYPE=JPEG:${photo}`)] : []),
    "END:VCARD",
  ].join("\r\n");
}
