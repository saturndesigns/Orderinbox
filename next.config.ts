import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// The official Viber and WhatsApp logos are not kept in this repository by default.
// Put viber.svg and whatsapp.svg (or .png / .webp) in public/brand and every channel mark on the page uses them.
function brand(name: string) {
  for (const ext of ["svg", "png", "webp"]) {
    if (fs.existsSync(path.join(process.cwd(), "public", "brand", `${name}.${ext}`)))
      return `/brand/${name}.${ext}`;
  }
  return "";
}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BRAND_VIBER: brand("viber"),
    NEXT_PUBLIC_BRAND_WHATSAPP: brand("whatsapp"),
  },
};

export default nextConfig;
