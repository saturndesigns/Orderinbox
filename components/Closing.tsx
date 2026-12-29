import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/Closing";
import gpt from "@/i18n/gpt/Closing";
import LangSwitch from "@/components/LangSwitch";
import Lines from "@/components/Lines";
import { Mark } from "@/components/Mark";
import { DEMO_URL } from "@/lib/site";

/** Closing call to action and footer. */
export default function Closing({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section id="start" style={{ background: "#16150F", color: "#F5F3EE" }}>
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 32px",
          boxSizing: "border-box",
          paddingTop: "112px",
          paddingBottom: "40px",
          display: "flex",
          flexDirection: "column",
          gap: "88px",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "32px 48px",
          }}
        >
          <div
            style={{
              flex: "7 1 476px",
              minWidth: "0",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <div className="lab" style={{ color: "#C9C5B9" }}>
              {t("// Get started")}
            </div>
            <h2
              style={{
                margin: "0",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontWeight: "400",
                fontSize: "clamp(38px, 4.6vw, 60px)",
                lineHeight: "1.04",
                letterSpacing: "-0.02em",
              }}
            >
              <Lines text={t("Order entry, automated.\nYou just approve.")} />
            </h2>
          </div>
          <div
            className="closing-copy"
            style={{
              position: "relative",
              flex: "1 1 344px",
              minWidth: "0",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            {/* The sandal stands on the copy: it is tied to this column, so a longer paragraph lifts it instead of running under it. On narrow screens it moves to the top right corner of the section (globals.css). */}
            <img
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              className="bob sandal"
              src="/img/sandal.webp"
              alt=""
            />
            <p style={{ margin: "0", fontSize: "17px", color: "#C9C5B9" }}>
              {t(
                "Order Inbox reads every message and builds the draft in SoftOne by itself. Send us a day of your orders and watch it work.",
              )}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <a id="cta-close" className="btn w" href={DEMO_URL} target="_blank" rel="noopener">
                {t("Book a demo")}{" "}
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flex: "none" }}
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
              <a
                className="btn"
                href="#how"
                style={{ color: "#F5F3EE", boxShadow: "inset 0 0 0 1px #F5F3EE99" }}
              >
                {t("See a sample order")}
              </a>
            </div>
          </div>
        </div>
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
            <a href="#how">{t("How it works")}</a>
            <a href="#wholesalers">{t("Who it’s for")}</a>
            <a href="#erp">{t("SoftOne and Pylon")}</a>
            <a href="#faq">{t("Questions")}</a>
          </nav>
          <nav aria-label={t("Company")} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
              {t("Company")}
            </div>
            <a href="#">{t("About")}</a>
            <a href="#">{t("Contact")}</a>
          </nav>
          <nav aria-label={t("Legal")} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
              {t("Legal")}
            </div>
            <a href="#">{t("Privacy")}</a>
            <a href="#">{t("Terms")}</a>
          </nav>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
              {t("Language")}
            </div>
            <LangSwitch lang={lang} full />
          </div>
        </footer>
      </div>
    </section>
  );
}
