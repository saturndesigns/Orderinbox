import type { CSSProperties } from "react";
import ChannelMark from "@/components/ChannelMark";

/** Full-bleed painted hero: headline, Hermes, and the order card in front of him. The menu sits over it (SiteNav). */
export default function Hero() {
  return (
    <section
      className="hero"
      style={{ position: "relative", overflow: "hidden", background: "#2B3F63", color: "#fff" }}
    >
      <img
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
            // Order Inbox for food wholesalers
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
            Every order
            <br />
            finds its way.
          </h1>
          <p style={{ margin: "0", maxWidth: "450px", fontSize: "18px", color: "#F1EEE6" }}>
            Viber, WhatsApp, SMS, email, phone and photo orders become draft sales orders in SoftOne. Your
            team approves. Order Inbox does the typing.
          </p>
          <div className="ctas" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <a id="cta-hero" className="btn w" href="#start">
              Book a demo{" "}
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
              See a sample order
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
              Your customers change nothing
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
              Works with SoftOne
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
              You approve every order
            </li>
          </ul>
        </div>
        <div className="stage3">
          <img
            className="herm3"
            src="/img/hermes.webp"
            alt="Marble statue of Hermes in a winged helmet, reading a phone and carrying a crate of fruit"
          />
          <span
            className="fly float d-only"
            role="img"
            aria-label="Viber"
            style={
              {
                position: "absolute",
                left: "15.5%",
                top: "67.0%",
                width: "42px",
                height: "42px",
                margin: "-21px 0 0 -21px",
                borderRadius: "13px",
                background: "#7C5CE0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(-8deg)",
                "--dx": "-72px",
                "--dy": "-66px",
                "--r": "-8deg",
                animationDelay: "0.00s",
              } as CSSProperties
            }
          >
            <ChannelMark channel="viber" size={42} radius={13} decorative>
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flex: "none" }}
              >
                <path d="M4 5h16v11H9l-5 4z" />
              </svg>
            </ChannelMark>
          </span>
          <span
            className="fly float d-only"
            role="img"
            aria-label="WhatsApp"
            style={
              {
                position: "absolute",
                left: "23.5%",
                top: "61.0%",
                width: "42px",
                height: "42px",
                margin: "-21px 0 0 -21px",
                borderRadius: "13px",
                background: "#25A862",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(6deg)",
                "--dx": "-127px",
                "--dy": "-26px",
                "--r": "6deg",
                animationDelay: "0.28s",
              } as CSSProperties
            }
          >
            <ChannelMark channel="whatsapp" size={42} radius={13} decorative>
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flex: "none" }}
              >
                <path d="M4 5h16v11H9l-5 4z" />
              </svg>
            </ChannelMark>
          </span>
          <span
            className="fly float d-only"
            role="img"
            aria-label="SMS"
            style={
              {
                position: "absolute",
                left: "31.5%",
                top: "65.5%",
                width: "42px",
                height: "42px",
                margin: "-21px 0 0 -21px",
                borderRadius: "13px",
                background: "#3B82F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(-5deg)",
                "--dx": "-182px",
                "--dy": "-56px",
                "--r": "-5deg",
                animationDelay: "0.56s",
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flex: "none" }}
            >
              <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
              <path d="M10.5 18h3" />
            </svg>
          </span>
          <span
            className="fly float d-only"
            role="img"
            aria-label="Email"
            style={
              {
                position: "absolute",
                left: "39.5%",
                top: "59.5%",
                width: "42px",
                height: "42px",
                margin: "-21px 0 0 -21px",
                borderRadius: "13px",
                background: "#E0523A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(8deg)",
                "--dx": "-237px",
                "--dy": "-16px",
                "--r": "8deg",
                animationDelay: "0.84s",
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flex: "none" }}
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </span>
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
              color: "#16150F",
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
                <div className="lab" style={{ color: "#5B584F", whiteSpace: "nowrap" }}>
                  Sent to SoftOne today
                </div>
                <div
                  className="big"
                  style={{
                    fontSize: "42px",
                    fontWeight: "500",
                    letterSpacing: "-0.04em",
                    lineHeight: "1.1",
                    color: "#16150F",
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                  }}
                >
                  18<span style={{ color: "#A3A19A" }}> / 24</span>
                </div>
              </div>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  marginBottom: "8px",
                  fontSize: "12px",
                  fontWeight: "500",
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
                SoftOne connected
              </span>
            </div>
            <div aria-hidden="true" style={{ height: "8px", borderRadius: "999px", background: "#EEEEF1" }}>
              <div
                style={{ width: "75%", height: "8px", borderRadius: "999px", background: "#2563EB" }}
              ></div>
            </div>
            <ul style={{ listStyle: "none", margin: "0", padding: "0" }}>
              <li
                className=""
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 0",
                  borderTop: "1px solid #E6E6EA",
                }}
              >
                <ChannelMark channel="viber" size={32} radius={10}>
                  <span
                    aria-hidden="true"
                    style={{
                      flex: "none",
                      width: "32px",
                      height: "32px",
                      borderRadius: "10px",
                      background: "#7C5CE0",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M4 5h16v11H9l-5 4z" />
                    </svg>
                  </span>
                </ChannelMark>
                <span style={{ flex: "1 1 auto", minWidth: "0" }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#16150F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Platanos Taverna
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: "11px",
                      color: "#5B584F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Viber · 3 lines · 08:42
                  </span>
                </span>
                <span
                  style={{
                    flex: "none",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#9A3D06",
                    background: "#FCEBDD",
                    borderRadius: "999px",
                    padding: "3px 9px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Needs review
                </span>
              </li>
              <li
                className=""
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 0",
                  borderTop: "1px solid #E6E6EA",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "32px",
                    height: "32px",
                    borderRadius: "10px",
                    background: "#2FA866",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flex: "none" }}
                  >
                    <path d="M6 3h4l1.5 5-2.5 1.5a12 12 0 0 0 5.5 5.5L16 12.5l5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z" />
                  </svg>
                </span>
                <span style={{ flex: "1 1 auto", minWidth: "0" }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#16150F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Café Aigli
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: "11px",
                      color: "#5B584F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Phone · 6 lines · 08:15
                  </span>
                </span>
                <span
                  style={{
                    flex: "none",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#0F6B46",
                    background: "#DDF3E6",
                    borderRadius: "999px",
                    padding: "3px 9px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Sent
                </span>
              </li>
              <li
                className=""
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 0",
                  borderTop: "1px solid #E6E6EA",
                }}
              >
                <ChannelMark channel="whatsapp" size={32} radius={10}>
                  <span
                    aria-hidden="true"
                    style={{
                      flex: "none",
                      width: "32px",
                      height: "32px",
                      borderRadius: "10px",
                      background: "#25A862",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M4 5h16v11H9l-5 4z" />
                    </svg>
                  </span>
                </ChannelMark>
                <span style={{ flex: "1 1 auto", minWidth: "0" }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#16150F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Nikos Grill
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: "11px",
                      color: "#5B584F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    WhatsApp · 4 lines · 07:58
                  </span>
                </span>
                <span
                  style={{
                    flex: "none",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#0F6B46",
                    background: "#DDF3E6",
                    borderRadius: "999px",
                    padding: "3px 9px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Sent
                </span>
              </li>
              <li
                className=""
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 0",
                  borderTop: "1px solid #E6E6EA",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "32px",
                    height: "32px",
                    borderRadius: "10px",
                    background: "#D9981A",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flex: "none" }}
                  >
                    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                    <circle cx="12" cy="13" r="3.5" />
                  </svg>
                </span>
                <span style={{ flex: "1 1 auto", minWidth: "0" }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#16150F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Thalassa Meze
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: "11px",
                      color: "#5B584F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Photo · 11 lines · 07:40
                  </span>
                </span>
                <span
                  style={{
                    flex: "none",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#1D4ED8",
                    background: "#E3ECFE",
                    borderRadius: "999px",
                    padding: "3px 9px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Ready
                </span>
              </li>
              <li
                className="row-x"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 0",
                  borderTop: "1px solid #E6E6EA",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "32px",
                    height: "32px",
                    borderRadius: "10px",
                    background: "#3B82F6",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flex: "none" }}
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </span>
                <span style={{ flex: "1 1 auto", minWidth: "0" }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#16150F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Akti Hotel
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: "11px",
                      color: "#5B584F",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Email · 18 lines · 07:22
                  </span>
                </span>
                <span
                  style={{
                    flex: "none",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#0F6B46",
                    background: "#DDF3E6",
                    borderRadius: "999px",
                    padding: "3px 9px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Sent
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
