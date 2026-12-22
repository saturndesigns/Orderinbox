/** Closing call to action and footer. */
export default function Closing() {
  return (
    <section id="start" style={{ background: "#16150F", color: "#F5F3EE" }}>
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 32px",
          boxSizing: "border-box",
          paddingTop: "112px",
          paddingBottom: "40px",
          display: "flex",
          flexDirection: "column",
          gap: "88px",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "32px 64px",
          }}
        >
          <img
            className="bob hide-sm"
            src="/img/sandal.webp"
            alt=""
            style={{
              position: "absolute",
              right: "0",
              top: "-128px",
              width: "200px",
              transformOrigin: "center",
            }}
          />
          <div
            style={{
              flex: "2 1 520px",
              minWidth: "0",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <div className="lab" style={{ color: "#C9C5B9" }}>
              // Get started
            </div>
            <h2
              style={{
                margin: "0",
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontWeight: "400",
                fontSize: "clamp(38px, 4.6vw, 68px)",
                lineHeight: "1.04",
                letterSpacing: "-0.02em",
              }}
            >
              Stop typing orders.
              <br />
              Let Hermes carry them.
            </h2>
          </div>
          <div
            style={{
              flex: "1 1 300px",
              minWidth: "0",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <p style={{ margin: "0", fontSize: "17px", color: "#C9C5B9" }}>
              Send us a day of your real orders. We will show you how they look as drafts in SoftOne.
            </p>
            <div className="lab" style={{ color: "#C9C5B9" }}>
              [YOUR PRICE] per month · [TRIAL OR PILOT TERMS]
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <a id="cta-close" className="btn w" href="#">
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
              <a
                className="btn"
                href="#how"
                style={{ color: "#F5F3EE", boxShadow: "inset 0 0 0 1px #F5F3EE99" }}
              >
                See a sample order
              </a>
            </div>
          </div>
        </div>
        <footer
          className="foot"
          style={{
            borderTop: "1px solid #3A382F",
            paddingTop: "32px",
            display: "flex",
            flexWrap: "wrap",
            gap: "32px 64px",
            justifyContent: "space-between",
          }}
        >
          <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <span
              style={{ fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif", fontSize: "24px" }}
            >
              Order Inbox
            </span>
            <span style={{ fontSize: "14px", color: "#C9C5B9" }}>
              Every order, in one place, ready for SoftOne.
            </span>
          </div>
          <nav aria-label="Product" style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
              Product
            </div>
            <a href="#product">Overview</a>
            <a href="#product">Order queue</a>
            <a href="#how">Product matching</a>
            <a href="#erp">SoftOne connection</a>
          </nav>
          <nav aria-label="Company" style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
              Company
            </div>
            <a href="#">About</a>
            <a href="#">Contact</a>
            <a href="#start">Pricing</a>
          </nav>
          <nav aria-label="Legal" style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div className="lab" style={{ color: "#C9C5B9", marginBottom: "8px" }}>
              Legal
            </div>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </nav>
        </footer>
      </div>
    </section>
  );
}
