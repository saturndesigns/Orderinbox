"use client";

import { useEffect } from "react";

/** How long each tab stays up when the tabs play by themselves. */
const STAY = 10000;

/**
 * Runs the "How it works" tabs. They advance by themselves, slowly enough to read, only while the section
 * is on screen, and they pause under the pointer or a finger. Choosing a tab stops the autoplay and stays on it.
 * Without scripts, or with reduced motion, the first tab shows and the tabs still switch when chosen.
 */
export default function TabsControl() {
  useEffect(() => {
    const root = document.getElementById("how");
    if (!root) return;
    const tabs = Array.from(root.querySelectorAll<HTMLElement>(".tab"));
    const panels = Array.from(root.querySelectorAll<HTMLElement>(".t4"));
    const frame = root.querySelector<HTMLElement>(".panels");
    if (!tabs.length || tabs.length !== panels.length || !frame) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let active = 0;
    let stopped = still; // true once the visitor has chosen a tab
    let inView = false;
    let held = false; // pointer or finger is on the tabs
    let timer = 0;
    let startedAt = 0;
    let left = STAY;
    let clearWas = 0;

    root.style.setProperty("--tab-stay", `${STAY}ms`);
    if (stopped) root.classList.add("tabs-stopped");

    function show(i: number) {
      const prev = active;
      active = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => {
        t.classList.toggle("on", k === active);
        t.setAttribute("aria-selected", k === active ? "true" : "false");
        t.tabIndex = k === active ? 0 : -1;
      });
      window.clearTimeout(clearWas);
      panels.forEach((p, k) => {
        p.classList.toggle("on", k === active);
        // the outgoing screen stays solid underneath until the new one has faded in
        p.classList.toggle("was", k === prev && prev !== active);
        p.setAttribute("aria-hidden", k === active ? "false" : "true");
      });
      clearWas = window.setTimeout(() => panels.forEach((p) => p.classList.remove("was")), 600);
      // restart the progress bar
      const bar = tabs[active].querySelector<HTMLElement>(".bar");
      if (bar) {
        bar.style.animation = "none";
        void bar.offsetWidth;
        bar.style.animation = "";
      }
      left = STAY;
    }

    function pause() {
      if (!timer) return;
      window.clearTimeout(timer);
      timer = 0;
      left = Math.max(600, left - (performance.now() - startedAt));
      root!.classList.add("tabs-paused");
    }

    function play() {
      if (stopped || held || !inView || timer) return;
      root!.classList.remove("tabs-paused");
      startedAt = performance.now();
      timer = window.setTimeout(() => {
        timer = 0;
        show(active + 1);
        play();
      }, left);
    }

    function choose(i: number) {
      stopped = true;
      window.clearTimeout(timer);
      timer = 0;
      root!.classList.remove("tabs-paused");
      root!.classList.add("tabs-stopped");
      show(i);
    }

    const offs: (() => void)[] = [];
    const on = (el: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
      el.addEventListener(type, fn, opts);
      offs.push(() => el.removeEventListener(type, fn));
    };

    tabs.forEach((t, k) => {
      t.setAttribute("role", "tab");
      on(t, "click", () => choose(k));
      on(t, "keydown", (e) => {
        const key = (e as KeyboardEvent).key;
        if (key === "Enter" || key === " ") {
          e.preventDefault();
          choose(k);
        } else if (key === "ArrowRight" || key === "ArrowLeft") {
          e.preventDefault();
          choose(active + (key === "ArrowRight" ? 1 : -1));
          tabs[active].focus();
        }
      });
    });
    tabs[0].parentElement?.setAttribute("role", "tablist");
    panels.forEach((p) => p.setAttribute("role", "tabpanel"));

    const hold = () => {
      held = true;
      pause();
    };
    const release = () => {
      held = false;
      play();
    };
    const area = tabs[0].parentElement?.parentElement ?? frame;
    on(area, "pointerenter", hold);
    on(area, "pointerleave", release);
    on(area, "touchstart", hold, { passive: true });
    on(area, "touchend", () => window.setTimeout(release, 2500), { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) play();
        else pause();
      },
      { threshold: 0.35 },
    );
    io.observe(frame);

    show(0);
    root.classList.add("tabs-paused"); // nothing runs until the section is on screen

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearWas);
      io.disconnect();
      offs.forEach((off) => off());
    };
  }, []);

  return null;
}
