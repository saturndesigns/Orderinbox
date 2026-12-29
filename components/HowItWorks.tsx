import ChannelMark from "@/components/ChannelMark";
import { Mark } from "@/components/Mark";
import TabsControl from "@/components/TabsControl";
import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/HowItWorks";
import gpt from "@/i18n/gpt/HowItWorks";
/** Four tabs, each with a product screen: understands, matches, checks, posts. TabsControl runs them:
 * slow autoplay while on screen, pause under the pointer, and a chosen tab stays put.
 * Each caption splits the work in two: what Order Inbox handles and what you decide.
 * In each, a statue stands in the painting beside the screen (hidden on phones). */
export default function HowItWorks({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  return (
    <section
      id="how"
      style={{
        margin: "0 auto",
        padding: "0 32px",
        boxSizing: "border-box",
        maxWidth: "1376px",
        paddingTop: "112px",
        display: "flex",
        flexDirection: "column",
        gap: "40px",
      }}
    >
      <TabsControl />
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          boxSizing: "border-box",
          width: "100%",
          padding: "0",
          display: "flex",
          flexWrap: "wrap",
          gap: "24px 64px",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{ flex: "2 1 480px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px" }}
        >
          <div className="lab" style={{}}>
            {t("// How it works")}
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
            {t("Read, matched, checked, posted.")}
          </h2>
        </div>
        <p style={{ flex: "1 1 280px", margin: "0", fontSize: "16px", color: "#5B584F" }}>
          {t(
            "Order Inbox works through every order the way your most experienced person would, in four steps.",
          )}
        </p>
      </div>
      <div>
        <ul
          className="tabs"
          role="tablist"
          style={{
            listStyle: "none",
            margin: "0",
            padding: "0",
            display: "flex",
            flexWrap: "wrap",
            boxShadow: "inset 0 0 0 1px #DBD7CC",
            borderRadius: "12px 12px 0 0",
            overflow: "hidden",
            background: "#fff",
          }}
        >
          <li
            className="tab on"
            role="tab"
            aria-selected="true"
            tabIndex={0}
            style={{
              flex: "1 1 150px",
              position: "relative",
              overflow: "hidden",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              borderRight: "1px solid #DBD7CC",
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: "11px" }}>
              [01]
            </span>
            <span
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: "12px",
                letterSpacing: ".06em",
                textTransform: "uppercase",
              }}
            >
              {t("Understands")}
            </span>
            <span
              aria-hidden="true"
              className="bar"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                bottom: "0",
                height: "3px",
                background: "#A9C77B",
                transformOrigin: "left",
              }}
            ></span>
          </li>
          <li
            className="tab"
            role="tab"
            aria-selected="false"
            tabIndex={-1}
            style={{
              flex: "1 1 150px",
              position: "relative",
              overflow: "hidden",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              borderRight: "1px solid #DBD7CC",
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: "11px" }}>
              [02]
            </span>
            <span
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: "12px",
                letterSpacing: ".06em",
                textTransform: "uppercase",
              }}
            >
              {t("Matches")}
            </span>
            <span
              aria-hidden="true"
              className="bar"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                bottom: "0",
                height: "3px",
                background: "#A9C77B",
                transformOrigin: "left",
              }}
            ></span>
          </li>
          <li
            className="tab"
            role="tab"
            aria-selected="false"
            tabIndex={-1}
            style={{
              flex: "1 1 150px",
              position: "relative",
              overflow: "hidden",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              borderRight: "1px solid #DBD7CC",
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: "11px" }}>
              [03]
            </span>
            <span
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: "12px",
                letterSpacing: ".06em",
                textTransform: "uppercase",
              }}
            >
              {t("Checks")}
            </span>
            <span
              aria-hidden="true"
              className="bar"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                bottom: "0",
                height: "3px",
                background: "#A9C77B",
                transformOrigin: "left",
              }}
            ></span>
          </li>
          <li
            className="tab"
            role="tab"
            aria-selected="false"
            tabIndex={-1}
            style={{
              flex: "1 1 150px",
              position: "relative",
              overflow: "hidden",
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              borderRight: "1px solid #DBD7CC",
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: "11px" }}>
              [04]
            </span>
            <span
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: "12px",
                letterSpacing: ".06em",
                textTransform: "uppercase",
              }}
            >
              {t("Posts")}
            </span>
            <span
              aria-hidden="true"
              className="bar"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                bottom: "0",
                height: "3px",
                background: "#A9C77B",
                transformOrigin: "left",
              }}
            ></span>
          </li>
        </ul>
        <div
          className="panels"
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: "0 0 20px 20px",
            minHeight: "600px",
            background: "#3F6C74",
          }}
        >
          <div
            className="t4 on"
            style={{
              position: "absolute",
              inset: "0",
              overflow: "hidden",
              background: "#4F7F87",
            }}
          >
            <img
              width={1152}
              height={864}
              loading="lazy"
              decoding="async"
              src="/img/harbour.jpg"
              alt=""
              style={{
                position: "absolute",
                inset: "0",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center",
                display: "block",
              }}
            />
            <div
              aria-hidden="true"
              className="hide-sm"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                top: "0",
                bottom: "0",
                background:
                  "linear-gradient(180deg, #14130fd9 0, #14130f8c 124px, #14130f38 270px, #14130f38 100%)",
              }}
            ></div>
            <img
              width={1248}
              height={832}
              loading="lazy"
              decoding="async"
              className="hide-sm"
              src="/img/hand.webp"
              alt=""
              style={{
                position: "absolute",
                display: "block",
                left: "0",
                top: "19%",
                width: "calc(45.6% + 60px)",
                zIndex: 2,
                filter: "brightness(.95) saturate(.92) drop-shadow(0 16px 22px #00000059)",
              }}
            />
            <div
              className="tcap"
              style={{
                position: "absolute",
                left: "0",
                top: "0",
                zIndex: 3,
                width: "calc(100% - min(66%, 860px) - clamp(12px, 3.5%, 44px))",
                boxSizing: "border-box",
                padding: "26px 28px 0 28px",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div className="lab" style={{ color: "#fff" }}>
                {t("// Understands")}
              </div>
              <div className="hd">
                <span className="hd-l">{t("Order Inbox handles")}</span>
                <span className="hd-t">
                  {t(
                    "Listens to voice notes and reads photos and handwriting, then splits them into order lines.",
                  )}
                </span>
              </div>
              <div className="hd">
                <span className="hd-l">{t("You decide")}</span>
                <span className="hd-t">{t("Nothing yet. The original stays beside it.")}</span>
              </div>
            </div>
            <div
              className="float win"
              style={{
                position: "absolute",
                right: "clamp(12px, 3.5%, 44px)",
                top: "36px",
                bottom: "-2px",
                width: "min(66%, 860px)",
                minWidth: "min(100% - 24px, 600px)",
                background: "#fff",
                borderRadius: "16px 16px 0 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "13px",
                color: "#16150F",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 14px",
                  borderBottom: "1px solid #E9E2D6",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "20px",
                    height: "20px",
                    borderRadius: "6px",
                    background: "#3F5A2A",
                    color: "#F5F3EE",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Mark size={12} />
                </span>
                <span style={{ fontWeight: "600" }}>Order Inbox</span>
                <span style={{ color: "#5B584F" }}>{t("/ Order")}</span>
                <span
                  className="hide-sm"
                  style={{
                    marginLeft: "auto",
                    width: "180px",
                    maxWidth: "30%",
                    height: "28px",
                    borderRadius: "8px",
                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 10px",
                    boxSizing: "border-box",
                    color: "#5B584F",
                    fontSize: "12px",
                  }}
                >
                  {t("Search orders")}
                </span>
                <span
                  className="av"
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: "#3F5A2A",
                    color: "#fff",
                    fontSize: "11px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  EL
                </span>
              </div>
              <div style={{ flex: "1 1 auto", minHeight: "0", display: "flex" }}>
                <div
                  aria-hidden="true"
                  className="hide-sm"
                  style={{
                    flex: "none",
                    width: "56px",
                    borderRight: "1px solid #E9E2D6",
                    background: "#FAF6EE",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "6px",
                    paddingTop: "12px",
                  }}
                >
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#EEF3E6",
                      color: "#3F5A2A",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M4 5h16v11H9l-5 4z" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
                      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7z" />
                      <circle cx="7.5" cy="17.5" r="1.8" />
                      <circle cx="17" cy="17.5" r="1.8" />
                    </svg>
                  </span>
                </div>
                <div
                  style={{
                    flex: "1 1 auto",
                    minWidth: "0",
                    padding: "16px 18px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px" }}>
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: "30px",
                        height: "30px",
                        borderRadius: "9px",
                        background: "#1E9E98",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ flex: "none" }}
                      >
                        <rect x="9" y="3" width="6" height="11" rx="3" />
                        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                      </svg>
                    </span>
                    <span>
                      <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>
                        {t("Platanos Taverna")}
                      </span>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                          fontSize: "11px",
                          color: "#5B584F",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("ORD-2291 · Voice note · 08:42")}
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
                      {t("Needs review")}
                    </span>
                    <span style={{ marginLeft: "auto", fontSize: "12px", color: "#5B584F" }}>
                      {t("Delivery Wed 23 Dec · 07:00")}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#16150F",
                      }}
                    >
                      <span
                        style={{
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
                          aria-hidden="true"
                          width="10"
                          height="10"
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
                      {t("Received")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="conn"
                      style={{ flex: "1 1 12px", height: "1px", background: "#0B9B6F" }}
                    ></span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#16150F",
                      }}
                    >
                      <span
                        style={{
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
                          aria-hidden="true"
                          width="10"
                          height="10"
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
                      {t("Read")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="conn"
                      style={{ flex: "1 1 12px", height: "1px", background: "#0B9B6F" }}
                    ></span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#16150F",
                      }}
                    >
                      <span
                        className="ping"
                        style={{
                          width: "16px",
                          height: "16px",
                          borderRadius: "50%",
                          background: "#3F5A2A",
                          boxSizing: "border-box",
                          border: "4px solid #BFD4FB",
                        }}
                      ></span>
                      {t("Review")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="conn"
                      style={{ flex: "1 1 12px", height: "1px", background: "#E4E4E7" }}
                    ></span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#5B584F",
                      }}
                    >
                      <span
                        style={{
                          width: "16px",
                          height: "16px",
                          borderRadius: "50%",
                          boxSizing: "border-box",
                          border: "1.5px solid #DDD4C3",
                        }}
                      ></span>
                      SoftOne
                    </span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                    <div
                      style={{
                        borderRadius: "12px",
                        boxShadow: "inset 0 0 0 1px #E9E2D6",
                        padding: "12px 14px",
                        flex: "1 1 260px",
                        minWidth: "0",
                      }}
                    >
                      <div
                        style={{ fontSize: "11px", fontWeight: "500", color: "#5B584F", marginBottom: "8px" }}
                      >
                        {t("Source · voice note")}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          background: "#FAF6EE",
                          borderRadius: "10px",
                          padding: "8px 10px",
                        }}
                      >
                        <span
                          style={{
                            flex: "none",
                            width: "26px",
                            height: "26px",
                            borderRadius: "50%",
                            background: "#3F5A2A",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <svg aria-hidden="true" width="10" height="10" viewBox="0 0 12 12">
                            <path d="M3 1.5v9l7-4.5z" fill="#fff" />
                          </svg>
                        </span>
                        <span
                          aria-hidden="true"
                          style={{
                            flex: "1 1 auto",
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                            overflow: "hidden",
                          }}
                        >
                          <span
                            style={{
                              width: "3px",
                              height: "8px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "14px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "22px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "12px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "26px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "18px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "10px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "24px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "16px",
                              borderRadius: "2px",
                              background: "#1E9E98",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "8px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "20px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "14px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "26px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "10px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "18px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "12px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "22px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "8px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "14px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                          <span
                            style={{
                              width: "3px",
                              height: "10px",
                              borderRadius: "2px",
                              background: "#D5D2CA",
                            }}
                          ></span>
                        </span>
                        <span
                          style={{
                            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                            fontSize: "11px",
                            color: "#5B584F",
                            whiteSpace: "nowrap",
                          }}
                        >
                          0:24
                        </span>
                      </div>
                      <p style={{ margin: "10px 0 0", fontSize: "13px", lineHeight: "1.8" }}>
                        {t("“Kalimera, send me")}{" "}
                        <span
                          style={{
                            boxShadow: "inset 0 0 0 1px #3F5A2A",
                            background: "#E3EFD8",
                            borderRadius: "5px",
                            padding: "1px 5px",
                          }}
                        >
                          {t("two cases of feta")}
                        </span>
                        ,{" "}
                        <span
                          style={{
                            boxShadow: "inset 0 0 0 1px #3F5A2A",
                            background: "#E3EFD8",
                            borderRadius: "5px",
                            padding: "1px 5px",
                          }}
                        >
                          {t("five kilos of tomatoes")}
                        </span>{" "}
                        {t("and")}{" "}
                        <span
                          style={{
                            boxShadow: "inset 0 0 0 1px #3F5A2A",
                            background: "#E3EFD8",
                            borderRadius: "5px",
                            padding: "1px 5px",
                          }}
                        >
                          {t("three of the big oil")}
                        </span>
                        {t(".”")}
                      </p>
                      <div style={{ marginTop: "8px", fontSize: "12px", color: "#5B584F" }}>
                        {t("Greek · transcribed and read in 6 s")}
                      </div>
                    </div>
                    <div
                      style={{
                        borderRadius: "12px",
                        boxShadow: "inset 0 0 0 1px #E9E2D6",
                        padding: "12px 14px",
                        flex: "1.1 1 280px",
                        minWidth: "0",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "11px",
                          fontWeight: "500",
                          color: "#5B584F",
                          marginBottom: "8px",
                        }}
                      >
                        <span>{t("Order lines · 3")}</span>
                        <span>{t("1 to check")}</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 10px",
                            borderRadius: "10px",
                            background: "#FAF6EE",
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
                              boxShadow: "inset 0 0 0 1px #E9E2D6",
                              fontWeight: "600",
                              fontSize: "13px",
                            }}
                          >
                            2{" "}
                            <span style={{ fontWeight: "400", color: "#5B584F", fontSize: "11px" }}>
                              {t("cs")}
                            </span>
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
                            {t("Feta PDO 2 kg")}
                          </span>
                          <span
                            style={{
                              flex: "none",
                              width: "18px",
                              height: "18px",
                              borderRadius: "50%",
                              background: "#0B9B6F",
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
                            background: "#FAF6EE",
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
                              boxShadow: "inset 0 0 0 1px #E9E2D6",
                              fontWeight: "600",
                              fontSize: "13px",
                            }}
                          >
                            5{" "}
                            <span style={{ fontWeight: "400", color: "#5B584F", fontSize: "11px" }}>kg</span>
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
                            {t("Tomatoes, class A")}
                          </span>
                          <span
                            style={{
                              flex: "none",
                              width: "18px",
                              height: "18px",
                              borderRadius: "50%",
                              background: "#0B9B6F",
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
                            background: "#FAF6EE",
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
                            3{" "}
                            <span style={{ fontWeight: "400", color: "#5B584F", fontSize: "11px" }}>
                              {t("pcs")}
                            </span>
                          </span>
                          <span
                            className="ol-name"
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
                            {t("Olive oil 5 L")}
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
                            {t("Review")}
                          </span>
                        </div>
                      </div>
                      <div
                        style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "10px" }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            minHeight: "30px",
                            padding: "0 12px",
                            borderRadius: "8px",
                            fontSize: "12px",
                            fontWeight: "500",
                            whiteSpace: "nowrap",
                            background: "#fff",
                            color: "#16150F",
                            boxShadow: "inset 0 0 0 1px #E9E2D6",
                          }}
                        >
                          {t("Reject")}
                        </span>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            minHeight: "30px",
                            padding: "0 12px",
                            borderRadius: "8px",
                            fontSize: "12px",
                            fontWeight: "500",
                            whiteSpace: "nowrap",
                            background: "#3F5A2A",
                            color: "#fff",
                          }}
                        >
                          {t("Approve and send")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="t4"
            style={{
              position: "absolute",
              inset: "0",
              overflow: "hidden",
              background: "#7C8152",
            }}
          >
            <img
              width={1152}
              height={864}
              loading="lazy"
              decoding="async"
              src="/img/grove.jpg"
              alt=""
              style={{
                position: "absolute",
                inset: "0",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center",
                display: "block",
              }}
            />
            <div
              aria-hidden="true"
              className="hide-sm"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                top: "0",
                bottom: "0",
                background:
                  "linear-gradient(180deg, #14130fd9 0, #14130f8c 124px, #14130f38 270px, #14130f38 100%)",
              }}
            ></div>
            <img
              width={895}
              height={1120}
              loading="lazy"
              decoding="async"
              className="hide-sm"
              src="/img/demeter.webp"
              alt=""
              style={{
                position: "absolute",
                display: "block",
                left: "5.5%",
                bottom: "-52px",
                width: "clamp(280px, 27.5%, 356px)",
                filter: "brightness(.95) saturate(.92) drop-shadow(0 16px 22px #00000059)",
              }}
            />
            <div
              aria-hidden="true"
              className="hide-sm"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                bottom: "0",
                height: "150px",
                background: "linear-gradient(180deg, #14130f00, #14130f99)",
              }}
            ></div>
            <div
              className="tcap"
              style={{
                position: "absolute",
                left: "0",
                top: "0",
                zIndex: 3,
                width: "calc(100% - min(66%, 860px) - clamp(12px, 3.5%, 44px))",
                boxSizing: "border-box",
                padding: "26px 28px 0 28px",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div className="lab" style={{ color: "#fff" }}>
                {t("// Matches")}
              </div>
              <div className="hd">
                <span className="hd-l">{t("Order Inbox handles")}</span>
                <span className="hd-t">{t("Finds the product and unit each customer means.")}</span>
              </div>
              <div className="hd">
                <span className="hd-l">{t("You decide")}</span>
                <span className="hd-t">{t("The product, when it isn’t sure. It remembers.")}</span>
              </div>
            </div>
            <div
              className="float win"
              style={{
                position: "absolute",
                right: "clamp(12px, 3.5%, 44px)",
                top: "36px",
                bottom: "-2px",
                width: "min(66%, 860px)",
                minWidth: "min(100% - 24px, 600px)",
                background: "#fff",
                borderRadius: "16px 16px 0 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "13px",
                color: "#16150F",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 14px",
                  borderBottom: "1px solid #E9E2D6",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "20px",
                    height: "20px",
                    borderRadius: "6px",
                    background: "#3F5A2A",
                    color: "#F5F3EE",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Mark size={12} />
                </span>
                <span style={{ fontWeight: "600" }}>Order Inbox</span>
                <span style={{ color: "#5B584F" }}>{t("/ Match product")}</span>
                <span
                  className="hide-sm"
                  style={{
                    marginLeft: "auto",
                    width: "180px",
                    maxWidth: "30%",
                    height: "28px",
                    borderRadius: "8px",
                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 10px",
                    boxSizing: "border-box",
                    color: "#5B584F",
                    fontSize: "12px",
                  }}
                >
                  {t("Search orders")}
                </span>
                <span
                  className="av"
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: "#3F5A2A",
                    color: "#fff",
                    fontSize: "11px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  EL
                </span>
              </div>
              <div style={{ flex: "1 1 auto", minHeight: "0", display: "flex" }}>
                <div
                  aria-hidden="true"
                  className="hide-sm"
                  style={{
                    flex: "none",
                    width: "56px",
                    borderRight: "1px solid #E9E2D6",
                    background: "#FAF6EE",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "6px",
                    paddingTop: "12px",
                  }}
                >
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M4 5h16v11H9l-5 4z" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#EEF3E6",
                      color: "#3F5A2A",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
                      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7z" />
                      <circle cx="7.5" cy="17.5" r="1.8" />
                      <circle cx="17" cy="17.5" r="1.8" />
                    </svg>
                  </span>
                </div>
                <div
                  style={{
                    flex: "1 1 auto",
                    minWidth: "0",
                    padding: "16px 18px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px" }}>
                    <span style={{ fontSize: "15px", fontWeight: "600" }}>{t("Match product")}</span>
                    <span
                      style={{
                        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                        fontSize: "11px",
                        color: "#5B584F",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {t("ORD-2291 · line 3")}
                    </span>
                    <span style={{ marginLeft: "auto", fontSize: "12px", color: "#5B584F" }}>
                      {t("Platanos Taverna")}
                    </span>
                  </div>
                  <div
                    style={{
                      borderRadius: "12px",
                      boxShadow: "inset 0 0 0 1px #E9E2D6",
                      padding: "12px 14px",
                      background: "#FAF6EE",
                    }}
                  >
                    <span style={{ fontSize: "12px", color: "#5B584F" }}>{t("The customer said")}</span>
                    <div style={{ fontSize: "18px", fontWeight: "600", marginTop: "2px" }}>
                      {t("“three of the big oil”")}
                    </div>
                  </div>
                  <div
                    style={{ borderRadius: "12px", boxShadow: "inset 0 0 0 1px #E9E2D6", overflow: "hidden" }}
                  >
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                        <thead>
                          <tr>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            ></th>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Product")}
                            </th>
                            <th
                              className="hide-sm"
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Code")}
                            </th>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Unit")}
                            </th>
                            <th
                              className="hide-sm"
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("This customer")}
                            </th>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Match")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-block",
                                  width: "16px",
                                  height: "16px",
                                  borderRadius: "50%",
                                  boxSizing: "border-box",
                                  border: "5px solid #3F5A2A",
                                }}
                              ></span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ fontWeight: "600", whiteSpace: "nowrap" }}>
                                {t("Olive oil 5 L")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                  fontSize: "11px",
                                  color: "#5B584F",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                OIL-0105
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("piece")}
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ color: "#5B584F", whiteSpace: "nowrap" }}>
                                {t("ordered 6 times")}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                                <span
                                  aria-hidden="true"
                                  className="mbar"
                                  style={{
                                    width: "70px",
                                    height: "6px",
                                    borderRadius: "999px",
                                    background: "#E9E2D6",
                                  }}
                                >
                                  <span
                                    style={{
                                      display: "block",
                                      width: "94%",
                                      height: "6px",
                                      borderRadius: "999px",
                                      background: "#3F5A2A",
                                    }}
                                  ></span>
                                </span>
                                <span
                                  style={{
                                    fontVariantNumeric: "tabular-nums",
                                    fontSize: "12px",
                                    color: "#5B584F",
                                  }}
                                >
                                  94%
                                </span>
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-block",
                                  width: "16px",
                                  height: "16px",
                                  borderRadius: "50%",
                                  boxSizing: "border-box",
                                  border: "1.5px solid #DDD4C3",
                                }}
                              ></span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ fontWeight: "500", whiteSpace: "nowrap" }}>
                                {t("Olive oil 1 L")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                  fontSize: "11px",
                                  color: "#5B584F",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                OIL-0101
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("case of 12")}
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ color: "#5B584F", whiteSpace: "nowrap" }}>
                                {t("never ordered")}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                                <span
                                  aria-hidden="true"
                                  className="mbar"
                                  style={{
                                    width: "70px",
                                    height: "6px",
                                    borderRadius: "999px",
                                    background: "#E9E2D6",
                                  }}
                                >
                                  <span
                                    style={{
                                      display: "block",
                                      width: "41%",
                                      height: "6px",
                                      borderRadius: "999px",
                                      background: "#A1A1AA",
                                    }}
                                  ></span>
                                </span>
                                <span
                                  style={{
                                    fontVariantNumeric: "tabular-nums",
                                    fontSize: "12px",
                                    color: "#5B584F",
                                  }}
                                >
                                  41%
                                </span>
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-block",
                                  width: "16px",
                                  height: "16px",
                                  borderRadius: "50%",
                                  boxSizing: "border-box",
                                  border: "1.5px solid #DDD4C3",
                                }}
                              ></span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ fontWeight: "500", whiteSpace: "nowrap" }}>
                                {t("Sunflower oil 5 L")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                  fontSize: "11px",
                                  color: "#5B584F",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                SUN-0205
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("piece")}
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ color: "#5B584F", whiteSpace: "nowrap" }}>
                                {t("ordered once")}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                                <span
                                  aria-hidden="true"
                                  className="mbar"
                                  style={{
                                    width: "70px",
                                    height: "6px",
                                    borderRadius: "999px",
                                    background: "#E9E2D6",
                                  }}
                                >
                                  <span
                                    style={{
                                      display: "block",
                                      width: "22%",
                                      height: "6px",
                                      borderRadius: "999px",
                                      background: "#A1A1AA",
                                    }}
                                  ></span>
                                </span>
                                <span
                                  style={{
                                    fontVariantNumeric: "tabular-nums",
                                    fontSize: "12px",
                                    color: "#5B584F",
                                  }}
                                >
                                  22%
                                </span>
                              </span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
                    <span
                      aria-hidden="true"
                      style={{
                        width: "32px",
                        height: "18px",
                        borderRadius: "999px",
                        background: "#3F5A2A",
                        position: "relative",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          right: "2px",
                          top: "2px",
                          width: "14px",
                          height: "14px",
                          borderRadius: "50%",
                          background: "#fff",
                        }}
                      ></span>
                    </span>
                    <span style={{ fontSize: "13px" }}>{t("Remember “the big oil” for this customer")}</span>
                    <span style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          minHeight: "30px",
                          padding: "0 12px",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: "500",
                          whiteSpace: "nowrap",
                          background: "#fff",
                          color: "#16150F",
                          boxShadow: "inset 0 0 0 1px #E9E2D6",
                        }}
                      >
                        {t("Cancel")}
                      </span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          minHeight: "30px",
                          padding: "0 12px",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: "500",
                          whiteSpace: "nowrap",
                          background: "#3F5A2A",
                          color: "#fff",
                        }}
                      >
                        {t("Use Olive oil 5 L")}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="t4"
            style={{
              position: "absolute",
              inset: "0",
              overflow: "hidden",
              background: "#6B5847",
            }}
          >
            <img
              width={1344}
              height={756}
              loading="lazy"
              decoding="async"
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
              className="hide-sm"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                top: "0",
                bottom: "0",
                background:
                  "linear-gradient(180deg, #14130fd9 0, #14130f8c 124px, #14130f38 270px, #14130f38 100%)",
              }}
            ></div>
            <img
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              className="hide-sm"
              src="/img/owl.webp"
              alt=""
              style={{
                position: "absolute",
                display: "block",
                left: "-3.5%",
                bottom: "-62px",
                width: "clamp(350px, 34%, 450px)",
                filter: "brightness(.95) saturate(.92) drop-shadow(0 16px 22px #00000059)",
              }}
            />
            <div
              aria-hidden="true"
              className="hide-sm"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                bottom: "0",
                height: "150px",
                background: "linear-gradient(180deg, #14130f00, #14130f99)",
              }}
            ></div>
            <div
              className="tcap"
              style={{
                position: "absolute",
                left: "0",
                top: "0",
                zIndex: 3,
                width: "calc(100% - min(66%, 860px) - clamp(12px, 3.5%, 44px))",
                boxSizing: "border-box",
                padding: "26px 28px 0 28px",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div className="lab" style={{ color: "#fff" }}>
                {t("// Checks")}
              </div>
              <div className="hd">
                <span className="hd-l">{t("Order Inbox handles")}</span>
                <span className="hd-t">
                  {t("Flags odd quantities, unknown products and missed delivery days.")}
                </span>
              </div>
              <div className="hd">
                <span className="hd-l">{t("You decide")}</span>
                <span className="hd-t">{t("Change it, keep it or send it back.")}</span>
              </div>
            </div>
            <div
              className="float win"
              style={{
                position: "absolute",
                right: "clamp(12px, 3.5%, 44px)",
                top: "36px",
                bottom: "-2px",
                width: "min(66%, 860px)",
                minWidth: "min(100% - 24px, 600px)",
                background: "#fff",
                borderRadius: "16px 16px 0 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "13px",
                color: "#16150F",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 14px",
                  borderBottom: "1px solid #E9E2D6",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "20px",
                    height: "20px",
                    borderRadius: "6px",
                    background: "#3F5A2A",
                    color: "#F5F3EE",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Mark size={12} />
                </span>
                <span style={{ fontWeight: "600" }}>Order Inbox</span>
                <span style={{ color: "#5B584F" }}>{t("/ Queue")}</span>
                <span
                  className="hide-sm"
                  style={{
                    marginLeft: "auto",
                    width: "180px",
                    maxWidth: "30%",
                    height: "28px",
                    borderRadius: "8px",
                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 10px",
                    boxSizing: "border-box",
                    color: "#5B584F",
                    fontSize: "12px",
                  }}
                >
                  {t("Search orders")}
                </span>
                <span
                  className="av"
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: "#3F5A2A",
                    color: "#fff",
                    fontSize: "11px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  EL
                </span>
              </div>
              <div style={{ flex: "1 1 auto", minHeight: "0", display: "flex" }}>
                <div
                  aria-hidden="true"
                  className="hide-sm"
                  style={{
                    flex: "none",
                    width: "56px",
                    borderRight: "1px solid #E9E2D6",
                    background: "#FAF6EE",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "6px",
                    paddingTop: "12px",
                  }}
                >
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M4 5h16v11H9l-5 4z" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
                      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#EEF3E6",
                      color: "#3F5A2A",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7z" />
                      <circle cx="7.5" cy="17.5" r="1.8" />
                      <circle cx="17" cy="17.5" r="1.8" />
                    </svg>
                  </span>
                </div>
                <div
                  style={{
                    flex: "1 1 auto",
                    minWidth: "0",
                    padding: "16px 18px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px" }}>
                    <span style={{ fontSize: "15px", fontWeight: "600" }}>{t("Order queue")}</span>
                    <span
                      className="segc"
                      style={{
                        display: "inline-flex",
                        gap: "2px",
                        padding: "3px",
                        borderRadius: "10px",
                        background: "#F4F4F5",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "6px 10px",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: "500",
                          background: "transparent",
                          color: "#5B584F",
                        }}
                      >
                        {t("All")}
                        <span style={{ fontVariantNumeric: "tabular-nums", opacity: ".8" }}>24</span>
                      </span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "6px 10px",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: "500",
                          background: "#3F5A2A",
                          color: "#fff",
                        }}
                      >
                        {t("Needs review", "filter")}
                        <span style={{ fontVariantNumeric: "tabular-nums", opacity: ".8" }}>5</span>
                      </span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "6px 10px",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: "500",
                          background: "transparent",
                          color: "#5B584F",
                        }}
                      >
                        {t("Ready", "filter")}
                        <span style={{ fontVariantNumeric: "tabular-nums", opacity: ".8" }}>1</span>
                      </span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "6px 10px",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: "500",
                          background: "transparent",
                          color: "#5B584F",
                        }}
                      >
                        {t("Sent", "filter")}
                        <span style={{ fontVariantNumeric: "tabular-nums", opacity: ".8" }}>18</span>
                      </span>
                    </span>
                    <span style={{ marginLeft: "auto", fontSize: "12px", color: "#5B584F" }}>
                      {t("Sorted by delivery cut-off")}
                    </span>
                  </div>
                  <div
                    style={{ borderRadius: "12px", boxShadow: "inset 0 0 0 1px #E9E2D6", overflow: "hidden" }}
                  >
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                        <thead>
                          <tr>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Customer")}
                            </th>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Why it stopped")}
                            </th>
                            <th
                              className="hide-sm"
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Line")}
                            </th>
                            <th
                              className="hide-sm"
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            ></th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    flex: "none",
                                    width: "22px",
                                    height: "22px",
                                    borderRadius: "7px",
                                    background: "#2FA866",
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
                                    style={{ flex: "none" }}
                                  >
                                    <path d="M6 3h4l1.5 5-2.5 1.5a12 12 0 0 0 5.5 5.5L16 12.5l5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z" />
                                  </svg>
                                </span>
                                <span style={{ fontWeight: "500" }}>{t("Café Aigli")}</span>
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  fontSize: "12px",
                                  fontWeight: "500",
                                  color: "#9A3D06",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    width: "6px",
                                    height: "6px",
                                    borderRadius: "50%",
                                    background: "#E8792B",
                                  }}
                                ></span>
                                {t("Unusual quantity")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <b style={{ fontWeight: "600" }}>{t("30 cs")}</b> {t("Feta PDO 2 kg")}{" "}
                              <span style={{ color: "#5B584F" }}>{t("· usually 2 to 4")}</span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    minHeight: "30px",
                                    padding: "0 12px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "500",
                                    whiteSpace: "nowrap",
                                    background: "#3F5A2A",
                                    color: "#fff",
                                  }}
                                >
                                  {t("Change to 3")}
                                </span>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    minHeight: "30px",
                                    padding: "0 12px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "500",
                                    whiteSpace: "nowrap",
                                    background: "#fff",
                                    color: "#16150F",
                                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                                  }}
                                >
                                  {t("Keep 30")}
                                </span>
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    flex: "none",
                                    width: "22px",
                                    height: "22px",
                                    borderRadius: "7px",
                                    background: "#1E9E98",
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
                                    style={{ flex: "none" }}
                                  >
                                    <rect x="9" y="3" width="6" height="11" rx="3" />
                                    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                                  </svg>
                                </span>
                                <span style={{ fontWeight: "500" }}>{t("Platanos Taverna")}</span>
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  fontSize: "12px",
                                  fontWeight: "500",
                                  color: "#9A3D06",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    width: "6px",
                                    height: "6px",
                                    borderRadius: "50%",
                                    background: "#E8792B",
                                  }}
                                ></span>
                                {t("Unsure product")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("3 pcs “the big oil”")}
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "flex", justifyContent: "flex-end" }}>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    minHeight: "30px",
                                    padding: "0 12px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "500",
                                    whiteSpace: "nowrap",
                                    background: "#fff",
                                    color: "#16150F",
                                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                                  }}
                                >
                                  {t("Review")}
                                </span>
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <ChannelMark channel="whatsapp" size={22} radius={7}>
                                  <span
                                    aria-hidden="true"
                                    style={{
                                      flex: "none",
                                      width: "22px",
                                      height: "22px",
                                      borderRadius: "7px",
                                      background: "#25A862",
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
                                      style={{ flex: "none" }}
                                    >
                                      <path d="M4 5h16v11H9l-5 4z" />
                                    </svg>
                                  </span>
                                </ChannelMark>
                                <span style={{ fontWeight: "500" }}>{t("Nikos Grill")}</span>
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  fontSize: "12px",
                                  fontWeight: "500",
                                  color: "#9A3D06",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    width: "6px",
                                    height: "6px",
                                    borderRadius: "50%",
                                    background: "#E8792B",
                                  }}
                                ></span>
                                {t("No delivery day")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("4 lines")}
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "flex", justifyContent: "flex-end" }}>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    minHeight: "30px",
                                    padding: "0 12px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "500",
                                    whiteSpace: "nowrap",
                                    background: "#fff",
                                    color: "#16150F",
                                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                                  }}
                                >
                                  {t("Review")}
                                </span>
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    flex: "none",
                                    width: "22px",
                                    height: "22px",
                                    borderRadius: "7px",
                                    background: "#D9981A",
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
                                    style={{ flex: "none" }}
                                  >
                                    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                                    <circle cx="12" cy="13" r="3.5" />
                                  </svg>
                                </span>
                                <span style={{ fontWeight: "500" }}>{t("Thalassa Meze")}</span>
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  fontSize: "12px",
                                  fontWeight: "500",
                                  color: "#9A3D06",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    width: "6px",
                                    height: "6px",
                                    borderRadius: "50%",
                                    background: "#E8792B",
                                  }}
                                ></span>
                                {t("Hard to read")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("“x-tra virgin 5”")}
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "flex", justifyContent: "flex-end" }}>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    minHeight: "30px",
                                    padding: "0 12px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "500",
                                    whiteSpace: "nowrap",
                                    background: "#fff",
                                    color: "#16150F",
                                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                                  }}
                                >
                                  {t("Review")}
                                </span>
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <ChannelMark channel="gmail" size={22} radius={7}>
                                  <span
                                    aria-hidden="true"
                                    style={{
                                      flex: "none",
                                      width: "22px",
                                      height: "22px",
                                      borderRadius: "7px",
                                      background: "#3B82F6",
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
                                      style={{ flex: "none" }}
                                    >
                                      <rect x="3" y="5" width="18" height="14" rx="2" />
                                      <path d="m3 7 9 6 9-6" />
                                    </svg>
                                  </span>
                                </ChannelMark>
                                <span style={{ fontWeight: "500" }}>{t("Akti Hotel")}</span>
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  fontSize: "12px",
                                  fontWeight: "500",
                                  color: "#9A3D06",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  style={{
                                    width: "6px",
                                    height: "6px",
                                    borderRadius: "50%",
                                    background: "#E8792B",
                                  }}
                                ></span>
                                {t("Not in catalogue")}
                              </span>
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("Graviera 1 kg")}
                            </td>
                            <td
                              className="hide-sm"
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span style={{ display: "flex", justifyContent: "flex-end" }}>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    minHeight: "30px",
                                    padding: "0 12px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "500",
                                    whiteSpace: "nowrap",
                                    background: "#fff",
                                    color: "#16150F",
                                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                                  }}
                                >
                                  {t("Review")}
                                </span>
                              </span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div style={{ fontSize: "12px", color: "#5B584F" }}>
                    {t("19 other orders had nothing to check.")}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="t4"
            style={{
              position: "absolute",
              inset: "0",
              overflow: "hidden",
              background: "#A8845A",
            }}
          >
            <img
              width={1344}
              height={756}
              loading="lazy"
              decoding="async"
              src="/img/ruins.jpg"
              alt=""
              style={{
                position: "absolute",
                inset: "0",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 30%",
                display: "block",
              }}
            />
            <div
              aria-hidden="true"
              className="hide-sm"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                top: "0",
                bottom: "0",
                background:
                  "linear-gradient(180deg, #14130fd9 0, #14130f8c 124px, #14130f38 270px, #14130f38 100%)",
              }}
            ></div>
            <img
              width={895}
              height={1120}
              loading="lazy"
              decoding="async"
              className="hide-sm"
              src="/img/column.webp"
              alt=""
              style={{
                position: "absolute",
                display: "block",
                left: "2.5%",
                bottom: "0",
                width: "clamp(270px, 26%, 338px)",
                filter: "brightness(.95) saturate(.92) drop-shadow(0 16px 22px #00000059)",
              }}
            />
            <div
              aria-hidden="true"
              className="hide-sm"
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                bottom: "0",
                height: "150px",
                background: "linear-gradient(180deg, #14130f00, #14130f99)",
              }}
            ></div>
            <div
              className="tcap"
              style={{
                position: "absolute",
                left: "0",
                top: "0",
                zIndex: 3,
                width: "calc(100% - min(66%, 860px) - clamp(12px, 3.5%, 44px))",
                boxSizing: "border-box",
                padding: "26px 28px 0 28px",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div className="lab" style={{ color: "#fff" }}>
                {t("// Posts")}
              </div>
              <div className="hd">
                <span className="hd-l">{t("Order Inbox handles")}</span>
                <span className="hd-t">{t("Creates the draft in SoftOne and replies to the customer.")}</span>
              </div>
              <div className="hd">
                <span className="hd-l">{t("You decide")}</span>
                <span className="hd-t">
                  {t("One approval for the whole order. Nothing goes before that.")}
                </span>
              </div>
            </div>
            <div
              className="float win"
              style={{
                position: "absolute",
                right: "clamp(12px, 3.5%, 44px)",
                top: "36px",
                bottom: "-2px",
                width: "min(66%, 860px)",
                minWidth: "min(100% - 24px, 600px)",
                background: "#fff",
                borderRadius: "16px 16px 0 0",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "13px",
                color: "#16150F",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 14px",
                  borderBottom: "1px solid #E9E2D6",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "20px",
                    height: "20px",
                    borderRadius: "6px",
                    background: "#3F5A2A",
                    color: "#F5F3EE",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Mark size={12} />
                </span>
                <span style={{ fontWeight: "600" }}>Order Inbox</span>
                <span style={{ color: "#5B584F" }}>{t("/ Order")}</span>
                <span
                  className="hide-sm"
                  style={{
                    marginLeft: "auto",
                    width: "180px",
                    maxWidth: "30%",
                    height: "28px",
                    borderRadius: "8px",
                    boxShadow: "inset 0 0 0 1px #E9E2D6",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 10px",
                    boxSizing: "border-box",
                    color: "#5B584F",
                    fontSize: "12px",
                  }}
                >
                  {t("Search orders")}
                </span>
                <span
                  className="av"
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: "#3F5A2A",
                    color: "#fff",
                    fontSize: "11px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  EL
                </span>
              </div>
              <div style={{ flex: "1 1 auto", minHeight: "0", display: "flex" }}>
                <div
                  aria-hidden="true"
                  className="hide-sm"
                  style={{
                    flex: "none",
                    width: "56px",
                    borderRight: "1px solid #E9E2D6",
                    background: "#FAF6EE",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "6px",
                    paddingTop: "12px",
                  }}
                >
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M4 5h16v11H9l-5 4z" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
                      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      color: "#5B584F",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#EEF3E6",
                      color: "#3F5A2A",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flex: "none" }}
                    >
                      <path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7z" />
                      <circle cx="7.5" cy="17.5" r="1.8" />
                      <circle cx="17" cy="17.5" r="1.8" />
                    </svg>
                  </span>
                </div>
                <div
                  style={{
                    flex: "1 1 auto",
                    minWidth: "0",
                    padding: "16px 18px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px" }}>
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: "30px",
                        height: "30px",
                        borderRadius: "9px",
                        background: "#1E9E98",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ flex: "none" }}
                      >
                        <rect x="9" y="3" width="6" height="11" rx="3" />
                        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                      </svg>
                    </span>
                    <span>
                      <span style={{ display: "block", fontSize: "15px", fontWeight: "600" }}>
                        {t("Platanos Taverna")}
                      </span>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                          fontSize: "11px",
                          color: "#5B584F",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("ORD-2291 · Voice note · 08:42")}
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
                      {t("Sent")}
                    </span>
                    <span style={{ marginLeft: "auto", fontSize: "12px", color: "#5B584F" }}>
                      {t("Delivery Wed 23 Dec · 07:00")}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#16150F",
                      }}
                    >
                      <span
                        style={{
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
                          aria-hidden="true"
                          width="10"
                          height="10"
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
                      {t("Received")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="conn"
                      style={{ flex: "1 1 12px", height: "1px", background: "#0B9B6F" }}
                    ></span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#16150F",
                      }}
                    >
                      <span
                        style={{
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
                          aria-hidden="true"
                          width="10"
                          height="10"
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
                      {t("Read")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="conn"
                      style={{ flex: "1 1 12px", height: "1px", background: "#0B9B6F" }}
                    ></span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#16150F",
                      }}
                    >
                      <span
                        style={{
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
                          aria-hidden="true"
                          width="10"
                          height="10"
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
                      {t("Review")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="conn"
                      style={{ flex: "1 1 12px", height: "1px", background: "#0B9B6F" }}
                    ></span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "#16150F",
                      }}
                    >
                      <span
                        style={{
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
                          aria-hidden="true"
                          width="10"
                          height="10"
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
                      SoftOne
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "6px 10px",
                      borderRadius: "10px",
                      background: "#ECFDF3",
                      padding: "10px 12px",
                    }}
                  >
                    <span
                      style={{
                        flex: "none",
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                        background: "#0B9B6F",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        width="12"
                        height="12"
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
                    <span style={{ fontWeight: "500", color: "#0F6B46" }}>
                      {t("Draft sales order created in SoftOne")}
                    </span>
                    <span style={{ marginLeft: "auto" }}>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                          fontSize: "11px",
                          color: "#5B584F",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("08:47 · approved by Eleni")}
                      </span>
                    </span>
                  </div>
                  <div
                    style={{ borderRadius: "12px", boxShadow: "inset 0 0 0 1px #E9E2D6", overflow: "hidden" }}
                  >
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                        <thead>
                          <tr>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Code")}
                            </th>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Product")}
                            </th>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Qty")}
                            </th>
                            <th
                              style={{
                                padding: "8px 10px",
                                textAlign: "left",
                                fontSize: "11px",
                                fontWeight: "500",
                                color: "#5B584F",
                                background: "#FAF6EE",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {t("Unit")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                  fontSize: "11px",
                                  color: "#5B584F",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                FET-0042
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("Feta PDO 2 kg")}
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <b style={{ fontWeight: "600" }}>2</b>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("case")}
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                  fontSize: "11px",
                                  color: "#5B584F",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                TOM-0011
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("Tomatoes, class A")}
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <b style={{ fontWeight: "600" }}>5</b>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              kg
                            </td>
                          </tr>
                          <tr>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                  fontSize: "11px",
                                  color: "#5B584F",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                OIL-0105
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("Olive oil 5 L")}
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              <b style={{ fontWeight: "600" }}>3</b>
                            </td>
                            <td
                              style={{
                                padding: "9px 10px",
                                borderTop: "1px solid #E9E2D6",
                                verticalAlign: "middle",
                              }}
                            >
                              {t("piece")}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div
                    style={{
                      borderRadius: "12px",
                      boxShadow: "inset 0 0 0 1px #E9E2D6",
                      padding: "12px 14px",
                      background: "#FAF6EE",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                      <ChannelMark channel="viber" size={20} radius={6}>
                        <span
                          aria-hidden="true"
                          style={{
                            flex: "none",
                            width: "20px",
                            height: "20px",
                            borderRadius: "6px",
                            background: "#7C5CE0",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <svg
                            aria-hidden="true"
                            width="10"
                            height="10"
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
                      <span style={{ fontSize: "11px", fontWeight: "500", color: "#5B584F" }}>
                        {t("Reply sent to the customer")}
                      </span>
                    </div>
                    <span style={{ fontSize: "13px" }}>
                      {t("Got your order: 2 cs feta, 5 kg tomatoes, 3 olive oil 5 L. Delivery Wed 07:00.")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
