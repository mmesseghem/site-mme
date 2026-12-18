// Redirections des adresses de l'ancien site WordPress (export du 4/11/2026) vers les pages du nouveau site.
// Elles servent quand le domaine maisonmedicaleesseghem.be pointera vers le nouveau site : les liens de Google,
// les favoris et les documents imprimés mènent alors à la bonne page au lieu d'une page d'erreur.
// Les pages de démonstration du thème (about-us, testimonials, x…) ne sont volontairement pas redirigées.

type Redirection = { source: string; destination: string; permanent: boolean };

// Ancienne adresse (sans « / » final) → page du nouveau site (sans la langue).
const pages: Record<string, string> = {
  accueil: "/",
  contacts: "/contact",
  "demande-dordonnance": "/pratique/demande-medicaments",
  faq: "/pratique/faq",
  // Anciennes listes de lignes d'écoute (2020) : remplacées par la page « Numéros utiles ».
  "voici-une-liste-de-services-a-votre-ecoute-pendant-cette-periode-de-confinenement": "/pratique/numeros-utiles",
  "numero-vert-destine-aux-urgences-sociales-en-cette-periode-de-confinement": "/pratique/numeros-utiles",
  "sinscrire-a-la-maison-medicale": "/pratique/inscription",
  news: "/pratique/newsletter",
  newsletter: "/pratique/newsletter",
  "notre-philosophie": "/philosophie",
  historique: "/philosophie#histoire",
  "offre-demploi": "/offres-emploi",
  privacy: "/confidentialite",
  "equipe-medecine-generale": "/equipe/medecine-generale",
  kinesitherapie: "/equipe/kinesitherapie",
  "pole-infirmier": "/equipe/pole-infirmier",
  psychologue: "/equipe/psychologue",
  "engagement-dune-nouvelle-psychologue": "/equipe/psychologue",
  "assistante-sociale": "/equipe/assistante-sociale",
  logopedie: "/equipe/logopedie",
  "actrice-en-sante": "/equipe/actrices-en-sante",
  "pole-administratif": "/equipe/pole-administratif",
  "la-recre-lieu-de-rencontre-enfants-parents": "/actions/petite-enfance/la-recre",
  "la-recre": "/actions/petite-enfance/la-recre",
  "reouverture-de-la-recre-le-9-juin": "/actions/petite-enfance/la-recre",
  "pas-de-recre-ce-vendredi-2-novembre": "/actions/petite-enfance/la-recre",
  "psychomotricite-relationnelle": "/actions/petite-enfance/psychomotricite",
  "actions-en-sante": "/actions/planning",
};

// Anciennes annonces d'activités → planning des activités.
const activites = [
  "planning-des-activites", "planning-des-activites-2", "planning-des-activites-a-venir-octobre",
  "activites-a-venir", "activites-a-venir-2", "atelier-theatre", "initiation-au-yoga",
  "atelier-dinitiation-au-yoga", "modules-de-yoga", "reprise-des-modules-de-yoga",
  "yoga-module-initiation-et-module-avance", "module-de-sophrologie", "atelier-memoire", "balade-sante",
  "balade-zen", "animation-ma-maison-au-naturel", "atelier-ma-maison-et-moi-au-naturel",
  "mes-cadeaux-au-naturel", "soiree-echec-et-mat", "spectacle-a-votre-sante", "stage-dete",
  "stage-de-toussaint-a-labordage", "soutien-scolaire-a-labordage", "reprise-de-nos-activites",
  "reprises-dactivites-en-exterieur", "une-petite-pause-relaxation-serait-la-bienvenue",
  "vous-revez-dun-sommeil-de-qualite-ou-dun-reveil-plein-denergie",
  "changement-de-jour-du-cours-de-gymnastique-hypopressive",
];

// Anciennes newsletters → page Newsletter.
const newsletters = ["news-dautomne-2019", "news-de-lautomne", "news-dhiver", "news-fevrier-2023"];

// Anciennes annonces dépassées (COVID, fermetures, vaccination…) → accueil.
const annoncesDepassees = [
  "5085-2", "vaccination-contre-la-grippe", "semaine-europeenne-de-la-vaccination",
  "attention-coupure-de-courant-et-de-telephone-le-13-08-2020",
  "changement-du-mode-de-fonctionnement-du-dispensaire", "changement-pour-le-testing-covid",
  "chers-patients-suite-au-conseil-national-de-securite-du-24-04-2020-voici-les-dernieres-recommandations-a-suivre-soyez-attentifs-et-restez-chez-vous",
  "comment-bien-porter-son-masque", "comment-faire-le-tri-dans-les-informations-disponible-sur-internet-et-autre",
  "consignes-de-la-maison-medicale-concernant-lepidemie-de-coronavirus", "covid-19-nouvelles-mesures-jusqua-fon-novembre",
  "covid-quest-ce-qui-change-le-18-mai", "fermeture-a-17h-les-24-et-31-decembre-2018",
  "fermeture-exceptionnelle-ce-2-novembre-2018", "fermeture-exceptionnelle-le-15-novembre",
  "le-port-du-masque-en-tissu-lavable", "le-port-du-masque", "mesures-actuelles-covid-19", "mesures-pour-bruxelles",
  "modification-des-heures-douverture-de-laccueil-de-la-maison-medicale", "nous-sommes-toujours-la-pour-vous",
  "nouvelles-mesures",
  "par-ce-que-le-confinement-peut-etre-generateur-de-tensions-dans-nos-foyers",
  "plan-ete-a-partir-du-9-juin-suite-au-codeco-du-11-mai", "rencontre-autour-du-confinement",
  "rencontre-autour-du-confinement-2", "seance-dinformation-sur-la-vaccination-covid-19-en-ligne", "testing-covid",
  "telechargements",
  "votre-vaccination-contre-la-covid-a-la-maison-medicale-par-nos-medecins",
];

const correspondances: Record<string, string> = { ...pages };
for (const s of activites) correspondances[s] = "/actions/planning";
for (const s of newsletters) correspondances[s] = "/pratique/newsletter";
for (const s of annoncesDepassees) correspondances[s] = "/";

function vers(lang: string, chemin: string): string {
  return chemin === "/" ? `/${lang}` : `/${lang}${chemin}`;
}

// L'ancien site était en français à la racine ; Weglot servait peut-être aussi /nl/… et /en/….
// Une adresse identique à une page du nouveau site (ex. « historique ») n'est pas redirigée : elle existe déjà.
export const redirectionsAncienSite: Redirection[] = Object.entries(correspondances).flatMap(([ancien, nouveau]) => [
  { source: `/${ancien}`, destination: vers("fr", nouveau), permanent: true },
  { source: `/:lang(nl|en)/${ancien}`, destination: `/:lang${nouveau === "/" ? "" : nouveau}`, permanent: true },
]);

// Pages de liste de WordPress (18/12/2026) : « auteur » (ex. /nl/author/sev, vue 8 fois au lancement),
// « catégorie » et « étiquette » regroupaient les anciens articles → page Newsletter.
// Le nouveau site n'a aucune page sous ces noms, il n'y a donc pas de conflit possible.
for (const liste of ["author", "category", "tag"]) {
  redirectionsAncienSite.push(
    { source: `/${liste}/:reste*`, destination: "/fr/pratique/newsletter", permanent: true },
    { source: `/:lang(fr|nl|en)/${liste}/:reste*`, destination: "/:lang/pratique/newsletter", permanent: true },
  );
}
