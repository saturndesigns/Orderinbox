"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import type { MouseEvent } from "react";
import { tr, type Lang, type Variant } from "@/lib/i18n";
import el from "@/i18n/el/SiteNav";
import gpt from "@/i18n/gpt/SiteNav";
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
export default function SiteNav({ lang, v, sub }: { lang: Lang; v?: Variant; sub?: string }) {
  const t = tr(lang, el, v && gpt);
  // On a page other than the landing page (`sub` is its name) the logo and the section links lead back to it.
  const home = sub ? (lang === "el" ? "/el" : "/") : "";
  // Someone already signed in sees a way back to their orders, not an invitation to log in. The page itself is
  // the same for everyone, so this is read from the browser's own sign-in cookie once the page is showing.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    try {
      setSignedIn(/(?:^|;\s*)sb-[^=;]*-auth-token(?:\.\d+)?=/.test(document.cookie));
    } catch {
      // No cookies to read: the button stays "Log in", which still leads to the app.
    }
  }, []);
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
        <a className="brand" href={home || "#"} onClick={sub ? undefined : toTop} translate="no">
          <Mark size={17} />
          Order Inbox
        </a>
        <div className="links d-only">
          <a href={`${home}#how`}>{t("How it works")}</a>
          <a href={`${home}#wholesalers`}>{t("Who it’s for")}</a>
          <a href={`${home}#erp`}>{t("SoftOne and Pylon")}</a>
          <a href={`${home}#faq`}>{t("Questions")}</a>
        </div>
        <span className="sp" />
        <LangSwitch lang={lang} page={sub} />
        <a className="btn login" href={lang === "el" ? "/el/app" : "/app"}>
          {signedIn ? (
            <>
              {/* The full name where there is room; a phone's bar has space for one short word. */}
              <span className="d-only">{t("Dashboard")}</span>
              <span className="m-only">{t("Open")}</span>
            </>
          ) : (
            t("Log in")
          )}
        </a>
        <a className="btn demo d-only" href={DEMO_URL} target="_blank" rel="noopener">
          {t("Book a demo")}
        </a>
      </div>
    </nav>
  );
}
