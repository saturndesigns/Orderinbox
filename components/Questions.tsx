import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/Questions";
import gpt from "@/i18n/gpt/Questions";

/** Questions wholesalers ask first. */
export default function Questions({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section id="faq" style={{ background: "#FFFFFF", borderTop: "1px solid #DBD7CC", overflow: "hidden" }}>
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 32px",
          boxSizing: "border-box",
          paddingTop: "96px",
          paddingBottom: "96px",
          display: "flex",
          flexWrap: "wrap",
          gap: "32px 64px",
        }}
      >
        <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="lab" style={{}}>
            {t("// Questions")}
          </div>
          <h2
            style={{
              margin: "0",
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontWeight: "400",
              fontSize: "clamp(30px, 3.4vw, 44px)",
              letterSpacing: "-0.02em",
              lineHeight: "1.1",
            }}
          >
            {t("What wholesalers ask first.")}
          </h2>
          <img
            width={1024}
            height={1024}
            loading="lazy"
            decoding="async"
            className="hide-sm"
            src="/img/owl.webp"
            alt={t("Marble owl of Athena")}
            style={{ display: "block", width: "400px", margin: "auto 0 -129px -117px", paddingTop: "8px" }}
          />
        </div>
        <dl style={{ flex: "2 1 520px", minWidth: "0", margin: "0" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("Do my customers need an app?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t("No. They keep sending orders the way they do today. Nothing changes on their side.")}
            </dd>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("What does my SoftOne need?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t(
                "A web account for Order Inbox and SoftOne’s Web Service Connector. If your SoftOne already talks to an e-shop or an app, you most likely have both. Your SoftOne partner can confirm.",
              )}
            </dd>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("What if Order Inbox reads a line wrong?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t(
                "The original message sits beside every order, and lines it is unsure of are marked. Correct one and it remembers for that customer.",
              )}
            </dd>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("Does Order Inbox send anything on its own?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t(
                "No. It prepares the draft. Nothing reaches SoftOne or your customer until someone on your team approves it.",
              )}
            </dd>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("Do I have to confirm every line?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t("No. You answer only the lines it marks, then approve the whole order once.")}
            </dd>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("What about orders taken by phone?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t(
                "Type the order as the customer said it, in one line: who it is for, when, and what they want. Order Inbox turns it into a draft order. You can also upload an Excel file, a PDF or a photo.",
              )}
            </dd>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("Which ERP does it work with?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t("SoftOne and Pylon.")}
            </dd>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 32px",
              padding: "20px 0",
              borderTop: "1px solid #DBD7CC",
            }}
          >
            <dt
              style={{
                flex: "1 1 240px",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "22px",
                lineHeight: "1.2",
              }}
            >
              {t("How long does setup take?")}
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              {t("We connect SoftOne, load your catalogue and switch on one channel at a time.")}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
