"use client";

import { useEffect, useState } from "react";
import type { Variant } from "@/lib/i18n";

/**
 * A small switch between the two Greek wordings, for comparing them: "Claude" is /el, "ChatGPT" is /el/chatgpt.
 * It always shows on /el/chatgpt. On /el it shows only after arriving through the switch (?compare), so ordinary
 * visitors never see it and nothing on the site leads to the second wording.
 */
export default function VersionTag({ v }: { v?: Variant }) {
  const [show, setShow] = useState(Boolean(v));
  useEffect(() => {
    if (!v) setShow(new URLSearchParams(window.location.search).has("compare"));
  }, [v]);
  if (!show) return null;
  const items = [
    { name: "Claude", href: "/el?compare", on: !v },
    { name: "ChatGPT", href: "/el/chatgpt", on: v === "gpt" },
  ];
  return (
    <div className="vtag" role="group" aria-label="Greek wording">
      {items.map((item) =>
        item.on ? (
          <span key={item.name} className="on" aria-current="true">
            {item.name}
          </span>
        ) : (
          <a key={item.name} href={item.href} rel="nofollow">
            {item.name}
          </a>
        ),
      )}
    </div>
  );
}
