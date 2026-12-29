import type { ReactNode } from "react";
import ChannelMark from "@/components/ChannelMark";
import { quote, tr, type Lang, type Variant, type T } from "@/lib/i18n";
import el from "@/i18n/el/Audience";
import gpt from "@/i18n/gpt/Audience";

/**
 * Who it's for: one card per kind of food wholesaler. Each shows a message the way a customer would send it
 * and the order lines it becomes. A row on wide screens, a rail to swipe on phones. All sample data.
 */

type Line = { qty: string; unit: string; name: string; review?: boolean };
type Card = {
  trade: string;
  from: ReactNode; // the channel mark
  via: string;
  said: string;
  described?: boolean; // true when "said" describes the message rather than quoting it
  lines: Line[];
  more?: string;
  point: string;
};

const SERIF = "'Noto Serif Display', 'EB Garamond', Georgia, serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

function Mark({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      style={{
        flex: "none",
        width: "22px",
        height: "22px",
        borderRadius: "7px",
        background: color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        aria-hidden="true"
        width="11"
        height="11"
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

const CHAT = <path d="M4 5h16v11H9l-5 4z" />;
const VIBER = (
  <ChannelMark channel="viber" size={22} radius={7} decorative>
    <Mark color="#7C5CE0">{CHAT}</Mark>
  </ChannelMark>
);
const WHATSAPP = (
  <ChannelMark channel="whatsapp" size={22} radius={7} decorative>
    <Mark color="#25A862">{CHAT}</Mark>
  </ChannelMark>
);
const VOICE = (
  <Mark color="#1E9E98">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </Mark>
);
const EMAIL = (
  <Mark color="#E0523A">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Mark>
);
const PHOTO = (
  <Mark color="#D9981A">
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </Mark>
);

const CARDS: Card[] = [
  {
    trade: "Fruit and veg",
    from: VIBER,
    via: "Viber",
    said: "2 crates tomatoes, 5 kilos lemons and 10 lettuces",
    lines: [
      { qty: "2", unit: "crt", name: "Tomatoes" },
      { qty: "5", unit: "kg", name: "Lemons" },
      { qty: "10", unit: "pcs", name: "Lettuce" },
    ],
    point: "Crates, kilos and pieces in one message, each in the unit you sell.",
  },
  {
    trade: "Dairy and deli",
    from: WHATSAPP,
    via: "WhatsApp",
    said: "the usual feta, twice",
    lines: [{ qty: "2", unit: "cs", name: "Feta PDO 2 kg" }],
    point: "“The usual” becomes the pack that customer always takes.",
  },
  {
    trade: "Meat and fish",
    from: VOICE,
    via: "Voice note",
    said: "about five kilos of sea bream for tomorrow",
    lines: [{ qty: "5", unit: "kg", name: "Sea bream", review: true }],
    point: "“About five kilos” is held for your desk to confirm.",
  },
  {
    trade: "Drinks",
    from: EMAIL,
    via: "Email",
    said: "3 cases still water, 6 bottles ouzo",
    lines: [
      { qty: "3", unit: "cs", name: "Still water 1.5 L" },
      { qty: "6", unit: "btl", name: "Ouzo 700 ml" },
    ],
    point: "Cases and bottles kept apart, never mixed up.",
  },
  {
    trade: "Dry goods",
    from: PHOTO,
    via: "Photo",
    said: "A handwritten list, photographed",
    described: true,
    lines: [
      { qty: "10", unit: "kg", name: "Rice, long grain" },
      { qty: "4", unit: "cs", name: "Chickpeas 500 g" },
    ],
    more: "and the rest of the list",
    point: "A long handwritten list, read line by line.",
  },
];

function OrderLine({ line, t }: { line: Line; t: T }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "7px 8px",
        borderRadius: "9px",
        background: "#FAF6EE",
        fontSize: "13px",
      }}
    >
      <span
        style={{
          flex: "none",
          minWidth: "44px",
          textAlign: "center",
          padding: "2px 6px",
          borderRadius: "6px",
          background: "#fff",
          boxShadow: line.review ? "inset 0 0 0 1px #E08A4C" : "inset 0 0 0 1px #E9E2D6",
          fontWeight: 600,
          boxSizing: "border-box",
        }}
      >
        {line.qty} <span style={{ fontWeight: 400, color: "#5B584F", fontSize: "11px" }}>{t(line.unit)}</span>
      </span>
      <span style={{ flex: "1 1 auto", minWidth: 0 }}>{t(line.name)}</span>
      {line.review ? (
        <span
          style={{
            flex: "none",
            fontSize: "11px",
            fontWeight: 500,
            color: "#9A3D06",
            background: "#FCEBDD",
            borderRadius: "999px",
            padding: "2px 8px",
          }}
        >
          {t("Review")}
        </span>
      ) : (
        <span
          aria-hidden="true"
          style={{
            flex: "none",
            width: "16px",
            height: "16px",
            borderRadius: "50%",
            background: "#0B9B6F",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
      )}
    </div>
  );
}

export default function Audience({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section
      id="wholesalers"
      style={{
        maxWidth: "1376px",
        margin: "0 auto",
        padding: "0 32px",
        boxSizing: "border-box",
        paddingTop: "112px",
        display: "flex",
        flexDirection: "column",
        gap: "40px",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          width: "100%",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div className="lab">{t("// Who it’s for")}</div>
        <h2
          style={{
            margin: 0,
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: "clamp(34px, 4vw, 52px)",
            lineHeight: 1.04,
            letterSpacing: "-0.02em",
          }}
        >
          {t("Made for the way your customers order.")}
        </h2>
      </div>
      <ul className="aud" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {CARDS.map((c) => (
          <li
            key={c.trade}
            className="aud-card"
            style={{
              background: "#fff",
              boxShadow: "inset 0 0 0 1px #DBD7CC",
              borderRadius: "14px",
              padding: "18px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              boxSizing: "border-box",
              fontFamily: "Inter, system-ui, sans-serif",
              color: "#16150F",
            }}
          >
            <h3 style={{ margin: 0, fontFamily: SERIF, fontWeight: 400, fontSize: "24px", lineHeight: 1.1 }}>
              {t(c.trade)}
            </h3>
            <div
              style={{
                background: "#F5F3EE",
                borderRadius: "12px 12px 12px 3px",
                padding: "10px 12px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                {c.from}
                <span style={{ fontFamily: MONO, fontSize: "10px", color: "#5B584F" }}>{t(c.via)}</span>
              </span>
              <span
                style={{ fontSize: "14px", lineHeight: 1.35, color: c.described ? "#5B584F" : undefined }}
              >
                {c.described ? t(c.said) : quote(lang, t(c.said))}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              {c.lines.map((l) => (
                <OrderLine key={l.name} line={l} t={t} />
              ))}
              {c.more && (
                <span style={{ fontSize: "12px", color: "#5B584F", padding: "2px 8px" }}>{t(c.more)}</span>
              )}
            </div>
            <p
              style={{
                margin: "auto 0 0",
                paddingTop: "12px",
                borderTop: "1px solid #DBD7CC",
                fontSize: "14px",
                lineHeight: 1.4,
                color: "#5B584F",
              }}
            >
              {t(c.point)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
