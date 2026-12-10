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
};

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
