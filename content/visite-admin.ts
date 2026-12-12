// Visite guidée de l'espace d'administration, version « présentation » (réunion d'équipe du 15/12/2026).
// Même fonctionnement que la visite du site (bulles, zone mise en évidence) : components/admin/VisiteAdmin.tsx.
// Elle montre et explique, sans rien modifier. Les sections sensibles (demandes de médicaments, comptes, journal)
// sont seulement désignées dans le menu, JAMAIS ouvertes : la visite reste sur une autre page.
// En français seulement, comme l'espace d'administration.
// Une version « utilisation », complète, suivra après la mise en ligne. RÈGLE : mettre ces textes à jour
// à chaque changement des fonctionnalités de l'espace d'administration.

export type EtapeAdmin = { page: string; cibles: string[]; chapitre: string; textes: [string, string]; fete?: boolean };

const menu = (lien: string) => `.admin-menu a[href="${lien}"]`;

export const etapesVisiteAdmin: EtapeAdmin[] = [
  { page: "/admin", cibles: [], chapitre: "Bienvenue", textes: [
    "L'espace d'administration",
    "C'est ici que l'équipe fait vivre le site, sans passer par un informaticien : newsletter, planning des activités, inscriptions, bandeau d'alerte et annonces. Petit tour des différentes parties.",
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
    "Les numéros, du brouillon à la publication. On compose un numéro avec des blocs : titres, textes, encadrés « À noter », boutons, photos et galeries.",
  ] },
  { page: "/admin/newsletter", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Newsletter", textes: [
    "Trois langues, un bouton",
    "On écrit en français ; le bouton DeepL propose le néerlandais et l'anglais, qu'on relit. La publication reste bloquée tant qu'une langue manque. Conseil : mettre les informations dans des blocs texte, pas seulement sur une affiche, pour qu'elles soient traduites.",
  ] },
  { page: "/admin/newsletter", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Newsletter", textes: [
    "Publier, puis envoyer",
    "Publier met le numéro sur le site. L'envoi par e-mail aux inscrits est une étape séparée, avec d'abord un e-mail de test à soi-même. Les inscriptions à la newsletter se font sur le site, avec double confirmation.",
  ] },

  // ---------- Planning ----------
  { page: "/admin/planning", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Planning", textes: [
    "Le planning des activités",
    "Toutes les activités, en cours et à venir, puis celles qui sont terminées. Une activité se décrit une fois, avec sa règle de répétition : chaque semaine, chaque mois, une seule fois, avec ou sans date de fin. Les séances apparaissent alors toutes seules sur le site.",
  ] },
  { page: "/admin/planning", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Planning", textes: [
    "Les petits imprévus",
    "On peut annuler ou déplacer une séance, ajouter une pause (vacances), traduire avec DeepL, et marquer un « temps fort » : il est alors mis en avant sur l'accueil du site.",
  ] },
  { page: "/admin/planning", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Planning", textes: [
    "Les inscriptions en ligne",
    "Pour chaque activité : simple information, ou inscription en ligne avec un nombre de places. Liste d'attente automatique, e-mail de confirmation avec un lien d'annulation, organisateur prévenu par e-mail. La liste des inscrits se consulte ici, et s'efface d'elle-même 30 jours après.",
  ] },
  { page: "/admin/planning/categories", cibles: [".admin-contenu"], chapitre: "Planning", textes: [
    "Les catégories",
    "« Activité physique », par exemple. Chaque catégorie a son nom dans les trois langues, une couleur et une icône. Une catégorie déjà utilisée se masque au lieu d'être supprimée.",
  ] },

  // ---------- Bandeau et annonces ----------
  { page: "/admin/bandeau", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Bandeau et annonces", textes: [
    "Le bandeau d'alerte",
    "Un message court tout en haut de chaque page du site : fermeture exceptionnelle, congés, information urgente. Écrit en français, traduit avec DeepL.",
  ] },
  { page: "/admin/popup", cibles: [".admin-liste", ".admin-contenu"], chapitre: "Bandeau et annonces", textes: [
    "Les annonces",
    "Une petite fenêtre qui s'ouvre une seule fois par visiteur, pendant une durée choisie : lancement du site, campagne, événement. Des modèles prêts à l'emploi aident à démarrer.",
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
