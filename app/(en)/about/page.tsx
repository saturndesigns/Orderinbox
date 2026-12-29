import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "About · Order Inbox",
  description: INFO.about.en.intro,
  alternates: { canonical: "/about", languages: { en: "/about", el: "/el/about", "x-default": "/about" } },
};

export default function Page() {
  return <InfoPage lang="en" slug="about" />;
}
