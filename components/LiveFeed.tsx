"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import ChannelMark from "@/components/ChannelMark";
import { tr, type Lang, type T } from "@/lib/i18n";
import el from "@/i18n/el/LiveFeed";

/**
 * The order card in the hero, as a live feed that tells the product's story on a loop:
 * a message leaves Hermes's phone, lands in the queue, is read, checked, approved and sent to SoftOne.
 * All of it is sample data. With reduced motion the card stays as it first renders.
 */

type Channel = "viber" | "whatsapp" | "phone" | "photo" | "email" | "sms";
type Status = "reading" | "review" | "ready" | "sent";
type Order = {
  id: number;
  who: string;
  channel: Channel;
  via: string; // how it arrived, shown while it is being read
  lines: string;
  check: boolean; // true when one line needs a person's eye
  status: Status;
  fresh: boolean; // arrived during this visit, so it animates in
};

const POOL: Pick<Order, "who" | "channel" | "via" | "lines" | "check">[] = [
  { who: "Platanos Taverna", channel: "viber", via: "Viber message", lines: "3 lines", check: true },
  { who: "Nikos Grill", channel: "whatsapp", via: "WhatsApp voice note", lines: "4 lines", check: false },
  { who: "Thalassa Meze", channel: "photo", via: "Photo of a list", lines: "11 lines", check: true },
  { who: "Akti Hotel", channel: "email", via: "Email", lines: "18 lines", check: false },
  { who: "Café Aigli", channel: "phone", via: "Voicemail", lines: "6 lines", check: false },
  { who: "To Steki", channel: "sms", via: "Text message", lines: "2 lines", check: false },
];

// What the card shows before anything moves: the morning so far.
const START: Order[] = [5, 4, 3, 2, 1].map((k, i) => ({
  ...POOL[k],
  id: -1 - i,
  status: "sent",
  fresh: false,
}));
const SENT_AT_START = 18;
const TOTAL_AT_START = 24;

const INK = "#16150F";
const INK2 = "#5B584F";
const LINE = "#E6E6EA";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

const GLYPH: Record<Channel, { color: string; path: ReactNode }> = {
  viber: { color: "#7C5CE0", path: <path d="M4 5h16v11H9l-5 4z" /> },
  whatsapp: { color: "#25A862", path: <path d="M4 5h16v11H9l-5 4z" /> },
  phone: {
    color: "#2FA866",
    path: (
      <path d="M6 3h4l1.5 5-2.5 1.5a12 12 0 0 0 5.5 5.5L16 12.5l5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z" />
    ),
  },
  photo: {
    color: "#D9981A",
    path: (
      <>
        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
        <circle cx="12" cy="13" r="3.5" />
      </>
    ),
  },
  email: {
    color: "#3B82F6",
    path: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
  },
  sms: {
    color: "#4C6FE0",
    path: (
      <>
        <rect x="6" y="3" width="12" height="18" rx="2.5" />
        <path d="M10.5 17.5h3" />
      </>
    ),
  },
};

function Chip({ channel, size }: { channel: Channel; size: number }) {
  const radius = Math.round(size * 0.3);
  const chip = (
    <span
      aria-hidden="true"
      style={{
        flex: "none",
        width: size,
        height: size,
        borderRadius: radius,
        background: GLYPH[channel].color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        aria-hidden="true"
        width={Math.round(size * 0.5)}
        height={Math.round(size * 0.5)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPH[channel].path}
      </svg>
    </span>
  );
  if (channel === "viber" || channel === "whatsapp") {
    return (
      <ChannelMark channel={channel} size={size} radius={radius} decorative>
        {chip}
      </ChannelMark>
    );
  }
  if (channel === "email") {
    return (
      <ChannelMark channel="gmail" size={size} radius={radius} decorative>
        {chip}
      </ChannelMark>
    );
  }
  return chip;
}

const PILL: Record<Status, { text: string; fg: string; bg: string }> = {
  reading: { text: "Reading", fg: INK2, bg: "#EEEEF1" },
  review: { text: "Needs review", fg: "#9A3D06", bg: "#FCEBDD" },
  ready: { text: "Ready", fg: "#1D4ED8", bg: "#E3ECFE" },
  sent: { text: "Sent", fg: "#0F6B46", bg: "#DDF3E6" },
};

function meta(o: Order, t: T) {
  if (o.status === "reading") return `${t(o.via)} · ${t("just in")}`;
  if (o.status === "review") return `${t(o.lines)} · ${t("1 to check")}`;
  if (o.status === "ready") return `${t(o.lines)} · ${t("all matched")}`;
  return `${t(o.lines)} · ${t("approved by Eleni")}`;
}

export default function LiveFeed({ lang }: { lang: Lang }) {
  const t = tr(lang, el);
  // Where each new order lands: the first row of the list. Measured, not fixed, because the card's heading is
  // taller in some languages and on narrow screens, which moves the list down.
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const stage = list?.closest<HTMLElement>(".stage3");
    if (!list || !stage) return;
    const place = () => {
      const top = list.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      stage.style.setProperty("--ey", `${Math.round(top + 26)}px`);
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(stage);
    if (list.parentElement) watch.observe(list.parentElement);
    return () => watch.disconnect();
  }, []);
  const [orders, setOrders] = useState<Order[]>(START);
  const [sent, setSent] = useState(SENT_AT_START);
  const [total, setTotal] = useState(TOTAL_AT_START);
  const [courier, setCourier] = useState<{ key: number; channel: Channel } | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    const setStatus = (id: number, status: Status) =>
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));

    function arrive(n: number) {
      const next = POOL[n % POOL.length];
      // 1. it leaves the phone
      setCourier({ key: n, channel: next.channel });
      // 2. it lands in the queue and is read
      later(800, () => {
        setOrders((list) =>
          [{ ...next, id: n, status: "reading" as Status, fresh: true }, ...list].slice(0, 6),
        );
        // The count runs for one pass through the sample orders (up to 24 / 30), then starts the day again.
        const again = n > 0 && n % POOL.length === 0;
        if (again) setSent(SENT_AT_START);
        setTotal((t) => (again ? TOTAL_AT_START : t) + 1);
      });
      // 3. matched, or one line held for a person
      later(1900, () => setStatus(n, next.check ? "review" : "ready"));
      // 4. approved on the desk and sent to SoftOne
      later(next.check ? 3300 : 3000, () => {
        setStatus(n, "sent");
        setSent((s) => s + 1);
      });
      later(4300, () => arrive(n + 1));
    }

    later(900, () => arrive(0));
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, []);

  return (
    <>
      {courier && (
        <span key={courier.key} aria-hidden="true">
          <span className="ping-phone"></span>
          <span className="courier float">
            <Chip channel={courier.channel} size={42} />
          </span>
        </span>
      )}
      <div
        className="float card"
        style={{
          position: "absolute",
          boxSizing: "border-box",
          background: "#fff",
          borderRadius: "20px",
          padding: "20px 22px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          fontFamily: "Inter, system-ui, sans-serif",
          color: INK,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "4px 12px",
          }}
        >
          <div>
            <div className="lab" style={{ color: INK2, whiteSpace: "nowrap" }}>
              {t("Sent to SoftOne today")}
            </div>
            <div
              className="big"
              style={{
                fontSize: "42px",
                fontWeight: 500,
                letterSpacing: "-0.04em",
                lineHeight: 1.1,
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap",
              }}
            >
              <span key={sent} className="tick" style={{ display: "inline-block" }}>
                {sent}
              </span>
              <span style={{ color: "#8C8982" }}>
                {" / "}
                <span key={total} className="tick" style={{ display: "inline-block" }}>
                  {total}
                </span>
              </span>
            </div>
          </div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              marginBottom: "8px",
              fontSize: "12px",
              fontWeight: 500,
              color: "#0F6B46",
              background: "#DDF3E6",
              borderRadius: "999px",
              padding: "4px 10px",
              whiteSpace: "nowrap",
            }}
          >
            <span
              aria-hidden="true"
              className="pulse"
              style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#17A866" }}
            ></span>
            {t("SoftOne connected")}
          </span>
        </div>
        <div aria-hidden="true" style={{ height: "8px", borderRadius: "999px", background: "#EEEEF1" }}>
          <div
            className="feed-bar"
            style={{
              width: `${Math.round((sent / total) * 1000) / 10}%`,
              height: "8px",
              borderRadius: "999px",
              background: "#2563EB",
            }}
          ></div>
        </div>
        <ul
          ref={listRef}
          className="feed-list"
          style={{ listStyle: "none", margin: 0, padding: 0, overflow: "hidden" }}
        >
          {orders.map((o) => (
            <li
              key={o.id}
              className={o.fresh ? "feed-row enter" : "feed-row"}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                height: "55px",
                boxSizing: "border-box",
                borderTop: `1px solid ${LINE}`,
                overflow: "hidden",
              }}
            >
              <Chip channel={o.channel} size={32} />
              <span style={{ flex: "1 1 auto", minWidth: 0 }}>
                <span
                  style={{
                    display: "block",
                    fontSize: "14px",
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {t(o.who)}
                </span>
                <span
                  key={o.status}
                  className={o.fresh ? "swap" : undefined}
                  style={{
                    display: "block",
                    fontFamily: MONO,
                    fontSize: "11px",
                    color: INK2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {meta(o, t)}
                </span>
              </span>
              <span
                key={o.status}
                className={o.fresh ? "swap" : undefined}
                style={{
                  flex: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: PILL[o.status].fg,
                  background: PILL[o.status].bg,
                  borderRadius: "999px",
                  padding: "3px 9px",
                  whiteSpace: "nowrap",
                }}
              >
                {t(PILL[o.status].text)}
                {o.status === "reading" && (
                  <span aria-hidden="true" className="dots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
