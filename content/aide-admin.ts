// Aide contextuelle de l'espace d'administration (décision de Michaël du 18/12/2026) : les petites bulles « ? ».
// TOUS les textes des bulles sont ici, en français (l'admin est en français), pour qu'ils restent cohérents entre eux.
// RÈGLE : à mettre à jour à chaque changement des fonctionnalités de l'admin, EN MÊME TEMPS que le guide
// (« Guide de l'espace d'administration du site », document Claude) et la visite de l'admin (content/visite-admin.ts).
// Chaque bulle : 2 ou 3 phrases courtes, sans jargon ; `section` = le titre de la section du guide qui en dit plus.

export const LIEN_GUIDE = "https://claude.ai/artifact/SdukaBDxhyGLiZMkXPKkCj";

export type Aide = { titre: string; texte: string; section: string };

export const aides = {
  // Newsletter
  "nl-traduction": {
    titre: "Traduire",
    texte: "On écrit en français, puis ce bouton propose le néerlandais et l'anglais avec DeepL. Relisez chaque onglet : le gras, les couleurs et les listes sont gardés. Une affiche (image) ne se traduit pas : mettez les informations importantes dans un bloc Texte.",
    section: "Newsletter",
  },
  "nl-blocs": {
    titre: "Les blocs",
    texte: "Texte, Photo + texte et Encadré se mettent en forme (gras, italique, listes, tailles, couleurs ; pas de couleur dans l'encadré). Séparation ajoute une ligne ou un espace. Chaque photo demande une description : elle sert aux personnes aveugles.",
    section: "Newsletter",
  },
  "nl-publier": {
    titre: "Publier",
    texte: "Publier met le numéro sur le site seulement, sans rien envoyer. C'est bloqué tant qu'une langue ou une description de photo manque. L'envoi par e-mail se fait ensuite, dans la partie « Envoi par e-mail ».",
    section: "Newsletter",
  },
  "nl-envoi": {
    titre: "Envoyer par e-mail",
    texte: "D'abord « M'envoyer un e-mail de test » (enregistrez avant). Puis, une fois le numéro publié : choisir la langue de l'e-mail et la liste, la liste « Equipe » d'abord pour vérifier, puis celle des patients. Un envoi ne peut pas être annulé.",
    section: "Newsletter",
  },
  // Planning
  "pl-textes": {
    titre: "Textes de l'activité",
    texte: "Titre et description en français, puis « Proposer une traduction » (DeepL) pour le néerlandais et l'anglais, à relire. La description se compose de blocs, comme la newsletter. L'aperçu en bas montre la fiche telle que le public la verra.",
    section: "Planning des activités",
  },
  "pl-infos": {
    titre: "Infos pratiques",
    texte: "Catégorie, « Pour qui ? » (rien de coché = tout public), « Animé par » (le nom de la personne, texte libre) et le lieu, à la maison médicale ou ailleurs (à traduire aussi).",
    section: "Planning des activités",
  },
  "pl-poles": {
    titre: "Pôles concernés",
    texte: "Cochez les pôles qui proposent l'activité. Elle apparaît alors en bas de leur page, dans « Nos activités collectives », et sa fiche affiche « Proposé par » avec un lien vers chaque pôle. Elle quitte ces pages d'elle-même quand elle est terminée.",
    section: "Planning des activités",
  },
  "pl-repetition": {
    titre: "Dates et répétition",
    texte: "On décrit la règle une seule fois : une fois, chaque semaine (jours au choix) ou chaque mois, avec une fin à une date, après N séances, ou sans fin. Le site calcule toutes les séances. On peut ensuite annuler ou déplacer une séance, ou ajouter une pause (vacances).",
    section: "Planning des activités",
  },
  "pl-temps-fort": {
    titre: "Temps fort",
    texte: "Pour une activité exceptionnelle : elle est mise en avant dans « À ne pas manquer » et en tête de l'accueil, 2 mois avant par défaut (ou dès la date choisie).",
    section: "Planning des activités",
  },
  "pl-inscription": {
    titre: "Inscription",
    texte: "Obligatoire ou seulement souhaitée, à l'accueil ou en ligne. En ligne : places, tout le cycle ou séance par séance, liste d'attente automatique (la place libérée est proposée par e-mail, 48 h pour confirmer). Les inscriptions s'effacent 30 jours après la séance.",
    section: "Inscriptions et « Je compte venir »",
  },
  "pl-organise": {
    titre: "Organisé par",
    texte: "N'importe quel membre de l'équipe. Il ou elle reçoit un e-mail à chaque inscription, annulation ou changement de la liste d'attente.",
    section: "Planning des activités",
  },
  "pl-je-compte-venir": {
    titre: "« Je compte venir »",
    texte: "Seulement sans inscription en ligne : le public signale sa venue avec son prénom (contact facultatif), sans obligation. Les signalements se voient ici, séance par séance, et s'effacent 30 jours après.",
    section: "Inscriptions et « Je compte venir »",
  },
  // Bandeau et annonces
  "bandeau-fermetures": {
    titre: "Fermetures",
    texte: "Ajoutez un ou plusieurs jours de fermeture (toute la journée ou à partir d'une heure) : le cadre « Ouvert / Fermé » de l'accueil se met à jour tout seul. Laissez le bandeau affiché jusqu'au soir du dernier jour fermé.",
    section: "Bandeau d'alerte, fermetures et annonces",
  },
  annonces: {
    titre: "Annonces",
    texte: "Une fenêtre qui s'ouvre une seule fois par visiteur, entre deux dates, sur les pages choisies, avec un bouton facultatif (par exemple la visite guidée). Pour une information urgente ou une fermeture, utilisez plutôt le bandeau d'alerte.",
    section: "Bandeau d'alerte, fermetures et annonces",
  },
  // Équipe
  "equipe-accord": {
    titre: "Accord photo",
    texte: "La photo n'apparaît sur le site que si l'accord est noté. La personne reçoit un lien personnel, valable sans limite de durée : elle choisit son nom affiché, accepte ou refuse la photo, et peut changer d'avis à tout moment. « Renvoyer une demande » remplace l'ancien lien.",
    section: "Fiches de l'équipe et accords photo",
  },
} satisfies Record<string, Aide>;

export type CleAide = keyof typeof aides;
