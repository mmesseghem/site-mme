// Modèles d'annonces : des points de départ pour les usages les plus courants (lancement, campagne de santé,
// événement du planning, recrutement, changement pratique, nouveau numéro de la newsletter).
// Les textes entre crochets [ … ] sont à remplacer ; le néerlandais et l'anglais se remplissent avec « Traduire »
// (DeepL) puis se relisent. La publication reste bloquée tant qu'une langue manque.
// Seul le modèle « lancement » est déjà rédigé dans les trois langues.
import type { Bloc, Textes, TypeBloc } from "@/lib/newsletter";
import type { BoutonPopup, PagePopup } from "@/lib/popup";

const fr = (t: string): Textes => ({ fr: t, nl: "", en: "" });
const bloc = (type: TypeBloc, textes: Textes, extra: Partial<Bloc> = {}): Bloc => ({ id: "", type, textes, ...extra });

export type ModeleAnnonce = {
  nom: string;
  usage: string;
  titre: Textes;
  blocs: Bloc[];
  bouton: BoutonPopup;
  lien?: string;
  festif?: boolean;
  pages: PagePopup[];
  /** Durée proposée à la création, en jours (21 par défaut). */
  jours?: number;
};

export const modelesAnnonce = {
  lancement: {
    nom: "🎉 Lancement du site",
    usage: "Fenêtre festive (confettis) qui propose la visite guidée.",
    titre: { fr: "Notre nouveau site est arrivé !", nl: "Onze nieuwe website is er!", en: "Our new website is here!" },
    blocs: [bloc("texte", {
      fr: "Plus clair, en trois langues, avec des nouveautés : le planning des activités, l'inscription en ligne, la petite enfance réunie sur une page… Envie d'une visite guidée ?",
      nl: "Overzichtelijker, in drie talen, met nieuwe functies: de activiteitenplanning, online inschrijven, het aanbod voor jonge kinderen op één pagina… Zin in een rondleiding?",
      en: "Clearer, in three languages, with new features: the activity schedule, online registration, early childhood on one page… Fancy a guided tour?",
    })],
    bouton: "visite", festif: true, pages: ["accueil"], jours: 31,
  },
  campagne: {
    nom: "💉 Campagne de santé",
    usage: "Vaccination, dépistage, prévention : expliquer, dire quand et comment.",
    titre: fr("[Titre de la campagne, ex. : la vaccination contre la grippe a commencé]"),
    blocs: [
      bloc("photo", fr(""), { photos: [], taille: 100, position: "centre" }),
      bloc("texte", fr("[En deux ou trois phrases : pour qui, pourquoi c'est important.]")),
      bloc("encadre", fr("[Quand ? Où ? Comment prendre rendez-vous ? Ex. : à l'accueil ou au 02 424 25 40.]")),
    ],
    bouton: "lien", lien: "/fr/pratique/faq", pages: ["accueil"],
  },
  evenement: {
    nom: "⭐ Événement du planning",
    usage: "Mettre en avant une activité (fête, conférence, atelier) et y mener directement.",
    titre: fr("[Nom de l'événement]"),
    blocs: [
      bloc("photo-texte", fr("[Ce qui va se passer, pour qui, l'ambiance.]"), { photos: [], taille: 40, position: "gauche" }),
      bloc("encadre", fr("[Date, heure, lieu. Gratuit ? Inscription ?]")),
    ],
    bouton: "activite", pages: ["accueil", "planning"],
  },
  recrutement: {
    nom: "🤝 Recrutement",
    usage: "La maison médicale cherche un·e collègue.",
    titre: fr("[La maison médicale recrute : un·e … ]"),
    blocs: [
      bloc("texte", fr("[Le poste en quelques phrases : temps de travail, équipe, ce que nous offrons.]")),
      bloc("encadre", fr("[Profil recherché et date limite.]")),
    ],
    bouton: "lien", lien: "mailto:info@mmesseghem.be", pages: ["accueil", "equipe"],
  },
  changement: {
    nom: "📌 Changement pratique",
    usage: "Nouveaux horaires, nouveau service, arrivée d'un·e soignant·e, travaux…",
    titre: fr("[Ce qui change]"),
    blocs: [
      bloc("texte", fr("[Ce qui change et pourquoi.]")),
      bloc("encadre", fr("[À partir de quand ? Ce que le patient doit faire.]")),
    ],
    bouton: "aucun", pages: ["toutes"],
  },
  newsletter: {
    nom: "📰 Nouvelle newsletter",
    usage: "Signaler qu'un nouveau numéro est en ligne.",
    titre: fr("[Le nouveau numéro de notre newsletter est en ligne]"),
    blocs: [bloc("texte", fr("[Au sommaire : …]"))],
    bouton: "lien", lien: "/fr/pratique/newsletter", pages: ["accueil"],
  },
} satisfies Record<string, ModeleAnnonce>;

export type CleModele = keyof typeof modelesAnnonce;
