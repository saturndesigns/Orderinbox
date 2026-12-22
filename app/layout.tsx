import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/noto-serif-display/400.css";
import "@fontsource/noto-serif-display/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Order Inbox · Every order finds its way",
  description:
    "Viber, WhatsApp, SMS, email, phone and photo orders become draft sales orders in SoftOne. Your team approves. Order Inbox does the typing.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
