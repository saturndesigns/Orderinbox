"use client";

import type { MouseEvent } from "react";
import { LANGS, type Lang } from "@/lib/i18n";

/**
 * Links to this page in the other language: "EN / ΕΛ" in the menu, the full names in the footer.
 * A visitor who switches part-way down the page lands on the section they were reading, not back at the top.
 */
export default function LangSwitch({
  lang,
  full = false,
  page,
}: {
  lang: Lang;
  full?: boolean;
  /** On a page other than the landing page, its name ("privacy"): the switch then leads to that page in the other language. */
  page?: string;
}) {
  const to = (path: string) => (page ? `${path === "/" ? "" : path}/${page}` : path);
  function go(event: MouseEvent<HTMLAnchorElement>, path: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    const mark = window.innerHeight * 0.4;
    let id = "";
    document.querySelectorAll<HTMLElement>("main [id]:not(a)").forEach((section) => {
      if (section.getBoundingClientRect().top <= mark) id = section.id;
    });
    if (!id) return;
    event.preventDefault();
    window.location.assign(`${path}#${id}`);
  }
  return (
    <div
      className={full ? "langsw full" : "langsw"}
      role="group"
      aria-label={lang === "el" ? "Γλώσσα" : "Language"}
    >
      {LANGS.map((l, i) => (
        <span key={l.lang} className="langsw-i">
          {i > 0 && !full && (
            <span className="sep" aria-hidden="true">
              /
            </span>
          )}
          {l.lang === lang ? (
            <span className="on" lang={l.lang} aria-current="true">
              {full ? l.name : l.short}
            </span>
          ) : (
            <a
              href={to(l.path)}
              hrefLang={l.lang}
              lang={l.lang}
              aria-label={full ? undefined : l.name}
              onClick={(event) => go(event, to(l.path))}
            >
              {full ? l.name : l.short}
            </a>
          )}
        </span>
      ))}
    </div>
  );
}
