// Order Inbox's own WhatsApp number, and the contact a person saves for it. Kept apart from the receiver so a
// page can show them: nothing here is secret.

/** The number, digits only, as a wa.me link wants it. */
export const WA_NUMBER = "306984562866";
/** The same, as a person reads it. */
export const WA_NUMBER_SHOWN = "+30 698 456 2866";
/** The name it is saved under: what a person then picks when they forward. */
export const WA_CONTACT_NAME = "Order Inbox";

/**
 * The contact as a card a phone can save. Put in a QR code it is read by the camera with nothing to load; opened
 * as a file it is offered to the phone's contacts.
 */
export const WA_VCARD = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  `N:;${WA_CONTACT_NAME};;;`,
  `FN:${WA_CONTACT_NAME}`,
  `TEL;TYPE=CELL:+${WA_NUMBER}`,
  "URL:https://useorderinbox.com",
  "END:VCARD",
].join("\r\n");
