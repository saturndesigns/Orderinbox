// Order Inbox's own contact card, for a phone to save. The same for everyone and nothing in it is secret: the
// name, the WhatsApp number, the website and the mark as its picture.
import { waVcard } from "@/lib/inbound/wa-contact";
import { WA_CONTACT_PHOTO } from "@/lib/inbound/wa-contact-photo";

export function GET() {
  return new Response(`${waVcard(WA_CONTACT_PHOTO)}\r\n`, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="Order Inbox.vcf"',
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
