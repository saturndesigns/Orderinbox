"use client";

import { useEffect, useLayoutEffect } from "react";
import type { MouseEvent } from "react";
import { tr, type Lang } from "@/lib/i18n";
import el from "@/i18n/el/SiteNav";
import LangSwitch from "@/components/LangSwitch";
import { Mark } from "@/components/Mark";
import { DEMO_URL } from "@/lib/site";

// Before the first paint in the browser; a plain effect on the server, where there is nothing to paint.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The menu, built the way Hellocard's is.
 * Desktop: it sits over the hero painting, and once the page has scrolled it becomes a floating white bar.
 * Phones: logo, the language switch and "Log in" only; the section links are hidden and "Book a demo" moves to the pinned
 * button at the foot of the screen (StickyCta).
 */
export default function SiteNav({ lang }: { lang: Lang }) {
  const t = tr(lang, el);
  useBeforePaint(() => {
    const nav = document.querySelector<HTMLElement>(".sitenav");
    if (!nav) return;
    // Older iPhones colour the bar above the page from the theme colour: the hero painting's edge at the top
    // of the page, the page's own colour once the menu has turned into a light bar.
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const update = () => {
      const scrolled = window.scrollY > 24;
      nav.toggleAttribute("data-scrolled", scrolled);
      theme?.setAttribute("content", scrolled ? "#f5f3ee" : "#25272e");
    };
    // Arriving part-way down the page should show the floating bar at once, without animating into place.
    nav.setAttribute("data-settling", "");
    update();
    const settled = window.setTimeout(() => nav.removeAttribute("data-settling"), 400);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.clearTimeout(settled);
      window.removeEventListener("scroll", update);
    };
  }, []);

  // The logo takes you back to the top.
  function toTop(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    if (window.location.hash) history.replaceState(history.state, "", window.location.pathname);
  }

  return (
    <nav className="sitenav" aria-label={t("Main")}>
      <div className="sitenav-in">
        <a className="brand" href="#" onClick={toTop} translate="no">
          <Mark size={17} />
          Order Inbox
        </a>
        <div className="links d-only">
          <a href="#how">{t("How it works")}</a>
          <a href="#wholesalers">{t("Who it’s for")}</a>
          <a href="#erp">{t("SoftOne and Pylon")}</a>
          <a href="#faq">{t("Questions")}</a>
        </div>
        <span className="sp" />
        <LangSwitch lang={lang} />
        <a className="btn login" href={lang === "el" ? "/el/app/login" : "/app/login"}>
          {t("Log in")}
        </a>
        <a className="btn demo d-only" href={DEMO_URL} target="_blank" rel="noopener">
          {t("Book a demo")}
        </a>
      </div>
    </nav>
  );
}
