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
import VersionTag from "@/components/VersionTag";
import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/Landing";
import gpt from "@/i18n/gpt/Landing";
import { DEMO_URL } from "@/lib/site";

const STICKY_WATCH = ["cta-hero", "cta-erp", "cta-close"];

/** The whole landing page, in one language. English is served at / and Greek at /el; /el/chatgpt is the same page in a second Greek wording (v), linked from nowhere. */
export default function Landing({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content")}
      </a>
      <SiteNav lang={lang} v={v} />
      <main id="main">
        <Hero lang={lang} v={v} />
        <Film lang={lang} v={v} />
        <Problem lang={lang} v={v} />
        <BeforeAfter lang={lang} v={v} />
        <HowItWorks lang={lang} v={v} />
        <Outcomes lang={lang} v={v} />
        <Audience lang={lang} v={v} />
        <Numbers lang={lang} v={v} />
        <Erp lang={lang} v={v} />
        <Questions lang={lang} v={v} />
        <Closing lang={lang} v={v} />
      </main>
      {(v || lang === "el") && <VersionTag v={v} />}
      <StickyCta href={DEMO_URL} watch={STICKY_WATCH} label={t("Book a demo")} />
    </>
  );
}
