// Trombinoscope de l'équipe (aperçu du 4/12/2026).
// Plus tard, ces fiches seront tenues dans l'espace d'administration (décisions du 2/12).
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
  groupes: number[]; // indices dans `groupesTrombi` ; le premier fixe sa place sur la sphère
  photo?: string;
  page?: PoleSlug;
  ordres?: number[]; // rang dans chaque pôle de `groupes` (même ordre)
};

const P = "/images/photos/";

// Portraits de la séance photo 2025 (accord donné à l'époque).
const photos: Record<string, string> = {
  Estelle: P + "equipe-estelle.jpg",
  Nancy: P + "equipe-nancy.jpg",
  Rachel: P + "equipe-rachel.jpg",
  Harry: P + "equipe-harry.jpg",
  Martin: P + "equipe-martin.jpg",
  "Marie-Hélène": P + "equipe-marie-helene.jpg",
  Élise: P + "equipe-elise.jpg",
};

export const groupesTrombi: GroupeTrombi[] = [
  {
    nom: { fr: "Accueil", nl: "Onthaal", en: "Reception" },
    couleur: "#6C0E0F",
    page: "accueil",
  },
  {
    nom: {
      fr: "Médecine générale",
      nl: "Huisartsgeneeskunde",
      en: "General practice",
    },
    couleur: "#189144",
    page: "medecine-generale",
  },
  {
    nom: { fr: "Kinésithérapie", nl: "Kinesitherapie", en: "Physiotherapy" },
    couleur: "#B4636A",
    page: "kinesitherapie",
  },
  {
    nom: { fr: "Pôle infirmier", nl: "Verpleegkunde", en: "Nursing" },
    couleur: "#5E5F62",
    page: "pole-infirmier",
  },
  {
    nom: {
      fr: "Psychosocial et paramédical",
      nl: "Psychosociaal en paramedisch",
      en: "Psychosocial and allied health",
    },
    couleur: "#137A39",
  },
  {
    nom: {
      fr: "Actrices en santé",
      nl: "Gezondheidswerkers",
      en: "Community health workers",
    },
    couleur: "#8F3B3C",
    page: "actrices-en-sante",
  },
  {
    nom: {
      fr: "Pôle administratif",
      nl: "Administratie",
      en: "Administration",
    },
    couleur: "#7FA88C",
    page: "pole-administratif",
  },
];

const accueillante: T = {
  fr: "Accueillante",
  nl: "Onthaalmedewerkster",
  en: "Receptionist",
};
const medecin: T = {
  fr: "Médecin généraliste",
  nl: "Huisarts",
  en: "General practitioner",
};
const kine: T = {
  fr: "Kinésithérapeute",
  nl: "Kinesitherapeut",
  en: "Physiotherapist",
};
const infirmiere: T = { fr: "Infirmière", nl: "Verpleegkundige", en: "Nurse" };

export const membresTrombi: MembreTrombi[] = [
  ...["Sabine", "Valérie", "Estelle", "Astrid", "Nancy", "Rachel"].map((n) => ({
    nom: n,
    initiales: n[0],
    role: accueillante,
    groupes: [0],
    photo: photos[n],
  })),
  {
    nom: "Baptiste",
    initiales: "B",
    role: { fr: "Accueillant", nl: "Onthaalmedewerker", en: "Receptionist" },
    groupes: [0],
  },
  {
    nom: "Dr Magali Noki",
    initiales: "MN",
    role: medecin,
    groupes: [1],
    photo: P + "equipe-magali.jpg",
  },
  {
    nom: "Dr Joseph Legros",
    initiales: "JL",
    role: medecin,
    groupes: [1],
    photo: P + "equipe-joseph.jpg",
  },
  { nom: "Dr Doris Kabore", initiales: "DK", role: medecin, groupes: [1] },
  {
    nom: "Dr Victoria Daudre-Vignier",
    initiales: "VD",
    role: medecin,
    groupes: [1],
  },
  {
    nom: "Dr Elodie Nkiemene",
    initiales: "EN",
    role: {
      fr: "Médecin assistante",
      nl: "Huisarts in opleiding",
      en: "Trainee GP",
    },
    groupes: [1],
  },
  ...["Harry", "Laure", "Ambre", "Martin", "Michaël"].map((n) => ({
    nom: n,
    initiales: n[0],
    role: kine,
    groupes: [2],
    photo: photos[n],
  })),
  ...["Marie-Hélène", "Élise", "Joséphine"].map((n) => ({
    nom: n,
    initiales: n[0],
    role: infirmiere,
    groupes: [3],
    photo: photos[n],
  })),
  {
    nom: "Emily",
    initiales: "E",
    role: {
      fr: "Assistante sociale",
      nl: "Maatschappelijk werkster",
      en: "Social worker",
    },
    groupes: [4],
    photo: P + "equipe-emily.jpg",
    page: "assistante-sociale",
  },
  {
    nom: "Bénédicte",
    initiales: "B",
    role: { fr: "Psychologue", nl: "Psychologe", en: "Psychologist" },
    groupes: [4],
    photo: P + "psychologue.jpg",
    page: "psychologue",
  },
  {
    nom: "Bernadette",
    initiales: "B",
    role: { fr: "Logopède", nl: "Logopediste", en: "Speech therapist" },
    groupes: [4],
    photo: P + "logopedie.jpg",
    page: "logopedie",
  },
  {
    nom: "Séverine",
    initiales: "S",
    role: {
      fr: "Ergothérapeute et actrice en santé",
      nl: "Ergotherapeute en gezondheidswerker",
      en: "Occupational therapist and community health worker",
    },
    groupes: [4, 5],
    photo: P + "equipe-severine.jpg",
    page: "ergotherapie",
  },
  {
    nom: "Marta",
    initiales: "M",
    role: {
      fr: "Actrice en santé",
      nl: "Gezondheidswerker",
      en: "Community health worker",
    },
    groupes: [5, 4], // actrice en santé, et aussi dans « Psychosocial et paramédical » (demande de Michaël, 7/12)
    photo: P + "equipe-marta.jpg",
  },
  {
    nom: "Bruno Sarrand",
    initiales: "BS",
    role: { fr: "Coordinateur", nl: "Coördinator", en: "Coordinator" },
    groupes: [6],
    photo: P + "equipe-bruno.jpg",
  },
  {
    nom: "Emmanuel Ghesquiere",
    initiales: "EG",
    role: {
      fr: "Employé administratif",
      nl: "Administratief medewerker",
      en: "Administrative officer",
    },
    groupes: [6],
    photo: P + "equipe-emmanuel.jpg",
  },
  {
    nom: "Ariane Mugisha",
    initiales: "AM",
    role: { fr: "Comptable", nl: "Boekhouder", en: "Accountant" },
    groupes: [6],
    photo: P + "equipe-ariane.jpg",
  },
];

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
