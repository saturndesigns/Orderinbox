import SiteNav from "@/components/SiteNav";
import StickyCta from "@/components/StickyCta";
import Hero from "@/components/Hero";
import Problem from "@/components/Problem";
import BeforeAfter from "@/components/BeforeAfter";
import HowItWorks from "@/components/HowItWorks";
import Outcomes from "@/components/Outcomes";
import Audience from "@/components/Audience";
import Numbers from "@/components/Numbers";
import Erp from "@/components/Erp";
import Questions from "@/components/Questions";
import Closing from "@/components/Closing";

const STICKY_WATCH = ["cta-hero", "cta-erp", "cta-close"];

export default function Page() {
  return (
    <>
      <SiteNav />
      <main>
        <Hero />
        <Problem />
        <BeforeAfter />
        <HowItWorks />
        <Outcomes />
        <Audience />
        <Numbers />
        <Erp />
        <Questions />
        <Closing />
      </main>
      <StickyCta href="#start" watch={STICKY_WATCH} />
    </>
  );
}
