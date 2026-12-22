"use client";

import { useEffect, useState } from "react";

/**
 * The phone-only "Book a demo" button pinned to the foot of the screen.
 * It stays hidden while another "Book a demo" button is on screen, so there are never two in view,
 * and slides up once the hero's has scrolled away.
 */
export default function StickyCta({
  href,
  watch,
  label = "Book a demo",
}: {
  href: string;
  watch: string[];
  label?: string;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const els = watch.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const hero = els[0];
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting);
      const anyVisible = [...visible.values()].some(Boolean);
      const pastHero = hero.getBoundingClientRect().bottom < 0;
      setShow(pastHero && !anyVisible);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [watch]);
  return (
    // iPhone Safari tints the strip behind its address bar with the background colour of anything pinned here,
    // the button included. The button's black is therefore painted as an image (see .stickycta in globals.css).
    <div className="stickycta m-only" data-show={show ? "" : undefined}>
      <a className="btn k" aria-hidden={!show} tabIndex={show ? 0 : -1} href={href}>
        {label}
      </a>
    </div>
  );
}
