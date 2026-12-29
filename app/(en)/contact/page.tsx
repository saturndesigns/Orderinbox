import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "Contact · Order Inbox",
  description: INFO.contact.en.intro,
  alternates: { canonical: "/contact", languages: { en: "/contact", el: "/el/contact", "x-default": "/contact" } },
};

export default function Page() {
  return <InfoPage lang="en" slug="contact" />;
}
