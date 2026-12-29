import LiveFeed from "@/components/LiveFeed";
import Lines from "@/components/Lines";
import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/Hero";
import gpt from "@/i18n/gpt/Hero";
import { DEMO_URL } from "@/lib/site";

/** Full-bleed painted hero: headline, Hermes, and the live order feed in front of him (LiveFeed). The menu sits over it (SiteNav). */
export default function Hero({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section
      className="hero"
      style={{ position: "relative", overflow: "hidden", background: "#2B3F63", color: "#fff" }}
    >
      <img
        width={1344}
        height={756}
        fetchPriority="high"
        src="/img/sky.jpg"
        alt=""
        style={{
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "right top",
          display: "block",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "0",
          background:
            "linear-gradient(180deg, #0b122099 0%, #0b122000 22%), linear-gradient(90deg, #0b1220b3 0%, #0b122066 38%, #0b122000 62%)",
        }}
      ></div>
      <div
        style={{
          position: "relative",
          maxWidth: "1376px",
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "stretch",
        }}
      >
        <div className="copy3">
          <div className="lab" style={{ color: "#fff" }}>
            {t("// Automated order entry, approved by your team")}
          </div>
          <h1
            style={{
              margin: "0",
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontWeight: "400",
              fontSize: "clamp(44px, 5.8vw, 86px)",
              lineHeight: "1.04",
              letterSpacing: "-0.02em",
              whiteSpace: "nowrap",
            }}
          >
            <Lines text={t("Every order\nfinds its way.")} />
          </h1>
          <p style={{ margin: "0", maxWidth: "450px", fontSize: "18px", color: "#F1EEE6" }}>
            {t(
              "Order Inbox reads your Viber, WhatsApp and email orders, voice notes and photos included, and turns them into draft sales orders in SoftOne. Your team approves every one.",
            )}
          </p>
          <div className="ctas" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <a id="cta-hero" className="btn w" href={DEMO_URL} target="_blank" rel="noopener">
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
            <a className="btn" href="#how" style={{ color: "#fff", boxShadow: "inset 0 0 0 1px #ffffffb3" }}>
              {t("See a sample order")}
            </a>
          </div>
          <ul
            style={{
              listStyle: "none",
              margin: "0",
              padding: "0",
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 22px",
              fontSize: "14px",
              color: "#F1EEE6",
            }}
          >
            <li style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flex: "none" }}
              >
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
              {t("Your customers change nothing")}
            </li>
            <li style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flex: "none" }}
              >
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
              {t("Works with SoftOne")}
            </li>
            <li style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flex: "none" }}
              >
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
              {t("You approve every order")}
            </li>
          </ul>
        </div>
        <div className="stage3">
          <img
            width={895}
            height={835}
            fetchPriority="high"
            className="herm3"
            src="/img/hermes.webp"
            alt={t(
              "Marble statue of Hermes in a winged helmet, reading a phone and carrying a crate of fruit",
            )}
          />
          <LiveFeed lang={lang} v={v} />
        </div>
      </div>
    </section>
  );
}
