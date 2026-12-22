import type { ReactNode } from "react";

// Set at build time by next.config.ts: the path of the official logo file in public/brand, or "" when there is none.
const LOGOS = {
  softone: process.env.NEXT_PUBLIC_BRAND_SOFTONE || "",
  pylon: process.env.NEXT_PUBLIC_BRAND_PYLON || "",
};

/**
 * An ERP's logo inside its tile. Shows the official SoftOne or Pylon logo when its file is in public/brand,
 * and the name passed as children when it is not.
 */
export default function BrandLogo({
  brand,
  name,
  children,
}: {
  brand: keyof typeof LOGOS;
  name: string;
  children: ReactNode;
}) {
  const src = LOGOS[brand];
  // The name is a brand: browsers that auto-translate the page leave it alone.
  if (!src) return <span translate="no">{children}</span>;
  return (
    <img
      src={src}
      alt={name}
      style={{ display: "block", maxWidth: "72%", maxHeight: "46%", objectFit: "contain" }}
    />
  );
}
