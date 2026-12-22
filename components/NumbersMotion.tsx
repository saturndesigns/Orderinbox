"use client";

import { useEffect, useRef } from "react";

/**
 * Plays the numbers card's entrance once, as it scrolls into view: the heading and column rise,
 * each rule draws, and the channel count ticks up as the six channel marks arrive.
 * Renders nothing. Without scripts, or with reduced motion, the card simply shows as written.
 */
export default function NumbersMotion() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const card = ref.current?.closest<HTMLElement>(".nums");
    const stats = card?.querySelector<HTMLElement>(".nums-stats");
    if (!card || !stats || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen when the page loads (a reload half way down): leave it as it is, with no flash.
    if (card.getBoundingClientRect().top < window.innerHeight) return;

    const number = stats.querySelector<HTMLElement>("[data-count]");
    const total = Number(number?.dataset.count) || 0;
    const timers: number[] = [];
    card.classList.add("nums-wait");

    const head = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        head.disconnect();
        card.classList.add("nums-in");
      },
      { threshold: 0.15 },
    );
    const row = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        row.disconnect();
        card.classList.add("nums-in", "stats-in");
        if (!number || total < 2) return;
        // One tick for each channel mark as it pops in (the same delays as .chan in globals.css).
        number.textContent = "1";
        for (let k = 2; k <= total; k++) {
          timers.push(window.setTimeout(() => (number.textContent = String(k)), 550 + (k - 1) * 130));
        }
      },
      { threshold: 0.35 },
    );
    head.observe(card);
    row.observe(stats);

    return () => {
      head.disconnect();
      row.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      if (number && total) number.textContent = String(total);
      card.classList.remove("nums-wait", "nums-in", "stats-in");
    };
  }, []);

  return <span ref={ref} hidden />;
}
