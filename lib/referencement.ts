// Référencement (Google et autres moteurs de recherche), préparé le 8/12/2026 pour la mise en ligne.
//
// Le principe : le site ne se laisse indexer QUE sur son adresse officielle. Partout ailleurs
// (site-mme.vercel.app, liens d'aperçu des branches), chaque page est envoyée avec l'en-tête
// « X-Robots-Tag: noindex » (voir next.config.ts) : Google ne la met pas dans ses résultats.
// Le jour de la bascule, il n'y a donc rien à changer dans le code : dès que le domaine pointe
// vers Vercel, le site devient visible dans Google.
//
// Si l'adresse officielle change (avec ou sans « www »), il suffit de modifier les deux lignes ci-dessous.
import { locales, type Locale } from "./i18n";

/** Adresse officielle du site, sans « / » final. Choix du 9/12/2026 : avec « www » (l'adresse sans « www » y renvoie, réglage Vercel). */
export const adresseOfficielle = "https://www.maisonmedicaleesseghem.be";

/** Noms de domaine sur lesquels le site peut être indexé (avec et sans « www »), pour next.config.ts. */
export const domainesIndexables = "(www\\.)?maisonmedicaleesseghem\\.be";

/**
 * Adresse de référence d'une page et liens vers ses versions dans les autres langues
 * (ce que Google appelle « hreflang »), pour le champ `alternates` des métadonnées.
 * `chemin` : l'adresse sans la langue, « » pour l'accueil, sinon « /contact », « /equipe/logopedie »…
 */
export function alternatesPour(lang: Locale, chemin = "") {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = `/${l}${chemin}`;
  languages["x-default"] = `/fr${chemin}`;
  return { canonical: `/${lang}${chemin}`, languages };
}
