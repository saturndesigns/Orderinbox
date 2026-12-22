/** Customer quote. Placeholder copy until there is a pilot customer. */
export default function Quote() {
  return (
    <section
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "0 32px",
        boxSizing: "border-box",
        paddingTop: "48px",
        paddingBottom: "104px",
      }}
    >
      <figure
        style={{
          margin: "0",
          background: "#FFFFFF",
          boxShadow: "inset 0 0 0 1px #DBD7CC",
          borderRadius: "6px",
          padding: "clamp(24px, 4vw, 56px)",
          display: "flex",
          flexWrap: "wrap",
          gap: "24px 56px",
          alignItems: "flex-end",
        }}
      >
        <blockquote
          style={{
            margin: "0",
            flex: "2 1 420px",
            minWidth: "0",
            fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
            fontSize: "clamp(26px, 2.8vw, 38px)",
            lineHeight: "1.15",
          }}
        >
          [PILOT CUSTOMER QUOTE: what changed on their order desk in the first weeks]
        </blockquote>
        <figcaption style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ fontWeight: "600" }}>[NAME]</span>
          <span style={{ fontSize: "14px", color: "#5B584F" }}>[ROLE] · [WHOLESALER]</span>
          <span className="lab" style={{ marginTop: "12px" }}>
            [RESULT, e.g. hours saved per week]
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
