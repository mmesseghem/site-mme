// Données communes aux écrans « Ajouter une personne » et « Modifier une fiche ».
import type { clientSupabase } from "@/lib/supabase/serveur";
import type { Textes } from "@/lib/newsletter";
import type { Pole } from "@/lib/equipe";

type Client = Awaited<ReturnType<typeof clientSupabase>>;

/** Les pôles, et les intitulés de fonction déjà utilisés (pour rester cohérents d'une fiche à l'autre). */
export async function chargerReperes(supabase: Client): Promise<{ poles: Pole[]; intitules: Textes[] }> {
  const [{ data: poles }, { data: fonctions }] = await Promise.all([
    supabase.from("poles_equipe").select("slug, nom, couleur, page, ordre").order("ordre").returns<Pole[]>(),
    supabase.from("fiches_equipe").select("fonction").returns<{ fonction: Textes }[]>(),
  ]);
  const vus = new Map<string, Textes>();
  for (const { fonction } of fonctions ?? []) {
    if (fonction?.fr && fonction.nl && fonction.en && !vus.has(fonction.fr)) vus.set(fonction.fr, fonction);
  }
  return { poles: poles ?? [], intitules: [...vus.values()].sort((a, b) => a.fr.localeCompare(b.fr, "fr")) };
}
