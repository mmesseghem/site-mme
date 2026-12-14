// Cadre « Ouvert / Fermé » de l'accueil, avec les fermetures annoncées par les bandeaux publiés (0012)
// ajoutées à celles de lib/site.ts. Données mises en cache, rafraîchies à chaque enregistrement d'un bandeau.
import StatutOuverture, { type TextesStatut } from "@/components/StatutOuverture";
import { bandeauxPublies } from "@/lib/bandeau-public";
import { fermeturesDesBandeaux, fusionnerFermeture } from "@/lib/bandeau";
import { fermeturesExceptionnelles } from "@/lib/site";
import type { Locale } from "@/lib/i18n";

export default async function StatutOuvertureServeur({ t, lang }: { t: TextesStatut; lang: Locale }) {
  const fermetures: Record<string, number | "ferme"> = { ...fermeturesExceptionnelles };
  for (const [jour, f] of Object.entries(fermeturesDesBandeaux((await bandeauxPublies()) ?? []))) {
    fermetures[jour] = fusionnerFermeture(fermetures[jour], f);
  }
  return <StatutOuverture t={t} lang={lang} fermetures={fermetures} />;
}
