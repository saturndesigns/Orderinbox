import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "Privacy · Order Inbox",
  description: INFO.privacy.en.intro,
  alternates: { canonical: "/privacy", languages: { en: "/privacy", el: "/el/privacy", "x-default": "/privacy" } },
};

export default function Page() {
  return <InfoPage lang="en" slug="privacy" />;
}
