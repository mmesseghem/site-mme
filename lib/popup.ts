// Annonces (fenêtres « pop-up ») : forme des données, utilisable côté serveur et navigateur.
// Gérées depuis l'espace d'administration (/admin/popup), table « popups » (0009_popups.sql).
// Une annonce = un petit article en blocs (comme la newsletter) qui s'ouvre au-dessus du site, une fois par visiteur,
// et qui a aussi sa propre page (/[lang]/annonce/[id]) pour être partagée ou relue.
import type { Locale } from "@/lib/i18n";
import type { Bloc, Textes } from "@/lib/newsletter";

export type BoutonPopup = "aucun" | "visite" | "activite" | "lien";
export type PagePopup = "accueil" | "toutes" | "equipe" | "pratique" | "planning" | "petite-enfance";

export type Popup = {
  id: string;
  titre: Textes;
  blocs: Bloc[];
  bouton: BoutonPopup;
  bouton_texte: Textes;
  lien: string | null;
  activite_id: string | null;
  festif: boolean;
  pages: PagePopup[];
  debut: string; // date et heure (ISO)
  fin: string;
  publie: boolean;
  version: number;
  modifie_le?: string;
};

export const COLONNES_POPUP = "id, titre, blocs, bouton, bouton_texte, lien, activite_id, festif, pages, debut, fin, publie, version, modifie_le";

export const MAX_TITRE = 120;
export const MAX_BOUTON = 50;

export const libellesBouton: Record<BoutonPopup, string> = {
  aucun: "Aucun (seulement « Fermer »)",
  visite: "Lancer la visite guidée du site",
  activite: "Ouvrir une activité du planning (et s'y inscrire)",
  lien: "Un lien : page du site, adresse https://… ou e-mail (mailto:…)",
};

export const pagesPopup: PagePopup[] = ["accueil", "toutes", "equipe", "pratique", "planning", "petite-enfance"];
export const libellesPages: Record<PagePopup, string> = {
  accueil: "Page d'accueil",
  toutes: "Toutes les pages",
  equipe: "Pages de l'équipe",
  pratique: "En pratique (FAQ, inscription, newsletter…)",
  planning: "Planning des activités",
  "petite-enfance": "Petite enfance",
};

/** Libellés du bouton principal quand l'équipe n'en écrit pas (FR/NL/EN). */
export const boutonParDefaut: Record<Exclude<BoutonPopup, "aucun">, Textes> = {
  visite: { fr: "Faire la visite guidée", nl: "Rondleiding starten", en: "Take the tour" },
  activite: { fr: "Voir l'activité et s'inscrire", nl: "Bekijk de activiteit en schrijf u in", en: "See the activity and register" },
  lien: { fr: "En savoir plus", nl: "Meer weten", en: "Find out more" },
};

/** Lien accepté : une page du site (« /fr/… »), une adresse sécurisée (« https://… ») ou un e-mail (« mailto:… »). */
export const lienPopupValide = (s: string) => /^(\/\S*|https:\/\/\S+|mailto:[^\s@]+@[^\s@]+)$/.test(s);

/** La page `chemin` (ex. « /fr/actions/planning/… ») fait-elle partie des pages choisies ? Jamais le formulaire de médicaments. */
export function pageConcernee(pages: PagePopup[], chemin: string, lang: Locale): boolean {
  const reste = chemin.replace(new RegExp(`^/${lang}`), "") || "/";
  if (reste.startsWith("/pratique/demande-medicaments") || reste.startsWith("/annonce/")) return false;
  return pages.some((p) =>
    p === "toutes" ? true
      : p === "accueil" ? reste === "/"
      : p === "equipe" ? reste.startsWith("/equipe")
      : p === "pratique" ? reste.startsWith("/pratique")
      : p === "planning" ? reste.startsWith("/actions/planning")
      : reste.startsWith("/actions/petite-enfance"),
  );
}

/** Adresse du bouton principal dans la langue du visiteur (null si aucun bouton ou activité retirée). */
export function adresseBouton(p: Pick<Popup, "bouton" | "lien" | "activite_id">, lang: Locale): string | null {
  if (p.bouton === "visite") return `/${lang}?visite=1`;
  if (p.bouton === "activite") return p.activite_id ? `/${lang}/actions/planning/${p.activite_id}` : null;
  if (p.bouton === "lien" && p.lien) return p.lien.replace(/^\/(fr|nl|en)(?=\/|$|\?)/, `/${lang}`);
  return null;
}

/** Ce que le site public reçoit : tout dans une seule langue. */
export type PopupPublic = {
  id: string;
  version: number;
  titre: string;
  blocs: Bloc[];
  bouton: BoutonPopup;
  boutonTexte: string;
  adresse: string | null;
  festif: boolean;
  pages: PagePopup[];
  debut: string;
  fin: string;
};

export function versPublic(p: Popup, lang: Locale): PopupPublic {
  const defaut = p.bouton === "aucun" ? "" : boutonParDefaut[p.bouton][lang];
  return {
    id: p.id, version: p.version, titre: p.titre[lang], blocs: p.blocs ?? [], bouton: p.bouton,
    boutonTexte: p.bouton_texte?.[lang]?.trim() || defaut, adresse: adresseBouton(p, lang),
    festif: p.festif, pages: p.pages, debut: p.debut, fin: p.fin,
  };
}
