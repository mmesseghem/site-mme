import type { NextConfig } from "next";
import { redirectionsAncienSite } from "./lib/redirections-ancien-site";
import { domainesIndexables } from "./lib/referencement";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // Qualités d'image autorisées : 75 par défaut, 90 pour les portraits du trombinoscope (plus nets).
  images: { qualities: [75, 90] },

  // L'adresse racine mène vers la version française ; les adresses de l'ancien site mènent aux nouvelles pages.
  async redirects() {
    return [
      { source: "/", destination: "/fr", permanent: false },
      // Anciennes pages regroupées dans « Petite enfance » (2/12/2026).
      { source: "/:lang(fr|nl|en)/actions/la-recre", destination: "/:lang/actions/petite-enfance/la-recre", permanent: true },
      {
        source: "/:lang(fr|nl|en)/actions/psychomotricite-relationnelle",
        destination: "/:lang/actions/petite-enfance/psychomotricite",
        permanent: true,
      },
      ...redirectionsAncienSite,
    ];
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
      // Référencement : Google n'indexe le site que sur son adresse officielle (voir lib/referencement.ts).
      // Sur site-mme.vercel.app et les liens d'aperçu, chaque page lui dit « ne pas indexer ».
      {
        source: "/:path*",
        missing: [{ type: "host", value: domainesIndexables }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // L'espace d'administration n'est jamais indexé, quelle que soit l'adresse.
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
