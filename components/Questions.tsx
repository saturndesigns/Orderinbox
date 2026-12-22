/** Questions wholesalers ask first. */
export default function Questions() {
  return (
    <section style={{ background: "#FFFFFF", borderTop: "1px solid #DBD7CC" }}>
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
            // Questions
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
            What wholesalers ask first.
          </h2>
          <img
            className="bob hide-sm"
            src="/img/owl.webp"
            alt="Marble owl of Athena"
            style={{ display: "block", width: "200px", marginTop: "24px" }}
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
              Do my customers need an app?
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              No. They keep sending orders the way they do today. Nothing changes on their side.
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
              Does it send orders on its own?
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              No. Every order waits for someone on your desk to approve it. Lines it is unsure of are marked.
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
              How accurate is it?
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              Every order shows what it understood beside the original message, and lines it is unsure of are
              marked, so a wrong line is easy to catch before you approve.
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
              Does it read Greek, Greeklish and handwriting?
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              Yes. Typed Greek and Greeklish, voice notes, and photos of handwritten lists.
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
              Which ERP does it work with?
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              SoftOne and Pylon. [OTHER ERPS, IF PLANNED]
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
              How long does setup take?
            </dt>
            <dd style={{ flex: "1.4 1 300px", margin: "0", fontSize: "15px", color: "#5B584F" }}>
              We connect SoftOne, load your catalogue and switch on one channel at a time.
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
