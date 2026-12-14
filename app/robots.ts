// Consignes pour les moteurs de recherche (/robots.txt).
// L'interdiction d'indexer site-mme.vercel.app et les liens d'aperçu ne passe pas par ici,
// mais par l'en-tête « X-Robots-Tag » (next.config.ts) : voir lib/referencement.ts.
import type { MetadataRoute } from "next";
import { adresseOfficielle } from "@/lib/referencement";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${adresseOfficielle}/sitemap.xml`,
  };
}
