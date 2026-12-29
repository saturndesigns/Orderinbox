import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "Επικοινωνία · Order Inbox",
  description: INFO.contact.el.intro,
  alternates: { canonical: "/el/contact", languages: { en: "/contact", el: "/el/contact", "x-default": "/contact" } },
};

export default function Page() {
  return <InfoPage lang="el" slug="contact" />;
}
