import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const config: NextConfig = {
  images: { qualities: [50, 75], formats: ["image/avif", "image/webp"] },
};
export default withNextIntl(config);
