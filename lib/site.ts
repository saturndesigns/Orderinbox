import type { Metadata, Viewport } from "next";
import type { Lang } from "@/lib/i18n";

// The production address, so the links between the two languages are absolute. Vercel sets the variable.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL = host ? `https://${host}` : "http://localhost:3000";

const TEXT: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Order Inbox · AI order entry for food wholesalers",
    description:
      "AI turns Viber, WhatsApp, SMS, email, phone and photo orders into draft sales orders in SoftOne. Your team approves every one.",
  },
  el: {
    title: "Order Inbox · Καταχώριση παραγγελιών τροφίμων με AI",
    description:
      "Το AI μετατρέπει τις παραγγελίες που λαμβάνετε μέσω Viber, WhatsApp, SMS, email, τηλεφώνου και φωτογραφιών σε προσχέδια παραγγελιών στο SoftOne. Η ομάδα σας εγκρίνει κάθε παραγγελία.",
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
