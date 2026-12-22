/** Four costs of typing orders by hand. */
export default function Problem() {
  return (
    <section
      id="problem"
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "0 32px",
        boxSizing: "border-box",
        paddingTop: "112px",
        display: "flex",
        flexDirection: "column",
        gap: "40px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="lab" style={{}}>
          // The problem
        </div>
        <h2
          style={{
            margin: "0",
            fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
            fontWeight: "400",
            fontSize: "clamp(34px, 4vw, 52px)",
            lineHeight: "1.04",
            letterSpacing: "-0.02em",
          }}
        >
          Manual order entry takes the morning.
        </h2>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0 32px" }}>
        <div
          style={{
            flex: "1 1 220px",
            minWidth: "0",
            borderTop: "1px solid #16150F",
            padding: "18px 0 28px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <span className="lab">01</span>
          <span
            style={{
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontSize: "26px",
              lineHeight: "1.15",
            }}
          >
            Orders wait overnight
          </span>
          <span style={{ fontSize: "15px", color: "#5B584F" }}>
            Voice notes and texts sent after closing sit unread until someone gets in.
          </span>
        </div>
        <div
          style={{
            flex: "1 1 220px",
            minWidth: "0",
            borderTop: "1px solid #16150F",
            padding: "18px 0 28px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <span className="lab">02</span>
          <span
            style={{
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontSize: "26px",
              lineHeight: "1.15",
            }}
          >
            Typing instead of selling
          </span>
          <span style={{ fontSize: "15px", color: "#5B584F" }}>
            Your best people spend the morning copying messages into SoftOne.
          </span>
        </div>
        <div
          style={{
            flex: "1 1 220px",
            minWidth: "0",
            borderTop: "1px solid #16150F",
            padding: "18px 0 28px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <span className="lab">03</span>
          <span
            style={{
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontSize: "26px",
              lineHeight: "1.15",
            }}
          >
            Mistakes reach the truck
          </span>
          <span style={{ fontSize: "15px", color: "#5B584F" }}>
            A case typed as a kilo is found at the customer’s door.
          </span>
        </div>
        <div
          style={{
            flex: "1 1 220px",
            minWidth: "0",
            borderTop: "1px solid #16150F",
            padding: "18px 0 28px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <span className="lab">04</span>
          <span
            style={{
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontSize: "26px",
              lineHeight: "1.15",
            }}
          >
            It lives in one head
          </span>
          <span style={{ fontSize: "15px", color: "#5B584F" }}>
            Only one person knows what each taverna means by “the usual”.
          </span>
        </div>
      </div>
    </section>
  );
}
