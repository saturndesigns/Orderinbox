import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/noto-serif-display/400.css";
import "@fontsource/noto-serif-display/500.css";
import "@/app/globals.css";
import type { Lang } from "@/lib/i18n";

/**
 * The document shell both languages share. Each language has its own root layout (app/(en) and app/(el))
 * so that <html lang> is right for it: browsers, screen readers and search engines read the language from
 * there, and Greek capitals lose their accents only when the page says it is Greek.
 */
export default function Root({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}
