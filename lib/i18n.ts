/**
 * Two languages: English (the source, written in the components) and Greek.
 *
 * Components write their text in English and pass it through t(). The Greek for each component is in
 * i18n/el/<Component>.ts, keyed by the English text. A text with no Greek entry is shown in English, and
 * `npm run i18n` lists any that are missing. Where one English text needs two different Greek ones in the
 * same component, give the second a note: t("Ready", "filter") reads the entry "Ready [filter]".
 */
export type Lang = "en" | "el";

export const LANGS: { lang: Lang; path: string; short: string; name: string }[] = [
  { lang: "en", path: "/", short: "EN", name: "English" },
  { lang: "el", path: "/el", short: "ΕΛ", name: "Ελληνικά" },
];

export type Dict = Record<string, string>;

/** A second Greek wording, kept beside the main one for comparison: i18n/gpt/<Component>.ts, at /el/chatgpt. */
export type Variant = "gpt";

export function tr(lang: Lang, el: Dict, over?: Dict | false) {
  return (text: string, note?: string): string => {
    if (lang !== "el") return text;
    const key = note ? `${text} [${note}]` : text;
    return (over && over[key]) || el[key] || text;
  };
}

export type T = ReturnType<typeof tr>;

/** Quotation marks around a quoted message: “…” in English, «…» in Greek. */
export function quote(lang: Lang, text: string) {
  return lang === "el" ? `«${text}»` : `“${text}”`;
}
