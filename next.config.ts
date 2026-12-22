import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Official logos are not kept in this repository by default. Put the files in public/brand
// (viber, whatsapp, gmail, outlook, softone, pylon; .svg, .png or .webp) and the page uses them in place of the plain marks and names.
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
    NEXT_PUBLIC_BRAND_GMAIL: brand("gmail"),
    NEXT_PUBLIC_BRAND_OUTLOOK: brand("outlook"),
    NEXT_PUBLIC_BRAND_SOFTONE: brand("softone"),
    NEXT_PUBLIC_BRAND_PYLON: brand("pylon"),
  },
};

export default nextConfig;
