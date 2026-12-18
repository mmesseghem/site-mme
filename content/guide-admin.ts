// Guide de l'espace d'administration (page /admin/guide, 18/12/2026), réservé aux personnes qui ont un compte.
// Les bulles « ? » (content/aide-admin.ts) renvoient à ces sections par leur `id`.
// RÈGLE : à mettre à jour à chaque changement des fonctionnalités de l'admin, en même temps que les bulles
// et la visite de l'admin (content/visite-admin.ts). Le dépôt est public : rien de secret ici (ni compte, ni adresse interne).
// Mise en forme : **texte** = gras. Blocs : p (paragraphe), ol (liste numérotée), ul (liste à puces).

export type BlocGuide = { p: string } | { ol: string[] } | { ul: string[] };
export type SectionGuide = { id: string; titre: string; blocs: BlocGuide[] };

export const MIS_A_JOUR = "18 décembre 2026";

export const guide: SectionGuide[] = [
  {
    id: "connexion",
    titre: "Se connecter",
    blocs: [
      { p: "Ce guide explique comment faire vivre le site de la maison médicale : newsletter, planning, inscriptions, bandeau, annonces et fiches de l'équipe. Dans l'admin, les petits **« ? »** ouvrent une aide courte et renvoient ici." },
      { ol: [
        "Ouvrir **www.maisonmedicaleesseghem.be/admin** et taper son adresse e-mail : un e-mail de connexion arrive.",
        "Cliquer sur le lien de l'e-mail (ou taper le code qu'il contient).",
        "Taper le code de sécurité de l'application du téléphone (double authentification). Le curseur est déjà dans le champ.",
      ] },
      { p: "Pour découvrir l'espace en douceur : **« Visite guidée de l'espace d'administration »** sur l'accueil de l'admin. Elle montre chaque partie sans rien modifier." },
      { p: "Un compte ne se partage pas : chaque personne a le sien, créé par l'administrateur. Tout ce qui est fait est noté dans le **Journal**." },
    ],
  },
  {
    id: "newsletter",
    titre: "Newsletter",
    blocs: [
      { p: "Une newsletter se prépare en français, se traduit avec DeepL, se **publie sur le site**, puis s'**envoie** par e-mail. Publier et envoyer sont deux étapes séparées." },
      { ol: [
        "**Écrire** : Newsletter, puis « + Nouveau numéro ». On ajoute des blocs : Texte, Photo + texte, Encadré, Photo, Séparation (ligne ou espace).",
        "**Mettre en forme** les blocs Texte, Photo + texte et Encadré : gras, italique, souligné, listes, 4 tailles, 16 couleurs (pas de couleur dans l'encadré). Une ligne vide fait un petit espace. Jusqu'à 20 000 caractères par bloc.",
        "**Traduire** : dans l'onglet NL ou EN, « Proposer une traduction depuis le français (DeepL) », puis relire. Le gras et les couleurs sont gardés.",
        "**M'envoyer un e-mail de test** : il arrive dans sa propre boîte, marqué [TEST]. Enregistrer d'abord.",
        "**Publier sur le site** : c'est bloqué tant qu'une langue ou une description de photo manque.",
        "**Envoyer aux inscrits…** : choisir la langue de l'e-mail, puis la liste. D'abord la liste « Equipe » pour vérifier, puis celle des patients. Un envoi ne peut pas être annulé.",
      ] },
      { p: "**Bon réflexe** : une affiche (image) ne se traduit pas. Les informations importantes (dates, heures, lieu) vont aussi dans un **bloc Texte**, que DeepL traduit ; l'affiche sert d'illustration." },
      { p: "**Ce que contient l'e-mail** : « Lire cette newsletter sur le site », des liens vers les autres langues sur le site et « Se désinscrire ». Pour l'instant, tous les inscrits d'une liste reçoivent l'e-mail dans une seule langue." },
    ],
  },
  {
    id: "planning",
    titre: "Planning des activités",
    blocs: [
      { p: "Une activité se décrit une seule fois, avec sa règle de répétition : le site calcule toutes les séances et les affiche dans le planning, sur l'accueil et sur la page des pôles concernés." },
      { ol: [
        "**Créer** : Planning, puis « Nouvelle activité ». Titre, catégorie, description (en blocs, comme la newsletter), lieu (à la maison médicale ou ailleurs), « Pour qui ? ».",
        "**Quand** : une seule fois, chaque semaine (jours au choix, toutes les N semaines) ou chaque mois (date fixe ou « 2e mardi »). Fin à une date, après N séances, ou sans fin.",
        "**Séances particulières** : annuler ou déplacer une séance, ajouter une pause (vacances).",
        "**Animé par** : le nom de la personne qui anime (texte libre).",
        "**Pôles concernés** (« + Pôles concernés ») : cocher le ou les pôles. L'activité apparaît alors en bas de leur page, dans « Nos activités collectives », et sa fiche affiche « Proposé par » avec un lien vers chaque pôle. Exemple : la gym senior est cochée Kinésithérapie, Ergothérapie et Actrices en santé.",
        "**Temps fort** : pour une activité exceptionnelle, mise en avant dans « À ne pas manquer » et en tête de l'accueil, 2 mois avant par défaut.",
        "**Organisé par** (avec l'inscription en ligne ou « Je compte venir ») : n'importe quel membre de l'équipe, avec son e-mail dans sa fiche. Case cochée : il ou elle est prévenu·e par e-mail des inscriptions et des changements, ou de chaque « Je compte venir » avec le total pour la séance.",
        "**Traduire** avec DeepL (titre, textes, lieu), relire NL et EN, puis **Publier**.",
      ] },
      { p: "Tout se met à jour seul : une séance passée disparaît, une activité terminée quitte la page des pôles et reste visible 12 mois dans « Déjà réalisé » (si « Montrer dans Déjà réalisé » est coché), puis s'efface 2 ans après sa dernière séance." },
      { p: "**Catégories** (Planning, puis Catégories) : un nom en FR, NL et EN, une couleur, une icône. Une catégorie utilisée se masque au lieu d'être supprimée." },
    ],
  },
  {
    id: "inscriptions",
    titre: "Inscriptions et « Je compte venir »",
    blocs: [
      { p: "Chaque activité choisit comment le public s'annonce, dans la partie « Mise en avant et inscription » de l'activité." },
      { ul: [
        "**Inscription obligatoire ou seulement souhaitée**, à l'accueil ou **en ligne**.",
        "**En ligne** : nombre de places, tout le cycle ou séance par séance, fermeture des inscriptions. La personne donne nom, prénom, téléphone et, si elle veut, son e-mail.",
        "**Liste d'attente automatique** : quand une place se libère, la première personne reçoit un e-mail et a 48 h pour confirmer ; sinon la place passe à la suivante.",
        "**« Je compte venir »** (seulement sans inscription en ligne) : la personne signale sa venue avec son prénom, sans obligation. Les signalements se voient dans l'activité (ligne « Je compte venir : … signalements »), séance par séance, avec prénom et contact. Choisir « Organisé par » et cocher la case : l'animateur·rice reçoit un e-mail à chaque signalement, avec le total pour la séance.",
        "**Liste des inscrits** : bouton dans l'activité, à imprimer si besoin.",
      ] },
      { p: "Ces données s'effacent seules **30 jours après la séance** (ou la fin du cycle, ou l'annulation). Ne pas les recopier ailleurs." },
    ],
  },
  {
    id: "bandeau",
    titre: "Bandeau d'alerte, fermetures et annonces",
    blocs: [
      { p: "**Bandeau d'alerte** (en haut de toutes les pages) : pour une information urgente ou temporaire. On choisit la couleur, les dates de début et de fin, et le texte en FR, NL et EN (DeepL)." },
      { p: "**Fermetures exceptionnelles** : dans le bandeau, « + Ce bandeau annonce une fermeture », puis une ou plusieurs dates, la journée entière ou à partir d'une heure. Le cadre « Ouvert / Fermé » de l'accueil se met à jour tout seul. Laisser le bandeau affiché jusqu'au soir du dernier jour fermé." },
      { p: "**Annonces** : une fenêtre qui s'ouvre une seule fois par visiteur (par exemple « Lancement du site »). On choisit les dates, les pages où elle s'affiche et un bouton facultatif (par exemple « Lancer la visite guidée »)." },
    ],
  },
  {
    id: "equipe",
    titre: "Fiches de l'équipe et accords photo",
    blocs: [
      { p: "Chaque membre de l'équipe a une fiche (menu Équipe) : nom affiché, pôle, fonction, photo. Le site montre la photo **seulement si l'accord est noté** ; sinon, il affiche les initiales." },
      { ol: [
        "Ajouter la photo dans la fiche.",
        "Cliquer sur **« Demander l'accord à … »** (son adresse e-mail) : la personne reçoit un lien personnel.",
        "Avec ce lien, elle choisit son nom affiché et accepte ou refuse la photo. Un encadré vert « C'est enregistré » le lui confirme.",
        "Le lien reste valable **sans limite de durée** : elle peut changer d'avis ou retirer son accord à tout moment. Le site se met à jour tout seul.",
      ] },
      { p: "La réponse (avec sa date) se voit dans la fiche et dans le Journal. Si un lien a pu être transmis à quelqu'un d'autre, « Renvoyer une demande » remplace l'ancien lien." },
      { p: "Quand quelqu'un quitte la maison médicale, noter son départ dans la fiche : la photo s'efface 30 jours après, la fiche entière un an après." },
    ],
  },
  {
    id: "reflexes",
    titre: "Bons réflexes et en cas de souci",
    blocs: [
      { ul: [
        "**Aperçu avant de publier** : chaque éditeur montre le rendu sur le site ; la newsletter s'essaie d'abord avec l'e-mail de test et la liste « Equipe ».",
        "**Données personnelles** : jamais de nom ni d'information de patient dans une newsletter, une activité ou une annonce. Les inscriptions restent dans l'admin.",
        "**Photos** : seulement avec l'accord des personnes (accord écrit des parents pour les enfants). Toujours écrire la description de la photo : elle sert aux personnes aveugles.",
        "**Demandes de médicaments** : elles arrivent par e-mail à l'accueil ; la page de l'admin sert seulement de secours. Elles s'effacent après 30 jours.",
        "**Un doute, un bouton qui ne marche pas, un message d'erreur** : faire une capture d'écran et l'envoyer à Michaël. Une erreur de saisie ne casse rien : un brouillon ne s'affiche pas sur le site.",
      ] },
    ],
  },
];
