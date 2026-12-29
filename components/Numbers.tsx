import ChannelMark from "@/components/ChannelMark";
import NumbersMotion from "@/components/NumbersMotion";
import { tr, type Lang, type Variant, type T } from "@/lib/i18n";
import el from "@/i18n/el/Numbers";
import gpt from "@/i18n/gpt/Numbers";

/** Three product facts on the sea at dusk. */
export default function Numbers({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section
      style={{
        margin: "0 auto",
        padding: "0 32px",
        boxSizing: "border-box",
        maxWidth: "1376px",
        paddingTop: "104px",
        paddingBottom: "104px",
      }}
    >
      <div
        className="nums"
        style={{
          borderRadius: "20px",
          overflow: "hidden",
          position: "relative",
          background: "#5B4A3A",
          color: "#fff",
          padding: "clamp(28px, 5vw, 72px)",
          minHeight: "520px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: "44px",
        }}
      >
        <img
          width={1344}
          height={756}
          loading="lazy"
          decoding="async"
          src="/img/sky.jpg"
          alt=""
          style={{
            position: "absolute",
            inset: "0",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center bottom",
            display: "block",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "0",
            background: "linear-gradient(90deg, #14130fcc 0%, #14130f80 55%, #14130f1a 100%)",
          }}
        ></div>
        <img
          width={895}
          height={1120}
          loading="lazy"
          decoding="async"
          className="colm"
          src="/img/column.webp"
          alt={t("Ionic column carrying three marble crates of tomatoes, lemons and oil bottles")}
          style={{ position: "absolute", display: "block", right: "4%", bottom: "0", height: "96%" }}
        />
        <div
          className="nums-head"
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "620px",
          }}
        >
          <div className="lab" style={{ color: "#fff" }}>
            {t("// Order Inbox in numbers")}
          </div>
          <h2
            style={{
              margin: "0",
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontWeight: "400",
              fontSize: "clamp(30px, 3.4vw, 44px)",
              letterSpacing: "-0.02em",
              lineHeight: "1.12",
            }}
          >
            {t("A small set of numbers, because the idea is simple.")}
          </h2>
        </div>
        <div
          className="nums-stats"
          style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: "28px", maxWidth: "760px" }}
        >
          <div
            className="stat"
            style={{
              flex: "1 1 180px",
              minWidth: "0",
              paddingTop: "14px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div
              style={{
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "clamp(72px, 9vw, 128px)",
                lineHeight: ".9",
                letterSpacing: "-0.03em",
              }}
              data-count="6"
            >
              6
            </div>
            <div className="lab" style={{ color: "#fff" }}>
              {t("Channels")}
            </div>
            <div style={{ fontSize: "14px", color: "#F1EEE6" }}>
              {t("Viber, WhatsApp, email, voice note, photo and Excel.")}
            </div>
            <ChannelRow t={t} />
          </div>
          <div
            className="stat"
            style={{
              flex: "1 1 180px",
              minWidth: "0",
              paddingTop: "14px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div
              style={{
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "clamp(72px, 9vw, 128px)",
                lineHeight: ".9",
                letterSpacing: "-0.03em",
              }}
            >
              1
            </div>
            <div className="lab" style={{ color: "#fff" }}>
              {t("Inbox")}
            </div>
            <div style={{ fontSize: "14px", color: "#F1EEE6" }}>{t("One queue for the whole desk.")}</div>
          </div>
          <div
            className="stat"
            style={{
              flex: "1 1 180px",
              minWidth: "0",
              paddingTop: "14px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div
              style={{
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "clamp(72px, 9vw, 128px)",
                lineHeight: ".9",
                letterSpacing: "-0.03em",
              }}
            >
              0
            </div>
            <div className="lab" style={{ color: "#fff" }}>
              {t("Sent unapproved")}
            </div>
            <div style={{ fontSize: "14px", color: "#F1EEE6" }}>{t("A person signs off every order.")}</div>
          </div>
        </div>
        <NumbersMotion />
      </div>
    </section>
  );
}

const CHAT = <path d="M4 5h16v11H9l-5 4z" />;

function Chip({ color, label, children }: { color: string; label: string; children: React.ReactNode }) {
  return (
    <span
      role="img"
      aria-label={label}
      style={{
        flex: "none",
        width: "28px",
        height: "28px",
        borderRadius: "9px",
        background: color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  );
}

/** The six channels as marks. Viber and WhatsApp use their official logos when the files are in public/brand. */
function ChannelRow({ t }: { t: T }) {
  return (
    <div className="chan" style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
      <ChannelMark channel="viber" size={28} radius={9}>
        <Chip color="#7C5CE0" label="Viber">
          {CHAT}
        </Chip>
      </ChannelMark>
      <ChannelMark channel="whatsapp" size={28} radius={9}>
        <Chip color="#25A862" label="WhatsApp">
          {CHAT}
        </Chip>
      </ChannelMark>
      <Chip color="#E0523A" label="Email">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </Chip>
      <Chip color="#1E9E98" label={t("Voice note")}>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </Chip>
      <Chip color="#D9981A" label={t("Photo")}>
        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
        <circle cx="12" cy="13" r="3.5" />
      </Chip>
      <Chip color="#3F7D3A" label="Excel">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M4 10h16M4 15h16M10 4v16" />
      </Chip>
    </div>
  );
}
