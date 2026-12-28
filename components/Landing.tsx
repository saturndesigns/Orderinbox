import SiteNav from "@/components/SiteNav";
import StickyCta from "@/components/StickyCta";
import Hero from "@/components/Hero";
import Film from "@/components/Film";
import Problem from "@/components/Problem";
import BeforeAfter from "@/components/BeforeAfter";
import HowItWorks from "@/components/HowItWorks";
import Outcomes from "@/components/Outcomes";
import Audience from "@/components/Audience";
import Numbers from "@/components/Numbers";
import Erp from "@/components/Erp";
import Questions from "@/components/Questions";
import Closing from "@/components/Closing";
import { tr, type Lang } from "@/lib/i18n";
import el from "@/i18n/el/Landing";
import { DEMO_URL } from "@/lib/site";

const STICKY_WATCH = ["cta-hero", "cta-erp", "cta-close"];

/** The whole landing page, in one language. English is served at / and Greek at /el. */
export default function Landing({ lang }: { lang: Lang }) {
  const t = tr(lang, el);
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content")}
      </a>
      <SiteNav lang={lang} />
      <main id="main">
        <Hero lang={lang} />
        <Film lang={lang} />
        <Problem lang={lang} />
        <BeforeAfter lang={lang} />
        <HowItWorks lang={lang} />
        <Outcomes lang={lang} />
        <Audience lang={lang} />
        <Numbers lang={lang} />
        <Erp lang={lang} />
        <Questions lang={lang} />
        <Closing lang={lang} />
      </main>
      <StickyCta href={DEMO_URL} watch={STICKY_WATCH} label={t("Book a demo")} />
    </>
  );
}
