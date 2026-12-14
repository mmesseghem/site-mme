// Bandeau d'alerte : réglages communs (couleurs, forme des données), utilisables côté serveur et navigateur.
// Géré depuis l'espace d'administration (/admin/bandeau), table « bandeaux » (0008_bandeau_alerte.sql).
import type { Locale } from "@/lib/i18n";

export type CouleurBandeau = "bordeaux" | "vert" | "orange" | "jaune" | "bleu" | "gris";
export type TextesBandeau = Record<Locale, string>;

export type Bandeau = {
  id: string;
  message: TextesBandeau;
  lien: string | null;
  couleur: CouleurBandeau;
  debut: string; // date et heure (ISO)
  fin: string;
  attirer_oeil: boolean;
  publie: boolean;
  // Fermeture liée (0012, 14/12/2026) : jours « AAAA-MM-JJ » ; heure = fermeture anticipée, null = toute la journée.
  fermeture_du?: string | null;
  fermeture_au?: string | null;
  fermeture_heure?: number | null;
  // Plusieurs fermetures (0015) : remplace les trois champs ci-dessus.
  fermetures?: PeriodeFermeture[];
};

/** Une fermeture : du … au … (inclus), toute la journée (heure = null) ou à partir de cette heure. */
export type PeriodeFermeture = { du: string; au: string; heure: number | null };
export const MAX_FERMETURES = 10;

/** Fermetures d'un bandeau : la liste (0015), ou l'ancienne fermeture unique (0012). */
export function periodesFermeture(b: Pick<Bandeau, "fermetures" | "fermeture_du" | "fermeture_au" | "fermeture_heure">): PeriodeFermeture[] {
  if (Array.isArray(b.fermetures) && b.fermetures.length) return b.fermetures;
  return b.fermeture_du && b.fermeture_au ? [{ du: b.fermeture_du, au: b.fermeture_au, heure: b.fermeture_heure ?? null }] : [];
}

/** Ce que le site public reçoit : le message dans une seule langue. */
export type BandeauPublic = Pick<Bandeau, "id" | "lien" | "couleur" | "debut" | "fin" | "attirer_oeil"> & { texte: string };

// Fonds pleins, pour que le bandeau se remarque. Contraste texte/fond d'au moins 4,5 pour 1 partout (lisible par tous).
export const couleursBandeau: Record<CouleurBandeau, { nom: string; fond: string; texte: string; usage: string }> = {
  bordeaux: { nom: "Bordeaux", fond: "#6C0E0F", texte: "#FFFFFF", usage: "information importante" },
  vert: { nom: "Vert", fond: "#137A39", texte: "#FFFFFF", usage: "bonne nouvelle, campagne" },
  orange: { nom: "Orange", fond: "#A33F00", texte: "#FFFFFF", usage: "urgent, fermeture" },
  jaune: { nom: "Jaune", fond: "#F2C230", texte: "#2A1A1B", usage: "attention, changement" },
  bleu: { nom: "Bleu", fond: "#1F4E79", texte: "#FFFFFF", usage: "information pratique" },
  gris: { nom: "Gris", fond: "#5E5F62", texte: "#FFFFFF", usage: "information neutre" },
};

export const estCouleurBandeau = (c: unknown): c is CouleurBandeau => typeof c === "string" && c in couleursBandeau;

/** Lien accepté : une page du site (« /fr/… ») ou une adresse sécurisée (« https://… »). */
export const lienValide = (s: string) => /^(\/[^\s]*|https:\/\/[^\s]+)$/.test(s);

export const MAX_MESSAGE = 220;

export type EtatBandeau = "brouillon" | "programme" | "affiche" | "termine";
export function etatBandeau(b: Pick<Bandeau, "publie" | "debut" | "fin">, maintenant = Date.now()): EtatBandeau {
  if (!b.publie) return "brouillon";
  if (Date.parse(b.fin) <= maintenant) return "termine";
  if (Date.parse(b.debut) > maintenant) return "programme";
  return "affiche";
}

/** Fermetures exceptionnelles annoncées par des bandeaux publiés : { "AAAA-MM-JJ": heure de fermeture | "ferme" }. */
export function fermeturesDesBandeaux(bandeaux: Pick<Bandeau, "publie" | "fermetures" | "fermeture_du" | "fermeture_au" | "fermeture_heure">[]) {
  const r: Record<string, number | "ferme"> = {};
  for (const b of bandeaux) {
    if (!b.publie) continue;
    for (const p of periodesFermeture(b)) {
      const debut = Date.parse(`${p.du}T00:00:00Z`);
      const fin = Date.parse(`${p.au}T00:00:00Z`);
      if (Number.isNaN(debut) || Number.isNaN(fin) || fin < debut || fin - debut > 62 * 86_400_000) continue;
      for (let t = debut; t <= fin; t += 86_400_000) {
        const jour = new Date(t).toISOString().slice(0, 10);
        r[jour] = fusionnerFermeture(r[jour], typeof p.heure === "number" ? p.heure : "ferme");
      }
    }
  }
  return r;
}

/** Deux fermetures le même jour : la plus large l'emporte (journée entière, sinon l'heure la plus tôt). */
export function fusionnerFermeture(a: number | "ferme" | undefined, b: number | "ferme"): number | "ferme" {
  if (a === undefined) return b;
  if (a === "ferme" || b === "ferme") return "ferme";
  return Math.min(a, b);
}
