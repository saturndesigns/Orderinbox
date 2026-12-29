import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/Outcomes";
import gpt from "@/i18n/gpt/Outcomes";

/** Three outcome cards with the marble objects. */
export default function Outcomes({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section
      id="changes"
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
        <div className="lab" style={{}}>
          {t("// What changes")}
        </div>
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
          {t("Three gifts for the order desk.")}
        </h2>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
        <article
          className="lift"
          style={{
            flex: "1 1 260px",
            minWidth: "0",
            background: "#FFFFFF",
            boxShadow: "inset 0 0 0 1px #DBD7CC",
            borderRadius: "6px",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div className="lab">{t("01 · Winged sandal")}</div>
          <h3
            style={{
              margin: "0",
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontWeight: "400",
              fontSize: "32px",
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
            }}
          >
            {t("Mornings back")}
          </h3>
          <div style={{ padding: "0 12px" }}>
            <img
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              className="bob"
              src="/img/sandal-card.jpg"
              alt={t("Marble winged sandal")}
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "1 / 1",
                objectFit: "cover",
                mixBlendMode: "multiply",
              }}
            />
          </div>
          <div className="lab" style={{ borderTop: "1px solid #DBD7CC", paddingTop: "14px" }}>
            {t("Time")}
          </div>
          <p style={{ margin: "0", fontSize: "15px", color: "#5B584F" }}>
            {t(
              "The desk starts on customers, not typing. Orders are ready to check when the first person arrives.",
            )}
          </p>
        </article>
        <article
          className="lift"
          style={{
            flex: "1 1 260px",
            minWidth: "0",
            background: "#FFFFFF",
            boxShadow: "inset 0 0 0 1px #DBD7CC",
            borderRadius: "6px",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div className="lab">{t("02 · Amphora")}</div>
          <h3
            style={{
              margin: "0",
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontWeight: "400",
              fontSize: "32px",
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
            }}
          >
            {t("Know-how that stays")}
          </h3>
          <div style={{ padding: "0 12px" }}>
            <img
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              className="bob"
              src="/img/amphora-card.jpg"
              alt={t("Marble amphora with an olive branch")}
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "1 / 1",
                objectFit: "cover",
                mixBlendMode: "multiply",
              }}
            />
          </div>
          <div className="lab" style={{ borderTop: "1px solid #DBD7CC", paddingTop: "14px" }}>
            {t("Memory")}
          </div>
          <p style={{ margin: "0", fontSize: "15px", color: "#5B584F" }}>
            {t(
              "What each customer means is kept in the system, so cover for holidays and sick days is no longer a risk.",
            )}
          </p>
        </article>
        <article
          className="lift"
          style={{
            flex: "1 1 260px",
            minWidth: "0",
            background: "#FFFFFF",
            boxShadow: "inset 0 0 0 1px #DBD7CC",
            borderRadius: "6px",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div className="lab">{t("03 · Owl of Athena")}</div>
          <h3
            style={{
              margin: "0",
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontWeight: "400",
              fontSize: "32px",
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
            }}
          >
            {t("Fewer wrong deliveries")}
          </h3>
          <div style={{ padding: "0 12px" }}>
            <img
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              className="bob"
              src="/img/owl-card.jpg"
              alt={t("Marble owl of Athena")}
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "1 / 1",
                objectFit: "cover",
                mixBlendMode: "multiply",
              }}
            />
          </div>
          <div className="lab" style={{ borderTop: "1px solid #DBD7CC", paddingTop: "14px" }}>
            {t("Care")}
          </div>
          <p style={{ margin: "0", fontSize: "15px", color: "#5B584F" }}>
            {t("Mix-ups are caught at the desk, before the truck is loaded, not at the customer’s door.")}
          </p>
        </article>
      </div>
    </section>
  );
}
