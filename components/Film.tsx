import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/Film";
import gpt from "@/i18n/gpt/Film";
import FilmPlayer from "@/components/FilmPlayer";

/** The short film of one order going from a message to an approved order. Each language has its own cut. */
export default function Film({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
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
      <FilmPlayer
        file={file}
        label={t("A short film of Order Inbox reading an order and a person approving it. It has no sound.")}
        play={t("Play the film")}
      />
    </section>
  );
}
