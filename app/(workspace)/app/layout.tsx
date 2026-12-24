import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/noto-serif-display/400.css";
import "@/components/app/app.css";
import type { Metadata, Viewport } from "next";

// The app has its own document, apart from the marketing pages: its own styles, and no place in search results.
export const metadata: Metadata = { title: "Order Inbox", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#f5f1ea" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
