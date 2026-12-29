import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "Terms of use · Order Inbox",
  description: INFO.terms.en.intro,
  alternates: { canonical: "/terms", languages: { en: "/terms", el: "/el/terms", "x-default": "/terms" } },
};

export default function Page() {
  return <InfoPage lang="en" slug="terms" />;
}
