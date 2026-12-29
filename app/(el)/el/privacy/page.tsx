import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "Πολιτική απορρήτου · Order Inbox",
  description: INFO.privacy.el.intro,
  alternates: { canonical: "/el/privacy", languages: { en: "/privacy", el: "/el/privacy", "x-default": "/privacy" } },
};

export default function Page() {
  return <InfoPage lang="el" slug="privacy" />;
}
