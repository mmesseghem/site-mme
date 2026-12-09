// Petits outils communs aux inscriptions (site public et espace d'administration).
import type { Locale } from "@/lib/i18n";
import { formatDate, formatPlage, resumeRegle, seances, type Activite } from "@/lib/planning";

/** « mardi 12 janvier, 14:00 – 16:00 » pour une séance ; la règle de répétition pour un cycle. */
export function decrireQuand(a: Activite, seance: string | null, lang: Locale): string {
  if (seance) {
    const s = seances(a).find((x) => x.dateOrigine === seance);
    return `${formatDate(s?.date ?? seance, lang)}, ${formatPlage(s?.heureDebut ?? a.heure_debut, s?.heureFin ?? a.heure_fin, lang)}`;
  }
  return `${resumeRegle(a.repetition, lang)}, ${formatPlage(a.heure_debut, a.heure_fin, lang)}`;
}
