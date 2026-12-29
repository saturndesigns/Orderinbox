import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { INFO } from "@/lib/info";

export const metadata: Metadata = {
  title: "Το project μας · Order Inbox",
  description: INFO.about.el.intro,
  alternates: { canonical: "/el/about", languages: { en: "/about", el: "/el/about", "x-default": "/about" } },
};

export default function Page() {
  return <InfoPage lang="el" slug="about" />;
}
