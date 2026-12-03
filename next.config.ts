import type { NextConfig } from "next";
import { redirectionsAncienSite } from "./lib/redirections-ancien-site";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // L'adresse racine mène vers la version française ; les adresses de l'ancien site mènent aux nouvelles pages.
  async redirects() {
    return [{ source: "/", destination: "/fr", permanent: false }, ...redirectionsAncienSite];
  },

  // En-têtes de sécurité envoyés avec chaque page.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
