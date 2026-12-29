"use client";

import ChannelMark from "@/components/ChannelMark";
import { useEffect, useRef } from "react";
import type { FormEvent, PointerEvent } from "react";
import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/BeforeAfter";
import gpt from "@/i18n/gpt/BeforeAfter";

/** The same morning twice. The line sweeps by itself until the visitor drags it (or uses the arrow keys). */
export default function BeforeAfter({ lang, v }: { lang: Lang; v?: Variant }) {
  const t = tr(lang, el, v && gpt);
  // The sweep starts when the picture is scrolled into view, so the visitor sees it begin at the left.
  const frameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    if (typeof IntersectionObserver === "undefined") {
      frame.classList.add("seen");
      return;
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          frame.classList.add("seen");
          watch.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    watch.observe(frame);
    return () => watch.disconnect();
  }, []);
  // Taking hold of the slider stops the automatic sweep; the line then follows the hand.
  function slide(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const frame = input.closest<HTMLElement>(".ba");
    if (!frame) return;
    frame.classList.add("held");
    frame.style.setProperty("--pos", `${input.value}%`);
  }

  // A finger or mouse anywhere on the picture takes the line to that point and keeps hold of it.
  // (On phones a range input only answers a touch that lands on its thumb, so the picture listens itself.)
  function place(frame: HTMLElement, clientX: number) {
    const box = frame.getBoundingClientRect();
    const pos = Math.min(96, Math.max(4, ((clientX - box.left) / box.width) * 100));
    frame.classList.add("held");
    frame.style.setProperty("--pos", `${pos}%`);
    const input = frame.querySelector<HTMLInputElement>(".br");
    if (input) input.value = String(pos);
  }
  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const frame = event.currentTarget;
    frame.dataset.drag = "1";
    try {
      frame.setPointerCapture(event.pointerId);
    } catch {
      /* the line still follows while the pointer stays over the picture */
    }
    place(frame, event.clientX);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.dataset.drag === "1") place(event.currentTarget, event.clientX);
  }
  function up(event: PointerEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.drag;
  }

  return (
    <section
      id="product"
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
            {t("// The morning")}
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
            {t("Start the day with one queue.")}
          </h2>
        </div>
        <p style={{ flex: "1 1 280px", margin: "0", fontSize: "16px", color: "#5B584F" }}>
          {t(
            "Everything that came in overnight is already read, sorted by delivery cut-off and waiting for a look.",
          )}
        </p>
      </div>
      <div
        ref={frameRef}
        className="ba"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        style={{
          borderRadius: "20px",
          overflow: "hidden",
          position: "relative",
          minHeight: "600px",
          background: "#8A6A3E",
          fontFamily: "Inter, system-ui, sans-serif",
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
          style={{
            position: "absolute",
            inset: "0",
            background: "linear-gradient(180deg, #14130f33 0%, #14130f00 40%, #14130fb3 100%)",
          }}
        ></div>
        <div
          className="ba-q"
          style={{
            position: "absolute",
            inset: "0",
            boxSizing: "border-box",
            padding: "72px clamp(16px, 4vw, 56px) 120px",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <div
            className="ba-qi"
            style={{ width: "100%", maxWidth: "560px", marginRight: "clamp(0px, 6vw, 96px)" }}
          >
            <div
              className="float"
              style={{
                width: "100%",
                maxWidth: "560px",
                boxSizing: "border-box",
                background: "#fff",
                borderRadius: "18px",
                padding: "20px 22px",
                fontFamily: "Inter, system-ui, sans-serif",
                color: "#16150F",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: "12px",
                  marginBottom: "10px",
                }}
              >
                <span style={{ fontSize: "16px", fontWeight: "600" }}>{t("Order queue")}</span>
                <span style={{ fontSize: "12px", color: "#5B584F" }}>{t("sorted by delivery cut-off")}</span>
              </div>
              <ul style={{ listStyle: "none", margin: "0", padding: "0" }}>
                <li
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 0",
                    borderTop: "1px solid #E9E2D6",
                  }}
                >
                  <ChannelMark channel="viber" size={26} radius={8}>
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: "26px",
                        height: "26px",
                        borderRadius: "8px",
                        background: "#7C5CE0",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        width="13"
                        height="13"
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
                  <span
                    style={{
                      flex: "1 1 auto",
                      minWidth: "0",
                      fontSize: "14px",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {t("Platanos Taverna")}
                  </span>
                  <span
                    className="hide-sm"
                    style={{ fontSize: "13px", color: "#5B584F", whiteSpace: "nowrap" }}
                  >
                    {t("3 lines · Wed 07:00")}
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
                </li>
                <li
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 0",
                    borderTop: "1px solid #E9E2D6",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      flex: "none",
                      width: "26px",
                      height: "26px",
                      borderRadius: "8px",
                      background: "#2FA866",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="13"
                      height="13"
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
                    style={{
                      flex: "1 1 auto",
                      minWidth: "0",
                      fontSize: "14px",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {t("Café Aigli")}
                  </span>
                  <span
                    className="hide-sm"
                    style={{ fontSize: "13px", color: "#5B584F", whiteSpace: "nowrap" }}
                  >
                    {t("6 lines · Wed 07:00")}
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
                </li>
                <li
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 0",
                    borderTop: "1px solid #E9E2D6",
                  }}
                >
                  <ChannelMark channel="whatsapp" size={26} radius={8}>
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: "26px",
                        height: "26px",
                        borderRadius: "8px",
                        background: "#1E9E98",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        width="13"
                        height="13"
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
                  </ChannelMark>
                  <span
                    style={{
                      flex: "1 1 auto",
                      minWidth: "0",
                      fontSize: "14px",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {t("Nikos Grill")}
                  </span>
                  <span
                    className="hide-sm"
                    style={{ fontSize: "13px", color: "#5B584F", whiteSpace: "nowrap" }}
                  >
                    {t("4 lines · Wed 09:30")}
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
                </li>
                <li
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 0",
                    borderTop: "1px solid #E9E2D6",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      flex: "none",
                      width: "26px",
                      height: "26px",
                      borderRadius: "8px",
                      background: "#D9981A",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="13"
                      height="13"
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
                  <span
                    style={{
                      flex: "1 1 auto",
                      minWidth: "0",
                      fontSize: "14px",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {t("Thalassa Meze")}
                  </span>
                  <span
                    className="hide-sm"
                    style={{ fontSize: "13px", color: "#5B584F", whiteSpace: "nowrap" }}
                  >
                    {t("11 lines · Wed 11:00")}
                  </span>
                  <span
                    style={{
                      flex: "none",
                      fontSize: "12px",
                      fontWeight: "500",
                      color: "#344B22",
                      background: "#E3EFD8",
                      borderRadius: "999px",
                      padding: "3px 9px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("Ready")}
                  </span>
                </li>
                <li
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 0",
                    borderTop: "1px solid #E9E2D6",
                  }}
                >
                  <ChannelMark channel="gmail" size={26} radius={8}>
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: "26px",
                        height: "26px",
                        borderRadius: "8px",
                        background: "#3B82F6",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        width="13"
                        height="13"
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
                  <span
                    style={{
                      flex: "1 1 auto",
                      minWidth: "0",
                      fontSize: "14px",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {t("Akti Hotel")}
                  </span>
                  <span
                    className="hide-sm"
                    style={{ fontSize: "13px", color: "#5B584F", whiteSpace: "nowrap" }}
                  >
                    {t("18 lines · Thu 07:00")}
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
                </li>
              </ul>
              <div
                style={{
                  borderTop: "1px solid #E9E2D6",
                  paddingTop: "12px",
                  fontSize: "13px",
                  color: "#5B584F",
                }}
              >
                {t("18 sent · 5 to check · 1 ready")}
              </div>
            </div>
          </div>
        </div>
        <span
          style={{
            position: "absolute",
            right: "20px",
            top: "20px",
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: "11px",
            letterSpacing: ".08em",
            textTransform: "uppercase",
            color: "#16150F",
            background: "#fff",
            borderRadius: "999px",
            padding: "6px 12px",
          }}
        >
          {t("With Order Inbox")}
        </span>
        <div
          className="ba-cap r"
          style={{
            position: "absolute",
            right: "28px",
            bottom: "26px",
            textAlign: "right",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            color: "#fff",
            maxWidth: "44%",
          }}
        >
          <div className="lab" style={{ color: "#fff" }}>
            {t("// After")}
          </div>
          <div
            className="ba-capt"
            style={{
              fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
              fontSize: "clamp(24px, 2.6vw, 36px)",
              lineHeight: "1.1",
            }}
          >
            {t("One queue. Only the odd ones to check.")}
          </div>
        </div>
        <div className="bw" style={{ position: "absolute", inset: "0", background: "#1B2433" }}>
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
              objectPosition: "center top",
              filter: "brightness(.5) saturate(.8)",
            }}
          />
          <div
            className="float"
            style={{
              position: "absolute",
              left: "4%",
              top: "12%",
              width: "240px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(-4deg)",
              color: "#16150F",
            }}
          >
            <span
              style={{
                position: "absolute",
                right: "-8px",
                top: "-8px",
                minWidth: "22px",
                height: "22px",
                boxSizing: "border-box",
                padding: "0 6px",
                borderRadius: "999px",
                background: "#E0523A",
                color: "#fff",
                fontSize: "11px",
                fontWeight: "600",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              3
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <ChannelMark channel="viber" size={22} radius={7}>
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "22px",
                    height: "22px",
                    borderRadius: "7px",
                    background: "#7C5CE0",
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
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Platanos Taverna")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                23:40
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>
              {t("2 cs feta, the usual oil, tomatoes if good")}
            </div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "27%",
              top: "8%",
              width: "210px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(3deg)",
              color: "#16150F",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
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
                  <path d="M4 5h16v11H9l-5 4z" />
                </svg>
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Café Aigli")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                23:52
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>{t("same as last week please")}</div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "50%",
              top: "14%",
              width: "200px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(-2deg)",
              color: "#16150F",
            }}
          >
            <span
              style={{
                position: "absolute",
                right: "-8px",
                top: "-8px",
                minWidth: "22px",
                height: "22px",
                boxSizing: "border-box",
                padding: "0 6px",
                borderRadius: "999px",
                background: "#E0523A",
                color: "#fff",
                fontSize: "11px",
                fontWeight: "600",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              1
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <ChannelMark channel="whatsapp" size={22} radius={7}>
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
              </ChannelMark>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Nikos Grill")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                05:58
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>{t("Voice note · 1:12")}</div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "70%",
              top: "9%",
              width: "240px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(4deg)",
              color: "#16150F",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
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
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Akti Hotel")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                06:10
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>{t("FW: FW: order weds (see pdf)")}</div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "12%",
              top: "40%",
              width: "190px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(3deg)",
              color: "#16150F",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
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
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Thalassa Meze")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                06:31
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>IMG_2291.jpg</div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "33%",
              top: "38%",
              width: "210px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(-3deg)",
              color: "#16150F",
            }}
          >
            <span
              style={{
                position: "absolute",
                right: "-8px",
                top: "-8px",
                minWidth: "22px",
                height: "22px",
                boxSizing: "border-box",
                padding: "0 6px",
                borderRadius: "999px",
                background: "#E0523A",
                color: "#fff",
                fontSize: "11px",
                fontWeight: "600",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              1
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <ChannelMark channel="viber" size={22} radius={7}>
                <span
                  aria-hidden="true"
                  style={{
                    flex: "none",
                    width: "22px",
                    height: "22px",
                    borderRadius: "7px",
                    background: "#7C5CE0",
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
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Platanos Taverna")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                06:40
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>{t("sorry cancel the oil")}</div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "55%",
              top: "42%",
              width: "210px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(2deg)",
              color: "#16150F",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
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
                  <path d="M4 5h16v11H9l-5 4z" />
                </svg>
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Kyma Fish Tavern")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                06:44
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>{t("Voice note · 0:41")}</div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "76%",
              top: "38%",
              width: "230px",
              boxSizing: "border-box",
              background: "#fff",
              borderRadius: "14px 14px 14px 4px",
              padding: "10px 12px",
              transform: "rotate(-4deg)",
              color: "#16150F",
            }}
          >
            <span
              style={{
                position: "absolute",
                right: "-8px",
                top: "-8px",
                minWidth: "22px",
                height: "22px",
                boxSizing: "border-box",
                padding: "0 6px",
                borderRadius: "999px",
                background: "#E0523A",
                color: "#fff",
                fontSize: "11px",
                fontWeight: "600",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              2
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <ChannelMark channel="outlook" size={22} radius={7}>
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
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t("Order desk")}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: "10px",
                  color: "#5B584F",
                }}
              >
                06:52
              </span>
            </div>
            <div style={{ fontSize: "13px", lineHeight: "1.35" }}>{t("RE: did you get our order??")}</div>
          </div>
          <div
            className="float"
            style={{
              position: "absolute",
              left: "43%",
              top: "62%",
              width: "150px",
              padding: "12px",
              background: "#F6E27A",
              color: "#3D3508",
              fontSize: "14px",
              lineHeight: "1.3",
              transform: "rotate(5deg)",
            }}
          >
            {t("Call Platanos back!! which oil?")}
          </div>
          <span
            style={{
              position: "absolute",
              left: "20px",
              top: "20px",
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: "11px",
              letterSpacing: ".08em",
              textTransform: "uppercase",
              color: "#16150F",
              background: "#fff",
              borderRadius: "999px",
              padding: "6px 12px",
            }}
          >
            {t("Today")}
          </span>
          <div
            className="ba-cap l"
            style={{
              position: "absolute",
              left: "28px",
              bottom: "26px",
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              color: "#fff",
              maxWidth: "44%",
            }}
          >
            <div className="lab" style={{ color: "#fff" }}>
              {t("// Before")}
            </div>
            <div
              className="ba-capt"
              style={{
                fontFamily: "'Noto Serif Display', 'EB Garamond', Georgia, serif",
                fontSize: "clamp(24px, 2.6vw, 36px)",
                lineHeight: "1.1",
              }}
            >
              {t("Orders scattered everywhere. Someone has to type them all in.")}
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="bk"
          style={{
            position: "absolute",
            top: "0",
            bottom: "0",
            width: "3px",
            marginLeft: "-1.5px",
            background: "#fff",
            boxShadow: "0 0 0 1px #14130f33",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: "30px",
              height: "64px",
              margin: "-32px 0 0 -15px",
              borderRadius: "999px",
              background: "#fff",
              boxShadow: "0 8px 22px -6px #000000b3",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
            }}
          >
            <i style={{ width: "2px", height: "20px", borderRadius: "2px", background: "#5B584F" }}></i>
            <i style={{ width: "2px", height: "20px", borderRadius: "2px", background: "#5B584F" }}></i>
          </span>
        </div>
        <input
          className="br"
          type="range"
          min="4"
          max="96"
          step="0.5"
          defaultValue="50"
          aria-label={t("Drag to compare before and after")}
          onInput={slide}
          onChange={slide}
        />
        <span className="bf" aria-hidden="true"></span>
      </div>
    </section>
  );
}
