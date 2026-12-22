import type { Metadata, Viewport } from "next";
import type { Lang } from "@/lib/i18n";

// The production address, so the links between the two languages are absolute. Vercel sets the variable.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL = host ? `https://${host}` : "http://localhost:3000";

const TEXT: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Order Inbox · Every order finds its way",
    description:
      "Viber, WhatsApp, SMS, email, phone and photo orders become draft sales orders in SoftOne. Your team approves. Order Inbox does the typing.",
  },
  el: {
    title: "Order Inbox · Κάθε παραγγελία βρίσκει τον δρόμο της",
    description:
      "Οι παραγγελίες που λαμβάνετε μέσω Viber, WhatsApp, SMS, email, τηλεφώνου και φωτογραφιών μετατρέπονται σε προσχέδια παραγγελιών πώλησης στο SoftOne. Η ομάδα σας εγκρίνει. Το Order Inbox αναλαμβάνει την καταχώριση.",
  },
};

/** Title, description and the links that tell search engines the page exists in both languages. */
export function pageMetadata(lang: Lang): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    ...TEXT[lang],
    alternates: {
      canonical: lang === "el" ? "/el" : "/",
      languages: { en: "/", el: "/el", "x-default": "/" },
    },
  };
}

// Matches the top edge of the hero painting, so the browser bar and the pulled-down page blend into it.
export const viewport: Viewport = { themeColor: "#25272e" };
