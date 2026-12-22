/** ERP band on the harbour painting. Replace the two name tiles with the official logos. */
export default function Erp() {
  return (
    <section
      id="erp"
      style={{ position: "relative", overflow: "hidden", background: "#2C4A52", color: "#fff" }}
    >
      <img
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
            // Your ERP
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
            Your ERP stays in charge.
          </h2>
          <p style={{ margin: "0", maxWidth: "460px", fontSize: "16px", color: "#E4EAF6" }}>
            Approved orders arrive as draft sales orders with your own customer and product codes. Products,
            units and prices are read from the ERP, so nothing is kept twice.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <a id="cta-erp" className="btn w" href="#start">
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
            SoftOne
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
            Pylon
          </div>
          <div
            style={{
              flex: "1 1 150px",
              maxWidth: "220px",
              aspectRatio: "3 / 2",
              boxSizing: "border-box",
              borderRadius: "14px",
              background: "#0b122080",
              boxShadow: "inset 0 0 0 1px #ffffffb3",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              textAlign: "center",
              padding: "12px",
            }}
          >
            <span
              style={{ fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif", fontSize: "21px" }}
            >
              Another ERP?
            </span>
            <a
              href="#"
              style={{
                color: "#fff",
                fontSize: "14px",
                minHeight: "44px",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Ask us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
