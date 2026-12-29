// Order Inbox's own contact card, for a phone to save. The same for everyone and nothing in it is secret: the
// name, the WhatsApp number and the website.
import { WA_VCARD } from "@/lib/inbound/wa-contact";

export function GET() {
  return new Response(`${WA_VCARD}\r\n`, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="Order Inbox.vcf"',
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
