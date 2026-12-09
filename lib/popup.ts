// Fenêtres d'annonce (« pop-up ») : forme des données, utilisable côté serveur et navigateur.
// Gérées depuis l'espace d'administration (/admin/popup), table « popups » (0009_popups.sql).
import type { Locale } from "@/lib/i18n";

export type TextesPopup = Record<Locale, string>;
export type BoutonPopup = "aucun" | "visite" | "lien";
export type PagesPopup = "accueil" | "toutes";

export type Popup = {
  id: string;
  titre: TextesPopup;
  texte: TextesPopup;
  bouton: BoutonPopup;
  bouton_texte: TextesPopup;
  lien: string | null;
  festif: boolean;
  pages: PagesPopup;
  debut: string; // date et heure (ISO)
  fin: string;
  publie: boolean;
};

/** Ce que le site public reçoit : les textes dans une seule langue. */
export type PopupPublic = Pick<Popup, "id" | "bouton" | "lien" | "festif" | "pages" | "debut" | "fin"> & {
  titre: string;
  texte: string;
  boutonTexte: string;
};

export const MAX_TITRE = 80;
export const MAX_TEXTE = 500;
export const MAX_BOUTON = 40;

export const libellesBouton: Record<BoutonPopup, string> = {
  aucun: "Aucun (seulement « Fermer »)",
  visite: "« Faire la visite guidée »",
  lien: "Un lien (page du site ou adresse https://)",
};
export const libellesPages: Record<PagesPopup, string> = {
  accueil: "Sur la page d'accueil seulement",
  toutes: "Sur toutes les pages (sauf le formulaire de médicaments)",
};
