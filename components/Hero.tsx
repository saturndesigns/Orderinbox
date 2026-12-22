import type { CSSProperties } from "react";

/** Full-bleed painted hero: navigation, headline, Hermes and the floating order UI. */
export default function Hero() {
  return (
    <section style={{ position: "relative", overflow: "hidden", background: "#2B3F63", color: "#fff" }}>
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
      <header
        style={{
          zIndex: "2",
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 32px",
          boxSizing: "border-box",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px 24px",
          paddingTop: "20px",
          paddingBottom: "20px",
          position: "relative",
        }}
      >
        <a
          href="#"
          style={{
            color: "#fff",
            textDecoration: "none",
            fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
            fontSize: "24px",
            letterSpacing: "-0.01em",
            minHeight: "44px",
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          Order Inbox
        </a>
        <nav
          className="nav navl"
          aria-label="Main"
          style={{ display: "flex", flexWrap: "wrap", gap: "4px 32px" }}
        >
          <a href="#product">Product</a>
          <a href="#how">How it works</a>
          <a href="#wholesalers">For wholesalers</a>
          <a href="#start">Pricing</a>
        </nav>
        <div style={{ display: "flex", gap: "8px" }}>
          <a className="btn" style={{ color: "#fff", boxShadow: "inset 0 0 0 1px #ffffffb3" }} href="#">
            Log in
          </a>
          <a className="btn w" href="#start">
            Book a demo
          </a>
        </div>
      </header>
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
        <div
          style={{
            position: "relative",
            flex: "1 1 480px",
            minWidth: "0",
            boxSizing: "border-box",
            padding: "clamp(24px, 5vw, 72px) clamp(32px, 7vw, 120px) clamp(40px, 6vw, 88px)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: "26px",
          }}
        >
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
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <a className="btn w" href="#start">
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
        <div
          className="stage"
          style={{ position: "relative", flex: "1 1 460px", minWidth: "0", minHeight: "640px" }}
        >
          <img
            className="herm"
            src="/img/hermes.webp"
            alt="Marble statue of Hermes in a winged helmet, reading a phone and carrying a crate of fruit"
            style={{
              position: "absolute",
              display: "block",
              right: "0",
              bottom: "0",
              width: "88%",
              maxWidth: "560px",
            }}
          />
          <span
            className="fly float hide-sm"
            role="img"
            aria-label="Viber"
            style={
              {
                position: "absolute",
                left: "19.5%",
                top: "49.7%",
                width: "46px",
                height: "46px",
                margin: "-23px 0 0 -23px",
                borderRadius: "14px",
                background: "#7C5CE0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(-8deg)",
                "--dx": "36px",
                "--dy": "47px",
                "--r": "-8deg",
                animationDelay: "0.00s",
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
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
          <span
            className="fly float hide-sm"
            role="img"
            aria-label="WhatsApp"
            style={
              {
                position: "absolute",
                left: "12.8%",
                top: "43.1%",
                width: "46px",
                height: "46px",
                margin: "-23px 0 0 -23px",
                borderRadius: "14px",
                background: "#25A862",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(6deg)",
                "--dx": "80px",
                "--dy": "89px",
                "--r": "6deg",
                animationDelay: "0.28s",
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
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
          <span
            className="fly float hide-sm"
            role="img"
            aria-label="SMS"
            style={
              {
                position: "absolute",
                left: "5.2%",
                top: "38.4%",
                width: "46px",
                height: "46px",
                margin: "-23px 0 0 -23px",
                borderRadius: "14px",
                background: "#3B82F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(-5deg)",
                "--dx": "130px",
                "--dy": "119px",
                "--r": "-5deg",
                animationDelay: "0.56s",
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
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
            className="fly float hide-sm"
            role="img"
            aria-label="Email"
            style={
              {
                position: "absolute",
                left: "-3.0%",
                top: "36.2%",
                width: "46px",
                height: "46px",
                margin: "-23px 0 0 -23px",
                borderRadius: "14px",
                background: "#E0523A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(8deg)",
                "--dx": "184px",
                "--dy": "133px",
                "--r": "8deg",
                animationDelay: "0.84s",
              } as CSSProperties
            }
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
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
            className="float ui-a"
            style={{
              position: "absolute",
              left: "-6%",
              top: "12%",
              width: "290px",
              maxWidth: "80%",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "16px 16px 16px 4px",
              padding: "14px 16px",
              fontFamily: "Inter, system-ui, sans-serif",
              color: "#16150F",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span
                aria-hidden="true"
                style={{
                  flex: "none",
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: "#7C5CE0",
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
                  style={{ flex: "none" }}
                >
                  <path d="M4 5h16v11H9l-5 4z" />
                </svg>
              </span>
              <span style={{ flex: "1 1 auto", minWidth: "0" }}>
                <span style={{ display: "block", fontSize: "13px", fontWeight: "600" }}>
                  Platanos Taverna
                </span>
                <span
                  style={{
                    display: "block",
                    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                    fontSize: "10px",
                    color: "#5B584F",
                  }}
                >
                  Viber · 08:42
                </span>
              </span>
            </div>
            <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.4" }}>
              Morning, I need 2 cs feta, 5 kg tomatoes and 3 olive oil 5l. Thanks!
            </p>
          </div>
          <div
            className="float ui-b"
            style={{
              position: "absolute",
              left: "-15%",
              bottom: "4%",
              width: "290px",
              maxWidth: "88%",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "16px",
              padding: "16px",
              fontFamily: "Inter, system-ui, sans-serif",
              color: "#16150F",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 10px",
                  borderRadius: "10px",
                  background: "#F7F7F8",
                }}
              >
                <span
                  style={{
                    flex: "none",
                    minWidth: "50px",
                    boxSizing: "border-box",
                    textAlign: "center",
                    padding: "3px 6px",
                    borderRadius: "7px",
                    background: "#fff",
                    boxShadow: "inset 0 0 0 1px #E6E6EA",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  2 <span style={{ fontWeight: "400", color: "#5B584F", fontSize: "11px" }}>cs</span>
                </span>
                <span
                  style={{
                    flex: "1 1 auto",
                    minWidth: "0",
                    fontSize: "13px",
                    fontWeight: "500",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  Feta PDO 2 kg
                </span>
                <span
                  style={{
                    flex: "none",
                    width: "18px",
                    height: "18px",
                    borderRadius: "50%",
                    background: "#10B981",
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
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flex: "none" }}
                  >
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 10px",
                  borderRadius: "10px",
                  background: "#F7F7F8",
                }}
              >
                <span
                  style={{
                    flex: "none",
                    minWidth: "50px",
                    boxSizing: "border-box",
                    textAlign: "center",
                    padding: "3px 6px",
                    borderRadius: "7px",
                    background: "#fff",
                    boxShadow: "inset 0 0 0 1px #E6E6EA",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  5 <span style={{ fontWeight: "400", color: "#5B584F", fontSize: "11px" }}>kg</span>
                </span>
                <span
                  style={{
                    flex: "1 1 auto",
                    minWidth: "0",
                    fontSize: "13px",
                    fontWeight: "500",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  Tomatoes, class A
                </span>
                <span
                  style={{
                    flex: "none",
                    width: "18px",
                    height: "18px",
                    borderRadius: "50%",
                    background: "#10B981",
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
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flex: "none" }}
                  >
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 10px",
                  borderRadius: "10px",
                  background: "#F7F7F8",
                }}
              >
                <span
                  style={{
                    flex: "none",
                    minWidth: "50px",
                    boxSizing: "border-box",
                    textAlign: "center",
                    padding: "3px 6px",
                    borderRadius: "7px",
                    background: "#fff",
                    boxShadow: "inset 0 0 0 1px #E8792B",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  3 <span style={{ fontWeight: "400", color: "#5B584F", fontSize: "11px" }}>pcs</span>
                </span>
                <span
                  style={{
                    flex: "1 1 auto",
                    minWidth: "0",
                    fontSize: "13px",
                    fontWeight: "500",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  Olive oil 5 L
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
                  Review
                </span>
              </div>
            </div>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                minHeight: "38px",
                borderRadius: "10px",
                background: "#2563EB",
                color: "#fff",
                fontSize: "13px",
                fontWeight: "500",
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
                style={{ flex: "none", transform: "rotate(-90deg)" }}
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              Approve and send
            </span>
          </div>
          <div
            className="float hide-sm"
            style={{
              position: "absolute",
              right: "4%",
              top: "7%",
              background: "#fff",
              borderRadius: "999px",
              padding: "8px 14px 8px 8px",
              fontFamily: "Inter, system-ui, sans-serif",
              color: "#16150F",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <span
              style={{
                width: "24px",
                height: "24px",
                borderRadius: "50%",
                background: "#10B981",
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
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flex: "none" }}
              >
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
            <span style={{ fontSize: "13px", fontWeight: "500", whiteSpace: "nowrap" }}>Sent to SoftOne</span>
            <span style={{ fontSize: "12px", color: "#5B584F", whiteSpace: "nowrap" }}>Café Aigli</span>
          </div>
        </div>
      </div>
    </section>
  );
}
