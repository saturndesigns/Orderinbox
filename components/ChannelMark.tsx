import type { ReactNode } from "react";

// Set at build time by next.config.ts: the path of the official logo file in public/brand, or "" when there is none.
const LOGOS = {
  viber: process.env.NEXT_PUBLIC_BRAND_VIBER || "",
  whatsapp: process.env.NEXT_PUBLIC_BRAND_WHATSAPP || "",
  gmail: process.env.NEXT_PUBLIC_BRAND_GMAIL || "",
  outlook: process.env.NEXT_PUBLIC_BRAND_OUTLOOK || "",
};
const NAMES = { viber: "Viber", whatsapp: "WhatsApp", gmail: "Gmail", outlook: "Outlook" };

/**
 * A channel's mark. Shows the Viber, WhatsApp, Gmail or Outlook logo when its file is in public/brand,
 * and the plain chip passed as children when it is not.
 */
export default function ChannelMark({
  channel,
  size,
  radius,
  decorative = false,
  children,
}: {
  channel: keyof typeof LOGOS;
  size: number;
  radius: number;
  /** True where the channel is already named beside the mark. */
  decorative?: boolean;
  children: ReactNode;
}) {
  const src = LOGOS[channel];
  if (!src) return <>{children}</>;
  return (
    <img
      src={src}
      alt={decorative ? "" : NAMES[channel]}
      width={size}
      height={size}
      style={{
        flex: "none",
        display: "block",
        width: size,
        height: size,
        borderRadius: radius,
        objectFit: "contain",
      }}
    />
  );
}
