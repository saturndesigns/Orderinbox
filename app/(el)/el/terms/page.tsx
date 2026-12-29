import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "Όροι χρήσης · Order Inbox",
  description: INFO.terms.el.intro,
  alternates: { canonical: "/el/terms", languages: { en: "/terms", el: "/el/terms", "x-default": "/terms" } },
};

export default function Page() {
  return <InfoPage lang="el" slug="terms" />;
}
