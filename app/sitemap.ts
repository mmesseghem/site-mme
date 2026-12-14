// Plan du site pour les moteurs de recherche (/sitemap.xml), avec les trois langues de chaque page.
// Seules les pages vraiment prêtes y figurent : pas les pages « en préparation », ni l'espace d'administration.
import type { MetadataRoute } from "next";
import { activites as activitesPE } from "@/content/petite-enfance";
import { pagesContenu } from "@/content/pages";
import { locales } from "@/lib/i18n";
import { numerosPublies } from "@/lib/newsletter-publique";
import { planningPublie } from "@/lib/planning-public";
import { adresseOfficielle } from "@/lib/referencement";
import { pagesProvisoires } from "@/lib/site";

function entrees(chemin: string): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = `${adresseOfficielle}/${l}${chemin}`;
  return locales.map((l) => ({ url: `${adresseOfficielle}/${l}${chemin}`, alternates: { languages } }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const chemins = [
    "",
    "/contact",
    "/actions/planning",
    "/actions/petite-enfance",
    ...activitesPE.map((a) => `/actions/petite-enfance/${a.slug}`),
    // Pages intérieures dont le contenu est écrit dans les trois langues.
    ...pagesProvisoires
      .map((p) => p.segments.join("/"))
      .filter((c) => locales.every((l) => pagesContenu[c]?.[l]))
      .map((c) => `/${c}`),
  ];
  const planning = await planningPublie();
  if (!planning.exemple) chemins.push(...planning.activites.map((a) => `/actions/planning/${a.id}`));
  chemins.push(...(await numerosPublies()).map((n) => `/newsletter/${n.numero}`));
  return chemins.flatMap(entrees);
}
