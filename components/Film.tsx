import { tr, type Lang } from "@/lib/i18n";
import el from "@/i18n/el/Film";

/** The short film of one order going from a message to an approved order. Each language has its own cut. */
export default function Film({ lang }: { lang: Lang }) {
  const t = tr(lang, el);
  const file = lang === "el" ? "promo-el" : "promo-en";
  return (
    <section
      id="film"
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "0 32px",
        boxSizing: "border-box",
        paddingTop: "112px",
        display: "flex",
        flexDirection: "column",
        gap: "40px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="lab">{t("// See it work")}</div>
        <h2
          style={{
            margin: "0",
            fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
            fontWeight: "400",
            fontSize: "clamp(34px, 4vw, 52px)",
            lineHeight: "1.04",
            letterSpacing: "-0.02em",
          }}
        >
          {t("From message to order, in under a minute.")}
        </h2>
      </div>
      <video
        controls
        playsInline
        preload="none"
        poster={`/video/${file}.jpg`}
        aria-label={t("A short film of Order Inbox reading an order and a person approving it. It has no sound.")}
        style={{
          display: "block",
          width: "100%",
          aspectRatio: "16 / 9",
          borderRadius: "20px",
          background: "#F5F1EA",
          boxShadow: "0 0 0 1px #D6CCBA, 0 30px 80px rgba(92, 75, 50, 0.16)",
        }}
      >
        <source src={`/video/${file}.mp4`} type="video/mp4" />
      </video>
    </section>
  );
}
