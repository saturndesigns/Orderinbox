import BrandLogo from "@/components/BrandLogo";
import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/Erp";
import gpt from "@/i18n/gpt/Erp";
import { DEMO_URL } from "@/lib/site";

/** ERP band on the harbour painting. The two tiles show the official logos once the files are in public/brand. */
export default function Erp({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section
      id="erp"
      style={{ position: "relative", overflow: "hidden", background: "#2C4A52", color: "#fff" }}
    >
      <img
        width={1152}
        height={864}
        loading="lazy"
        decoding="async"
        src="/img/harbour.jpg"
        alt=""
        style={{
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 62%",
          display: "block",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "0",
          background: "linear-gradient(90deg, #0b1220cc 0%, #0b122099 45%, #0b122059 100%)",
        }}
      ></div>
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 32px",
          boxSizing: "border-box",
          position: "relative",
          paddingTop: "112px",
          paddingBottom: "112px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "40px 72px",
        }}
      >
        <div
          style={{ flex: "1 1 400px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px" }}
        >
          <div className="lab" style={{ color: "#fff" }}>
            {t("// Your ERP")}
          </div>
          <h2
            style={{
              margin: "0",
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontWeight: "400",
              fontSize: "clamp(34px, 4vw, 52px)",
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
            }}
          >
            {t("Your ERP stays in charge.")}
          </h2>
          <p style={{ margin: "0", maxWidth: "460px", fontSize: "16px", color: "#E4EAF6" }}>
            {t(
              "Approved orders arrive as draft sales orders with your own customer and product codes. Products, units and prices are read from the ERP, so nothing is kept twice.",
            )}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <a id="cta-erp" className="btn w" href={DEMO_URL} target="_blank" rel="noopener">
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
          </div>
        </div>
        <div style={{ flex: "1.2 1 440px", minWidth: "0", display: "flex", flexWrap: "wrap", gap: "16px" }}>
          <div
            style={{
              flex: "1 1 150px",
              maxWidth: "220px",
              aspectRatio: "3 / 2",
              boxSizing: "border-box",
              background: "#FFFFFF",
              borderRadius: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Inter, system-ui, sans-serif",
              fontSize: "26px",
              fontWeight: "600",
              letterSpacing: "-0.02em",
              color: "#16150F",
            }}
          >
            <BrandLogo brand="softone" name="SoftOne">
              SoftOne
            </BrandLogo>
          </div>
          <div
            style={{
              flex: "1 1 150px",
              maxWidth: "220px",
              aspectRatio: "3 / 2",
              boxSizing: "border-box",
              background: "#FFFFFF",
              borderRadius: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Inter, system-ui, sans-serif",
              fontSize: "26px",
              fontWeight: "600",
              letterSpacing: "-0.02em",
              color: "#16150F",
            }}
          >
            <BrandLogo brand="pylon" name="Pylon">
              Pylon
            </BrandLogo>
          </div>
          <p style={{ flex: "1 1 100%", margin: "0", fontSize: "13px", color: "#ffffffb3" }}>
            {t("On another ERP?")}{" "}
            <a href="#start" style={{ color: "#ffffffd9" }}>
              {t("Ask us")}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
