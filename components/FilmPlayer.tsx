"use client";

import { useRef, useState } from "react";

type FullscreenVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
  webkitRequestFullscreen?: () => void;
};

/** The film itself. On a phone or tablet, pressing play opens it full screen; on a computer it plays where it is. */
export default function FilmPlayer({ file, label, play }: { file: string; label: string; play: string }) {
  const ref = useRef<FullscreenVideo>(null);
  const [started, setStarted] = useState(false);

  function goFull() {
    const v = ref.current;
    if (!v) return;
    if (document.fullscreenElement) return;
    // Touch screens only: a small screen needs the whole of it, a computer's page already shows the film large.
    if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    try {
      if (v.requestFullscreen) void v.requestFullscreen().catch(() => {});
      else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone
    } catch {
      /* the film still plays where it is */
    }
  }

  function start() {
    const v = ref.current;
    if (!v) return;
    setStarted(true);
    goFull();
    void v.play().catch(() => {});
  }

  return (
    <div style={{ position: "relative" }}>
      <video
        ref={ref}
        controls={started}
        preload="none"
        poster={`/video/${file}.jpg`}
        aria-label={label}
        onPlay={goFull}
        style={{
          display: "block",
          width: "100%",
          aspectRatio: "16 / 9",
          borderRadius: "20px",
          background: "#F5F1EA",
          boxShadow: "0 0 0 1px #D6CCBA, 0 30px 80px rgba(92, 75, 50, 0.16)",
        }}
      >
        <source src={`/video/${file}.mp4`} type="video/mp4" />
      </video>
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={play}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            border: 0,
            borderRadius: "20px",
            background: "transparent",
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          <span
            style={{
              width: "88px",
              height: "88px",
              borderRadius: "50%",
              background: "#3F5A2A",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 14px 40px rgba(35, 31, 26, 0.28)",
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"
                fill="#fff"
              />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
