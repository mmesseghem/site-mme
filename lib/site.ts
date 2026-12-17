// Informations pratiques de la maison médicale.
// Source : fichier de contexte du projet. Ne rien modifier sans confirmation de l'équipe.
import type { Locale } from "@/lib/i18n";

export const contact = {
  rue: "Rue Esseghem 24",
  ville: "1090 Jette",
  telephone: "02 424 25 40",
  telephoneLien: "tel:+3224242540",
  fax: "02 420 36 90",
  email: "info@mmesseghem.be",
  garde: "1733",
  gardeLien: "tel:1733",
  urgences: "112",
  urgencesLien: "tel:112",
} as const;

// Heures d'ouverture de l'accueil (heure de Bruxelles) : lundi à vendredi, 8 h à 19 h.
// Les jours fériés légaux belges sont considérés comme fermés (voir lib/horaires.ts).
export const ouverture = { jours: [1, 2, 3, 4, 5], debut: 8, fin: 19 } as const;

// Fermetures exceptionnelles connues (date à Bruxelles, "AAAA-MM-JJ") : heure de fermeture anticipée (ex. 16 = 16 h),
// ou "ferme" pour toute la journée. Le statut d'ouverture de l'accueil en tient compte. À annoncer aussi dans le bandeau.
// Solution rapide du 14/12/2026 ; plus tard, ces fermetures se régleront dans l'espace d'administration (formulaire du bandeau).
export const fermeturesExceptionnelles: Readonly<Record<string, number | "ferme">> = {
  "2026-12-24": 16, // fermeture à 16 h (bandeau de décembre 2026)
  "2026-12-31": 16, // fermeture à 16 h (bandeau de décembre 2026)
};

// Inscriptions de nouveaux patients : fermées (26/11/2026). Plus aucune mention de liste d'attente sur le site (15/12/2026) ; formulaire d'inscription éventuel à voir avec l'équipe.
// Si la situation change : passer à true, puis adapter la carte « S'inscrire » de l'accueil
// (content/dictionnaires.ts, accueil.souhaits). La page S'inscrire change toute seule.
export const inscriptionsOuvertes = false;

// Médecins proposés dans le formulaire de demande de médicaments (liste donnée par Michaël, novembre 2026).
// Liste vide = le champ « Médecin » est masqué.
export const medecins: string[] = [
  "Dr Noki Magali",
  "Dr Legros Joseph",
  "Dr Kabore Doris",
  "Dr Daudre-Vignier Victoria",
  "Dr Nkiemene Elodie",
];

// Bandeau d'alerte en haut de toutes les pages (fermeture exceptionnelle, congés…).
// Le bandeau se gère maintenant depuis l'espace d'administration (/admin/bandeau, table « bandeaux », 0008).
// Ce réglage ne sert plus que de secours, tant que la table n'existe pas encore dans la base. null = rien.
export const alerte: Record<Locale, string> | null = null;

// Structure du menu (version 1 de la maquette).
// Les adresses sont les mêmes dans les trois langues ; seuls les libellés changent.
export const equipe = [
  "accueil",
  "medecine-generale",
  "kinesitherapie",
  "pole-infirmier",
  "psychologue",
  "assistante-sociale",
  "logopedie",
  "ergotherapie",
  "actrices-en-sante",
  "pole-administratif",
] as const;

export const pratique = [
  "demande-medicaments",
  "inscription",
  "faq",
  "numeros-utiles",
  "newsletter",
] as const;

export const actions = [
  "planning",
  "petite-enfance", // La Récré, éveil musical et psychomotricité (page unique depuis le 2/12/2026)
] as const;

// Pages de la maison médicale accessibles depuis l'accueil et le pied de page.
export const maison = [
  "philosophie", // « Notre philosophie et notre histoire » (l'ancienne page « historique » y est réunie, 14/12/2026)
  "offres-emploi",
  "confidentialite",
] as const;

export type PoleSlug = (typeof equipe)[number];
export type PratiqueSlug = (typeof pratique)[number];
export type ActionSlug = (typeof actions)[number];
export type MaisonSlug = (typeof maison)[number];

// « Nos services » sur l'accueil : chaque soin mène à la page du pôle correspondant.
export const soins = [
  "medecine-generale",
  "pole-infirmier",
  "kinesitherapie",
  "psychologue",
  "logopedie",
  "ergotherapie",
  "assistante-sociale",
  "actrices-en-sante",
] as const satisfies readonly PoleSlug[];
export type SoinSlug = (typeof soins)[number];

// Toutes les pages provisoires, avec leur adresse.
export const pagesProvisoires: { segments: string[] }[] = [
  ...equipe.map((s) => ({ segments: ["equipe", s] })),
  ...pratique.map((s) => ({ segments: ["pratique", s] })),
  // « planning » et « petite-enfance » ont leur propre page (app/[lang]/actions/planning), alimentée par l'espace d'administration.
  ...actions.filter((s) => s !== "planning" && s !== "petite-enfance").map((s) => ({ segments: ["actions", s] })),
  ...maison.map((s) => ({ segments: [s] })),
];
