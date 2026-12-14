import type { NextConfig } from "next";
import { redirectionsAncienSite } from "./lib/redirections-ancien-site";
import { domainesIndexables } from "./lib/referencement";

// Expression qui reconnaît un en-tête « Accept-Language » dont la première langue parmi fr, nl et en est `l`.
// Ex. pour « nl » : « nl-BE,nl;q=0.9,fr;q=0.8 » oui ; « fr-BE,nl;q=0.5 » non.
function premiereLangue(l: "fr" | "nl" | "en"): string {
  return `^(?:(?!(?:fr|nl|en)\\b)[^,]*,\\s*)*${l}\\b.*`;
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // Qualités d'image autorisées : 75 par défaut, 90 pour les portraits du trombinoscope (plus nets).
  // Photos de l'équipe : seulement depuis le rangement « photos-equipe » de notre projet Supabase.
  images: {
    qualities: [75, 90],
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL
      ? [new URL(`${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/photos-equipe/**`)]
      : [],
  },

  // L'adresse racine mène vers la version française ; les adresses de l'ancien site mènent aux nouvelles pages.
  async redirects() {
    return [
      // Adresse racine : la langue réglée dans le navigateur du visiteur (en-tête « Accept-Language »), sinon le français.
      // On suit la première langue de la liste parmi FR, NL et EN (ex. « de, en ; nl » → anglais).
      // Seulement pour l'adresse racine : un lien vers /fr, /nl ou /en garde toujours sa langue. Rien n'est enregistré.
      ...(["fr", "nl", "en"] as const).map((l) => ({
        source: "/",
        has: [{ type: "header" as const, key: "accept-language", value: premiereLangue(l) }],
        destination: `/${l}`,
        permanent: false,
      })),
      { source: "/", destination: "/fr", permanent: false },
      // Anciennes pages regroupées dans « Petite enfance » (2/12/2026).
      { source: "/:lang(fr|nl|en)/actions/la-recre", destination: "/:lang/actions/petite-enfance/la-recre", permanent: true },
      {
        source: "/:lang(fr|nl|en)/actions/psychomotricite-relationnelle",
        destination: "/:lang/actions/petite-enfance/psychomotricite",
        permanent: true,
      },
      // « Notre histoire » est réunie avec « Notre philosophie » (14/12/2026).
      { source: "/:lang(fr|nl|en)/historique", destination: "/:lang/philosophie#histoire", permanent: true },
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
