// Visite guidée de l'espace d'administration, version « présentation » (réunion d'équipe du 15/12/2026).
// Même fonctionnement que la visite du site (bulles, zone mise en évidence) : components/admin/VisiteAdmin.tsx.
// Elle montre et explique, sans rien modifier. Les sections sensibles (demandes de médicaments, comptes, journal)
// sont seulement désignées dans le menu, JAMAIS ouvertes : la visite reste sur une autre page.
// En français seulement, comme l'espace d'administration.
// Une version « utilisation », complète, suivra après la mise en ligne. RÈGLE : mettre ces textes à jour
// à chaque changement des fonctionnalités de l'espace d'administration.

// `page` peut être un repère remplacé au moment de la visite (components/admin/VisiteAdmin.tsx) :
// NUMERO = l'éditeur du dernier numéro publié ; ACTIVITE_ADMIN = l'éditeur d'une vraie activité publiée avec
// inscription en ligne ouverte (temps forts d'abord). À défaut, la liste correspondante.
// `ouvrir` : demande à la page d'ouvrir quelque chose pour la démonstration, SANS RIEN ENREGISTRER
// (« nl » : onglet néerlandais de la newsletter ; « apercu-site » : aperçu sur le site, en français ;
// « bandeau » : formulaire d'un nouveau bandeau, non enregistré ; « clic:nom » : un clic sur le bouton data-visite-clic="nom").
export type EtapeAdmin = { page: string; cibles: string[]; chapitre: string; textes: [string, string]; fete?: boolean; ouvrir?: string };

export const NUMERO = "@numero";
export const ACTIVITE_ADMIN = "@activite-admin";
/** Paramètre d'adresse de cette visite (distinct de « ?visite », celle du site public). */
export const PARAM_VISITE_ADMIN = "visite-admin";
const dv = (nom: string) => `[data-visite="${nom}"]`;

const menu = (lien: string) => `.admin-menu a[href="${lien}"]`;

export const etapesVisiteAdmin: EtapeAdmin[] = [
  { page: "/admin", cibles: [], chapitre: "Bienvenue", textes: [
    "L'espace d'administration",
    "C'est ici que l'équipe fait vivre le site, sans passer par un informaticien : newsletter, planning des activités, inscriptions, bandeau d'alerte et annonces. Petit tour des différentes parties. Partout, un petit « ? » ouvre une aide sur la fonction qu'il accompagne, et le menu « Guide » explique tout pas à pas.",
  ] },
  { page: "/admin", cibles: [".admin-menu"], chapitre: "Accueil", textes: [
    "Le menu",
    "Chaque personne ne voit que ce que son rôle lui permet : administrateur, contenu, accueil ou lecture seule.",
  ] },
  { page: "/admin", cibles: [".admin-barre"], chapitre: "Accueil", textes: [
    "Une entrée bien gardée",
    "Pas de mot de passe à retenir : on se connecte avec un lien reçu par e-mail, puis un code sur son téléphone. Les comptes sont créés uniquement sur invitation. L'ancien site a été piraté par son accès d'administration : la sécurité passe avant tout.",
  ] },

  // ---------- Newsletter ----------
  { page: "/admin/newsletter", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Newsletter", textes: [
    "La newsletter",
    "Les numéros, du brouillon à la publication. Ouvrons le dernier numéro paru.",
  ] },
  { page: NUMERO, cibles: [dv("nl-blocs")], chapitre: "Newsletter", textes: [
    "Un numéro se construit en blocs",
    "Titres, textes, encadrés « À noter », boutons, photos, galeries et séparations (une ligne fine ou un espace entre deux articles) : on les ajoute, on les déplace avec les flèches, on les retire. Dans les textes, une barre de boutons met en gras, en italique, en couleur, en plus grand ou en liste à puces ; coller un texte venu de Word n'en garde que les mots. Tout s'enregistre en brouillon tant qu'on ne publie pas.",
  ] },
  { page: NUMERO, cibles: [dv("nl-langues")], chapitre: "Newsletter", ouvrir: "nl", textes: [
    "Trois langues, un bouton",
    "On écrit en français. Dans l'onglet néerlandais ou anglais, le bouton DeepL propose la traduction, qu'on relit. La publication reste bloquée tant qu'une langue manque. Conseil : mettre les informations dans des blocs texte, pas seulement sur une affiche, pour qu'elles soient traduites.",
  ] },
  { page: NUMERO, cibles: [dv("nl-actions")], chapitre: "Newsletter", textes: [
    "Publier, puis envoyer",
    "Publier met le numéro sur le site. L'envoi par e-mail aux inscrits est une étape séparée, juste en dessous : d'abord un e-mail de test à soi-même, puis, une fois le numéro publié, le bouton « Envoyer aux inscrits » apparaît : on choisit la langue et la liste (d'abord « Equipe » pour vérifier), puis on confirme.",
  ] },
  { page: NUMERO, cibles: [dv("nl-apercu")], chapitre: "Newsletter", ouvrir: "apercu-site", textes: [
    "L'aperçu sur le site",
    "Le numéro tel qu'il apparaîtra sur le site, dans la langue choisie.",
  ] },
  { page: NUMERO, cibles: [dv("nl-apercu")], chapitre: "Newsletter", ouvrir: "clic:nl-apercu-email", textes: [
    "L'aperçu dans une boîte mail",
    "Le même numéro, tel que les inscrits le recevront par e-mail. Un bouton permet de passer d'un aperçu à l'autre.",
  ] },

  // ---------- Planning ----------
  { page: "/admin/planning", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Planning", textes: [
    "Le planning des activités",
    "Toutes les activités, en cours et à venir, puis celles qui sont terminées. Une activité se décrit une fois, avec sa règle de répétition : chaque semaine, chaque mois, une seule fois, avec ou sans date de fin. Les séances apparaissent alors toutes seules sur le site.",
  ] },
  { page: ACTIVITE_ADMIN, cibles: [dv("pl-repetition"), ".admin-contenu"], chapitre: "Planning", textes: [
    "Une activité, de l'intérieur",
    "Voici une vraie activité. Ses dates viennent de la règle de répétition ; on peut annuler ou déplacer une séance, ajouter une pause, et traduire tous les textes avec DeepL. Avec « Pôles concernés », l'activité s'affiche aussi en bas de la page de ces pôles.",
  ] },
  { page: ACTIVITE_ADMIN, cibles: [dv("pl-inscription")], chapitre: "Planning", textes: [
    "Le réglage de l'inscription",
    "Temps fort (mis en avant sur l'accueil), puis l'inscription : obligatoire ou seulement souhaitée ; en ligne (places, tout le cycle ou séance par séance, liste d'attente automatique) ou à l'accueil. Sans inscription en ligne, on peut proposer « Je compte venir » : le public signale sa venue sans obligation. « Organisé par » : n'importe quel membre de l'équipe, prévenu·e par e-mail.",
  ] },
  { page: ACTIVITE_ADMIN, cibles: [dv("pl-inscrits")], chapitre: "Planning", textes: [
    "La liste des inscrits",
    "Ce bouton ouvre la liste des inscrits, à imprimer si besoin. Elle s'efface d'elle-même 30 jours après. Nous ne l'ouvrons pas ici : ce sont de vraies personnes.",
  ] },
  { page: "/admin/planning/categories", cibles: [".admin-contenu"], chapitre: "Planning", textes: [
    "Les catégories",
    "« Activité physique », par exemple. Chaque catégorie a son nom dans les trois langues, une couleur et une icône. Une catégorie déjà utilisée se masque au lieu d'être supprimée.",
  ] },

  // ---------- Bandeau et annonces ----------
  { page: "/admin/bandeau", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Bandeau et annonces", textes: [
    "Le bandeau d'alerte",
    "Un message court tout en haut de chaque page du site : fermeture exceptionnelle, congés, information urgente.",
  ] },
  { page: "/admin/bandeau", cibles: [dv("bandeau-editeur")], chapitre: "Bandeau et annonces", ouvrir: "bandeau", textes: [
    "Créer un bandeau",
    "Le formulaire d'un nouveau bandeau, ouvert pour la démonstration (rien n'est enregistré tant qu'on ne clique pas sur « Enregistrer ») : le message, traduit avec DeepL, la couleur selon l'importance, les dates d'affichage, un lien facultatif et un aperçu.",
  ] },
  { page: "/admin/bandeau", cibles: [dv("bandeau-fermeture")], chapitre: "Bandeau et annonces", ouvrir: "bandeau-fermeture", textes: [
    "Annoncer une fermeture : le site suit tout seul",
    "Si le bandeau annonce une fermeture, on indique ici les jours concernés, une ou plusieurs dates (par exemple le 24 et le 31 décembre), toute la journée ou à partir d'une heure. Le site se met alors à jour automatiquement : ces jours-là, le cadre « Ouvert / Fermé » de la page d'accueil affiche la fermeture et la prochaine ouverture.",
  ] },
  { page: "/admin/popup", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Bandeau et annonces", textes: [
    "Les annonces",
    "Une petite fenêtre qui s'ouvre une seule fois par visiteur, pendant une durée choisie : lancement du site, campagne, événement. Des modèles prêts à l'emploi aident à démarrer.",
  ] },

  // ---------- Équipe ----------
  { page: "/admin/equipe", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Équipe", textes: [
    "Les fiches de l'équipe",
    "Une fiche par personne : fonction, pôle, arrivée et départ, portrait. Elles alimentent le trombinoscope et les pages des pôles. Une photo n'est publiée qu'avec l'accord écrit de la personne, demandé par e-mail depuis sa fiche ; sinon, ses initiales.",
  ] },

  // ---------- Parties réservées (jamais ouvertes pendant la visite) ----------
  { page: "/admin", cibles: [menu("/admin/medicaments")], chapitre: "Parties réservées", textes: [
    "Les demandes de médicaments",
    "Chaque demande arrive à l'accueil par e-mail. Une copie de secours est gardée ici 30 jours, puis effacée automatiquement. Secret médical : réservé à l'administrateur, et nous ne l'ouvrons pas pendant cette visite.",
  ] },
  { page: "/admin", cibles: [menu("/admin/comptes")], chapitre: "Parties réservées", textes: [
    "Les comptes",
    "Qui peut entrer, et avec quel rôle. On n'entre que sur invitation de l'administrateur.",
  ] },
  { page: "/admin", cibles: [menu("/admin/journal")], chapitre: "Parties réservées", textes: [
    "Le journal",
    "Chaque action importante y est notée : qui a fait quoi, et quand. Utile pour comprendre un changement, et pour la sécurité.",
  ] },

  { page: "/admin", cibles: [], chapitre: "Fin", textes: [
    "Fin de la visite",
    "Tout ce qui se publie ici apparaît aussitôt sur le site, en trois langues. Un guide d'utilisation détaillé suivra après la mise en ligne.",
  ] },
];

export const boutonsVisiteAdmin = {
  commencer: "Commencer la visite", nonMerci: "Plus tard", suivant: "Suivant", precedent: "Précédent",
  terminer: "Terminer", fermer: "Fermer la visite", lienPied: "Visite guidée de l'espace d'administration",
};
