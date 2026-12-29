import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/SiteFooter";
import gpt from "@/i18n/gpt/SiteFooter";
import LangSwitch from "@/components/LangSwitch";
import { Mark } from "@/components/Mark";

/**
 * The footer every public page ends with: the name, the section links, the company and legal pages, the language.
 * On the landing page the section links scroll; on any other page (`sub` is that page's name) they lead back to it.
 */
export default function SiteFooter({ lang, v, sub }: { lang: Lang; v?: Variant; sub?: string }) {
  const t = tr(lang, el, v && gpt);
  const base = lang === "el" ? "/el" : "";
  const home = sub ? base || "/" : "";
  return (
    <footer
      className="foot"
      style={{
        borderTop: "1px solid #3A382F",
        paddingTop: "32px",
        display: "flex",
        flexWrap: "wrap",
        gap: "32px 64px",
        justifyContent: "space-between",
      }}
    >
      <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "8px" }}>
        <span
          translate="no"
          style={{
            fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
            fontSize: "24px",
            display: "inline-flex",
            alignItems: "center",
            gap: "9px",
          }}
        >
          <Mark size={22} />
          Order Inbox
        </span>
        <span style={{ fontSize: "14px", color: "#C9C5B9" }}>
          {t("Orders entered automatically, approved by you.")}
        </span>
      </div>
      <nav aria-label={t("Product")} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
          {t("Product")}
        </div>
        <a href={`${home}#how`}>{t("How it works")}</a>
        <a href={`${home}#wholesalers`}>{t("Who it’s for")}</a>
        <a href={`${home}#erp`}>{t("SoftOne and Pylon")}</a>
        <a href={`${home}#faq`}>{t("Questions")}</a>
      </nav>
      <nav aria-label={t("Company")} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
          {t("Company")}
        </div>
        <a href={`${base}/about`}>{t("About")}</a>
        <a href={`${base}/contact`}>{t("Contact")}</a>
      </nav>
      <nav aria-label={t("Legal")} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
          {t("Legal")}
        </div>
        <a href={`${base}/privacy`}>{t("Privacy")}</a>
        <a href={`${base}/terms`}>{t("Terms")}</a>
      </nav>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
          {t("Language")}
        </div>
        <LangSwitch lang={lang} full page={sub} />
      </div>
    </footer>
  );
}
