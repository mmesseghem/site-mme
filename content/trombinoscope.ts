// Trombinoscope de l'équipe : forme des données et textes fixes (FR/NL/EN).
// Les personnes et les pôles viennent des fiches de l'espace d'administration (lib/equipe-public.ts).
// Règle : une photo n'est publiée qu'avec l'accord de la personne ; sinon, un rond avec les initiales.
import type { Locale } from "@/lib/i18n";
import type { PoleSlug } from "@/lib/site";

type T = Record<Locale, string>;

export type GroupeTrombi = {
  nom: T;
  couleur: string;
  // Page du pôle ; pour le groupe « Psychosocial et paramédical », chaque personne a sa propre page.
  page?: PoleSlug;
};

export type MembreTrombi = {
  id?: string;
  nom: string; // nom affiché, au choix de la personne (prénom, « Dr Legros »…)
  initiales: string;
  role: T;
  groupes: number[]; // indices dans la liste des pôles ; le premier fixe sa place sur la sphère
  photo?: string;
  page?: PoleSlug;
  ordres?: number[]; // rang dans chaque pôle de `groupes` (même ordre)
};

export const textesTrombi: Record<
  Locale,
  {
    titre: string;
    intro: string;
    toute: string;
    vous: string;
    vueSphere: string;
    vueListe: string;
    aideSphere: string;
    aidePole: string;
    voirPage: string;
    filtres: string;
    survol: string;
  }
> = {
  fr: {
    titre: "L'équipe",
    intro:
      "Une équipe pluridisciplinaire, sans hiérarchie entre les métiers, qui travaille ensemble autour de vous.",
    toute: "Toute l'équipe",
    vous: "Vous",
    vueSphere: "Sphère",
    vueListe: "Liste",
    aideSphere: "Faites glisser pour tourner la sphère, ou choisissez un pôle.",
    aidePole: "Faites glisser pour tourner autour du pôle.",
    voirPage: "Voir la page",
    filtres: "Choisir un pôle",
    survol: "Survolez un visage pour voir qui c'est.",
  },
  nl: {
    titre: "Het team",
    intro:
      "Een multidisciplinair team, zonder hiërarchie tussen de beroepen, dat samen rond u werkt.",
    toute: "Het hele team",
    vous: "U",
    vueSphere: "Bol",
    vueListe: "Lijst",
    aideSphere: "Sleep om de bol te draaien, of kies een team.",
    aidePole: "Sleep om rond het team te draaien.",
    voirPage: "Naar de pagina",
    filtres: "Kies een team",
    survol: "Ga met de muis over een gezicht om te zien wie het is.",
  },
  en: {
    titre: "The team",
    intro:
      "A multidisciplinary team, with no hierarchy between professions, working together around you.",
    toute: "Whole team",
    vous: "You",
    vueSphere: "Sphere",
    vueListe: "List",
    aideSphere: "Drag to turn the sphere, or choose a team.",
    aidePole: "Drag to turn around the team.",
    voirPage: "Go to the page",
    filtres: "Choose a team",
    survol: "Hover over a face to see who it is.",
  },
};
