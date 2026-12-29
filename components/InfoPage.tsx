import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import type { Lang } from "@/lib/i18n";
import { INFO, INFO_UI, type InfoSlug } from "@/lib/info";
import { CONTACT_EMAIL, DEMO_URL } from "@/lib/site";

/** One of the plain pages the footer leads to (About, Contact, Privacy, Terms): the menu, a dark title band, the text, the footer. */
export default function InfoPage({ lang, slug }: { lang: Lang; slug: InfoSlug }) {
  const text = INFO[slug][lang];
  const ui = INFO_UI[lang];
  const base = lang === "el" ? "/el" : "";
  return (
    <>
      <a className="skip" href="#main">
        {lang === "el" ? "Μετάβαση στο περιεχόμενο" : "Skip to content"}
      </a>
      <SiteNav lang={lang} sub={slug} />
      <main id="main" className="info">
        <header className="info-head">
          <div className="info-in">
            <div className="lab">{text.label}</div>
            <h1>{text.title}</h1>
            {text.updated && <p className="info-date">{text.updated}</p>}
          </div>
        </header>
        <div className="info-in info-body">
          <p className="info-intro">{text.intro}</p>
          {text.sections.map((section, i) => {
            const bullets = section.p.filter((p) => p.startsWith("- "));
            const first = section.p.findIndex((p) => p.startsWith("- "));
            return (
              <section key={i}>
                {section.h && <h2>{section.h}</h2>}
                {section.p.map((p, j) =>
                  p.startsWith("- ") ? (
                    j === first && (
                      <ul key={j}>
                        {bullets.map((b, k) => (
                          <li key={k}>{b.slice(2)}</li>
                        ))}
                      </ul>
                    )
                  ) : (
                    <p key={j}>{p}</p>
                  ),
                )}
              </section>
            );
          })}
          {text.actions && (
            <div className="info-actions">
              <a className="btn k" href={DEMO_URL} target="_blank" rel="noopener">
                {ui.demo}
              </a>
              <a className="btn o" href={`${base}/app`}>
                {ui.login}
              </a>
            </div>
          )}
          <p className="info-mail">
            {ui.email}: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <p className="info-back">
            <a href={base || "/"}>← {ui.back}</a>
          </p>
        </div>
      </main>
      <div style={{ background: "#16150F", color: "#F5F3EE" }}>
        <div
          style={{ maxWidth: "1200px", margin: "0 auto", padding: "56px 32px 40px", boxSizing: "border-box" }}
        >
          <SiteFooter lang={lang} sub={slug} />
        </div>
      </div>
    </>
  );
}
