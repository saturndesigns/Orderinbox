/** Three product facts on the sea at dusk. */
export default function Numbers() {
  return (
    <section
      style={{
        margin: "0 auto",
        padding: "0 32px",
        boxSizing: "border-box",
        maxWidth: "1376px",
        paddingTop: "104px",
      }}
    >
      <div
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
          className="colm"
          src="/img/column.webp"
          alt="Ionic column carrying three marble crates of tomatoes, lemons and oil bottles"
          style={{ position: "absolute", display: "block", right: "4%", bottom: "0", height: "96%" }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "620px",
          }}
        >
          <div className="lab" style={{ color: "#fff" }}>
            // Order Inbox in numbers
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
            A small set of numbers, because the idea is simple.
          </h2>
        </div>
        <div
          style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: "28px", maxWidth: "760px" }}
        >
          <div
            style={{
              flex: "1 1 180px",
              minWidth: "0",
              borderTop: "1px solid #ffffffb3",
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
              6
            </div>
            <div className="lab" style={{ color: "#fff" }}>
              Channels
            </div>
            <div style={{ fontSize: "14px", color: "#F1EEE6" }}>
              Viber, WhatsApp, SMS, email, phone and photo.
            </div>
          </div>
          <div
            style={{
              flex: "1 1 180px",
              minWidth: "0",
              borderTop: "1px solid #ffffffb3",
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
              Inbox
            </div>
            <div style={{ fontSize: "14px", color: "#F1EEE6" }}>One queue for the whole desk.</div>
          </div>
          <div
            style={{
              flex: "1 1 180px",
              minWidth: "0",
              borderTop: "1px solid #ffffffb3",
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
              Sent unapproved
            </div>
            <div style={{ fontSize: "14px", color: "#F1EEE6" }}>A person signs off every order.</div>
          </div>
        </div>
      </div>
    </section>
  );
}
