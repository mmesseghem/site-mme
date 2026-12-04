// Page « Petite enfance et parentalité » (Nos actions en santé) : trois activités pour les 0-3 ans et leurs parents.
// Petite enfance suivie par Bernadette. Textes : document « Site internet : la récré » (décembre 2026), complétés par les anciennes pages
// La Récré et Psychomotricité relationnelle. Photos : dossier « Photo Récré » (accord écrit de tous les parents).
import type { Bloc } from "@/content/pages/types";
import type { Locale } from "@/lib/i18n";

export type PhotoPE = { src: string; largeur: number; hauteur: number; alt: Record<Locale, string> };
export type ActiviteSlug = "la-recre" | "eveil-musical" | "psychomotricite";

export type TextesActivite = {
  titre: string;
  accroche: string;
  reperes: string[]; // jours, horaires
  pratique: string[]; // prix, inscription, lieu
  details: Bloc[]; // page de l'activité
};

export type Activite = {
  slug: ActiviteSlug;
  logo?: { src: string; largeur: number; hauteur: number };
  photos: PhotoPE[];
  textes: Record<Locale, TextesActivite>;
};

const D = "/images/petite-enfance/";
const portrait = { largeur: 768, hauteur: 1024 };
const paysage = { largeur: 1024, hauteur: 683 };

export const FACEBOOK_RECRE = "https://www.facebook.com/lieularecre";
export const FLYER_PDF = "/documents/flyer-petite-enfance-mme.pdf";

export const textesPE: Record<
  Locale,
  {
    menu: string;
    titre: string;
    soustitre: string;
    intro: string;
    enSavoirPlus: string;
    retour: string;
    photos: string;
    precedente: string;
    suivante: string;
    pause: string;
    lecture: string;
    photoN: string; // « {n} » et « {t} » sont remplacés par le numéro et le total
    agrandir: string;
    fermer: string;
    flyerTitre: string;
    flyerTexte: string;
    flyerTelecharger: string;
    flyerRecto: string;
    flyerVerso: string;
    soutienTitre: string;
    soutienTexte: string;
    facebook: string;
    telephone: string;
  }
> = {
  fr: {
    menu: "Petite enfance",
    titre: "Petite enfance et parentalité",
    soustitre: "Trois temps pour les tout-petits de 0 à 3 ans et leurs parents",
    intro: "La maison médicale propose trois temps dédiés aux tout-petits de 0 à 3 ans et à leurs parents : un lieu de rencontre, un éveil musical et un atelier de psychomotricité.",
    enSavoirPlus: "En savoir plus",
    retour: "Toutes les activités petite enfance",
    photos: "Photos",
    precedente: "Photo précédente",
    suivante: "Photo suivante",
    pause: "Mettre le diaporama en pause",
    lecture: "Relancer le diaporama",
    photoN: "Photo {n} sur {t}",
    agrandir: "Agrandir la photo",
    fermer: "Fermer",
    flyerTitre: "Le flyer",
    flyerTexte: "Le flyer de la Récré et des ateliers, à consulter ou à imprimer.",
    flyerTelecharger: "Télécharger le flyer (PDF)",
    flyerRecto: "Flyer de la Récré : renseignements, accès et partenaires",
    flyerVerso: "Flyer des ateliers : éveil musical, psychomotricité et lieu de rencontre",
    soutienTitre: "Avec le soutien de",
    soutienTexte: "Un projet de la Maison Médicale Esseghem, avec le soutien de l'ONE, de Viva for Life, de CAP48 et de la COCOF.",
    facebook: "Suivre la Récré sur Facebook",
    telephone: "Renseignements : 0470 06 34 08",
  },
  nl: {
    menu: "Jonge kinderen",
    titre: "Jonge kinderen en ouderschap",
    soustitre: "Drie momenten voor kinderen van 0 tot 3 jaar en hun ouders",
    intro: "Het wijkgezondheidscentrum biedt drie momenten aan voor de allerkleinsten van 0 tot 3 jaar en hun ouders: een ontmoetingsplek, muzikale ontdekking en een workshop psychomotoriek.",
    enSavoirPlus: "Meer weten",
    retour: "Alle activiteiten voor jonge kinderen",
    photos: "Foto's",
    precedente: "Vorige foto",
    suivante: "Volgende foto",
    pause: "Diavoorstelling pauzeren",
    lecture: "Diavoorstelling hervatten",
    photoN: "Foto {n} van {t}",
    agrandir: "Foto vergroten",
    fermer: "Sluiten",
    flyerTitre: "De flyer",
    flyerTexte: "De flyer van La Récré en de workshops, om te bekijken of af te drukken (in het Frans).",
    flyerTelecharger: "Flyer downloaden (pdf)",
    flyerRecto: "Flyer van La Récré: inlichtingen, bereikbaarheid en partners",
    flyerVerso: "Flyer van de workshops: muzikale ontdekking, psychomotoriek en ontmoetingsplek",
    soutienTitre: "Met de steun van",
    soutienTexte: "Een project van het wijkgezondheidscentrum Esseghem, met de steun van ONE, Viva for Life, CAP48 en de COCOF.",
    facebook: "Volg La Récré op Facebook",
    telephone: "Inlichtingen: 0470 06 34 08",
  },
  en: {
    menu: "Early childhood",
    titre: "Early childhood and parenting",
    soustitre: "Three activities for little ones aged 0 to 3 and their parents",
    intro: "The health centre offers three activities for little ones aged 0 to 3 and their parents: a meeting place, music discovery sessions and a psychomotor workshop.",
    enSavoirPlus: "Find out more",
    retour: "All early childhood activities",
    photos: "Photos",
    precedente: "Previous photo",
    suivante: "Next photo",
    pause: "Pause the slideshow",
    lecture: "Resume the slideshow",
    photoN: "Photo {n} of {t}",
    agrandir: "Enlarge photo",
    fermer: "Close",
    flyerTitre: "The flyer",
    flyerTexte: "The flyer for La Récré and the workshops, to view or print (in French).",
    flyerTelecharger: "Download the flyer (PDF)",
    flyerRecto: "La Récré flyer: information, access and partners",
    flyerVerso: "Workshops flyer: music discovery, psychomotor workshop and meeting place",
    soutienTitre: "With the support of",
    soutienTexte: "A project of the Maison Médicale Esseghem, with the support of ONE, Viva for Life, CAP48 and COCOF.",
    facebook: "Follow La Récré on Facebook",
    telephone: "Information: 0470 06 34 08",
  },
};

export const logosPartenaires = [
  { src: D + "logo-one.png", largeur: 400, hauteur: 225, nom: "ONE, Office de la Naissance et de l'Enfance" },
  { src: D + "logo-viva-for-life.png", largeur: 136, hauteur: 72, nom: "Viva for Life" },
  { src: D + "logo-francophones-bruxelles.png", largeur: 128, hauteur: 64, nom: "Francophones Bruxelles (COCOF)" },
];

export const activites: Activite[] = [
  {
    slug: "la-recre",
    logo: { src: D + "logo-la-recre.png", largeur: 347, hauteur: 247 },
    photos: [
      { src: D + "recre-arbre.jpg", ...portrait, alt: { fr: "La fresque de l'arbre « La Récré » peinte sur un mur de la salle", nl: "De muurschildering van de boom « La Récré » in de zaal", en: "The \"La Récré\" tree mural painted on a wall of the room" } },
      { src: D + "recre-salle.jpg", largeur: 734, hauteur: 1024, alt: { fr: "La salle de la Récré, avec ses étagères de jeux et une girafe en peluche", nl: "De zaal van La Récré, met speelgoedrekken en een knuffelgiraf", en: "The La Récré room, with toy shelves and a cuddly giraffe" } },
      { src: D + "recre-cabane.jpg", ...portrait, alt: { fr: "Un enfant joue dans une cabane en tissu", nl: "Een kind speelt in een stoffen speelhuisje", en: "A child plays in a fabric play tent" } },
      { src: D + "recre-balles.jpg", ...portrait, alt: { fr: "Un bébé assis lance une balle près de la piscine à balles", nl: "Een zittende baby gooit een bal bij het ballenbad", en: "A seated baby throws a ball near the ball pit" } },
      { src: D + "recre-livres.jpg", ...portrait, alt: { fr: "Des enfants et des adultes regardent des livres sur un tapis", nl: "Kinderen en volwassenen bekijken boeken op een speelmat", en: "Children and adults look at books on a play mat" } },
      { src: D + "recre-tour.jpg", ...portrait, alt: { fr: "Un enfant construit une grande tour de briques en carton", nl: "Een kind bouwt een hoge toren van kartonnen blokken", en: "A child builds a tall tower of cardboard bricks" } },
      { src: D + "recre-jumelles.jpg", ...portrait, alt: { fr: "Une accueillante et un enfant jouent avec des jumelles en plastique", nl: "Een begeleidster en een kind spelen met plastic verrekijkers", en: "A staff member and a child play with plastic binoculars" } },
      { src: D + "recre-cubes.jpg", ...portrait, alt: { fr: "Un enfant empile des cubes numérotés", nl: "Een kind stapelt genummerde blokken", en: "A child stacks numbered blocks" } },
      { src: D + "recre-porteur.jpg", ...portrait, alt: { fr: "Un enfant sur un porteur, une maman assise en arrière-plan", nl: "Een kind op een loopfiets, met een mama op de achtergrond", en: "A child on a ride-on toy, with a mother in the background" } },
      { src: D + "recre-fauteuil.jpg", ...portrait, alt: { fr: "Deux enfants jouent ensemble dans un fauteuil en mousse", nl: "Twee kinderen spelen samen in een schuimzetel", en: "Two children play together in a foam chair" } },
      { src: D + "recre-jouet.jpg", largeur: 1024, hauteur: 768, alt: { fr: "Un papa joue avec son bébé près d'un jouet d'éveil", nl: "Een papa speelt met zijn baby bij een activiteitenspeeltje", en: "A father plays with his baby by an activity toy" } },
      { src: D + "recre-poupees.jpg", largeur: 833, hauteur: 942, alt: { fr: "Des enfants s'occupent de poupées dans un couffin", nl: "Kinderen zorgen voor poppen in een reiswieg", en: "Children look after dolls in a baby basket" } },
      { src: D + "recre-entree.jpg", ...portrait, alt: { fr: "L'entrée de la Récré, au 26 rue Esseghem, avec son drapeau", nl: "De ingang van La Récré, Rue Esseghem 26, met de vlag", en: "The entrance of La Récré, 26 rue Esseghem, with its flag" } },
    ],
    textes: {
      fr: {
        titre: "La Récré, lieu de rencontre",
        accroche: "Pour les petits, un espace de jeu, de découverte et de première socialisation, sous la responsabilité de l'adulte. Pour les adultes, un lieu d'écoute et d'échange entre pairs.",
        reperes: ["Mardi, jeudi et vendredi, 9 h 30 – 12 h", "Le 1er samedi du mois, 9 h 30 – 12 h"],
        pratique: ["Gratuit, sans inscription", "26 rue Esseghem"],
        details: [
          { t: "p", texte: "La Récré, c'est une récréation pour les enfants de 0 à 3 ans et leurs parents, dans un cadre convivial. Pour les petits : un espace de jeu, de découverte et de première socialisation, tout en restant sous la responsabilité de l'adulte. Pour les adultes : un lieu d'écoute et d'échange entre pairs." },
          { t: "p", texte: "La Récré propose un lieu :" },
          {
            t: "liste",
            items: [
              "de jeu, où les petits peuvent faire de nouvelles expériences et découvrir de nouveaux copains ;",
              "d'échange, où les grands peuvent papoter et souffler un peu hors de la maison ;",
              "de parole, qui prépare les enfants et leurs parents à l'entrée en crèche ou à l'école ;",
              "où les futurs parents sont aussi les bienvenus.",
            ],
          },
          { t: "h2", texte: "Infos pratiques" },
          {
            t: "liste",
            items: [
              "Ouvert de 9 h 30 à 12 h les mardis, jeudis et vendredis, et le premier samedi du mois.",
              "Gratuit et sans inscription préalable.",
              "Au 26 rue Esseghem, à droite de la maison médicale.",
              "Renseignements : 0470 06 34 08.",
            ],
          },
        ],
      },
      nl: {
        titre: "La Récré, ontmoetingsplek",
        accroche: "Voor de kleintjes: een ruimte om te spelen, te ontdekken en voor het eerst met anderen om te gaan, onder toezicht van de volwassene. Voor de volwassenen: een plek om te luisteren en ervaringen uit te wisselen.",
        reperes: ["Dinsdag, donderdag en vrijdag, 9.30 – 12 uur", "De 1e zaterdag van de maand, 9.30 – 12 uur"],
        pratique: ["Gratis, zonder inschrijving", "Rue Esseghem 26"],
        details: [
          { t: "p", texte: "La Récré is een speelpauze voor kinderen van 0 tot 3 jaar en hun ouders, in een gezellige omgeving. Voor de kleintjes: een ruimte om te spelen, te ontdekken en voor het eerst met anderen om te gaan, onder toezicht van de volwassene. Voor de volwassenen: een plek om te luisteren en ervaringen uit te wisselen." },
          { t: "p", texte: "La Récré is een plek:" },
          {
            t: "liste",
            items: [
              "om te spelen, waar de kleintjes nieuwe dingen ontdekken en nieuwe vriendjes maken;",
              "om elkaar te ontmoeten, waar de volwassenen kunnen praten en even op adem komen buitenshuis;",
              "om te praten, die kinderen en ouders voorbereidt op de crèche of de school;",
              "waar ook toekomstige ouders welkom zijn.",
            ],
          },
          { t: "h2", texte: "Praktische info" },
          {
            t: "liste",
            items: [
              "Open van 9.30 tot 12 uur op dinsdag, donderdag en vrijdag, en op de eerste zaterdag van de maand.",
              "Gratis en zonder voorafgaande inschrijving.",
              "Rue Esseghem 26, rechts van het wijkgezondheidscentrum.",
              "Inlichtingen: 0470 06 34 08.",
            ],
          },
        ],
      },
      en: {
        titre: "La Récré, a meeting place",
        accroche: "For little ones, a space to play, discover and meet other children, while staying in the care of their adult. For grown-ups, a place to be listened to and to share with other parents.",
        reperes: ["Tuesday, Thursday and Friday, 9.30 am – 12 pm", "First Saturday of the month, 9.30 am – 12 pm"],
        pratique: ["Free, no registration", "26 rue Esseghem"],
        details: [
          { t: "p", texte: "La Récré is a playtime for children aged 0 to 3 and their parents, in a friendly setting. For little ones: a space to play, discover and meet other children, while staying in the care of their adult. For grown-ups: a place to be listened to and to share with other parents." },
          { t: "p", texte: "La Récré is a place:" },
          {
            t: "liste",
            items: [
              "for play, where little ones can try new things and make new friends;",
              "for meeting others, where grown-ups can chat and take a break away from home;",
              "for talking, which helps children and parents get ready for nursery or school;",
              "where parents-to-be are welcome too.",
            ],
          },
          { t: "h2", texte: "Practical information" },
          {
            t: "liste",
            items: [
              "Open from 9.30 am to 12 pm on Tuesdays, Thursdays and Fridays, and on the first Saturday of the month.",
              "Free, no registration needed.",
              "26 rue Esseghem, to the right of the health centre.",
              "Information: 0470 06 34 08.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "eveil-musical",
    photos: [
      { src: D + "eveil-maracas.jpg", ...paysage, alt: { fr: "Un enfant assis sur un tapis bleu agite une maraca", nl: "Een kind op een blauwe mat schudt met een maraca", en: "A child sitting on a blue mat shakes a maraca" } },
      { src: D + "eveil-clochette.jpg", ...paysage, alt: { fr: "Une clochette et des instruments posés sur le tapis pendant l'éveil musical", nl: "Een belletje en instrumenten op de mat tijdens de muzikale ontdekking", en: "A bell and instruments on the mat during a music session" } },
    ],
    textes: {
      fr: {
        titre: "L'éveil musical et sensoriel",
        accroche: "Une expérience interactive où les participants explorent la musique et les sons de manière ludique, pour favoriser le développement sensoriel et l'expression créative.",
        reperes: ["Lundi, 10 h 30 – 11 h 15", "Hors congés scolaires"],
        pratique: ["2 € par famille ou 10 € les 5 séances", "Sans inscription", "24 rue Esseghem"],
        details: [
          { t: "p", texte: "Une expérience interactive où les participants explorent la musique et les sons de manière ludique, favorisant ainsi le développement sensoriel et l'expression créative." },
          { t: "h2", texte: "Infos pratiques" },
          {
            t: "liste",
            items: [
              "Tous les lundis de 10 h 30 à 11 h 15, sauf pendant les congés scolaires.",
              "2 euros par famille, ou un abonnement de 5 séances pour 10 euros.",
              "Sans inscription préalable.",
              "Au 24 rue Esseghem (maison médicale).",
            ],
          },
        ],
      },
      nl: {
        titre: "Muzikale en zintuiglijke ontdekking",
        accroche: "Een interactieve ervaring waarin de deelnemers op een speelse manier muziek en klanken ontdekken, wat de zintuiglijke ontwikkeling en de creatieve expressie bevordert.",
        reperes: ["Maandag, 10.30 – 11.15 uur", "Niet tijdens de schoolvakanties"],
        pratique: ["2 euro per gezin of 10 euro voor 5 sessies", "Zonder inschrijving", "Rue Esseghem 24"],
        details: [
          { t: "p", texte: "Een interactieve ervaring waarin de deelnemers op een speelse manier muziek en klanken ontdekken, wat de zintuiglijke ontwikkeling en de creatieve expressie bevordert." },
          { t: "h2", texte: "Praktische info" },
          {
            t: "liste",
            items: [
              "Elke maandag van 10.30 tot 11.15 uur, behalve tijdens de schoolvakanties.",
              "2 euro per gezin, of een abonnement van 5 sessies voor 10 euro.",
              "Zonder voorafgaande inschrijving.",
              "Rue Esseghem 24 (wijkgezondheidscentrum).",
            ],
          },
        ],
      },
      en: {
        titre: "Music and sensory discovery",
        accroche: "An interactive experience where participants explore music and sounds through play, supporting sensory development and creative expression.",
        reperes: ["Monday, 10.30 – 11.15 am", "Not during school holidays"],
        pratique: ["2 euros per family or 10 euros for 5 sessions", "No registration", "24 rue Esseghem"],
        details: [
          { t: "p", texte: "An interactive experience where participants explore music and sounds through play, supporting sensory development and creative expression." },
          { t: "h2", texte: "Practical information" },
          {
            t: "liste",
            items: [
              "Every Monday from 10.30 to 11.15 am, except during school holidays.",
              "2 euros per family, or 10 euros for a pass of 5 sessions.",
              "No registration needed.",
              "24 rue Esseghem (health centre).",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "psychomotricite",
    photos: [
      { src: D + "psychomot-tunnel.jpg", ...paysage, alt: { fr: "Un bébé traverse un tunnel jaune dans la salle de psychomotricité", nl: "Een baby kruipt door een gele tunnel in de psychomotoriekzaal", en: "A baby crawls through a yellow tunnel in the psychomotor room" } },
      { src: D + "psychomot-tapis.jpg", ...paysage, alt: { fr: "Deux enfants et une animatrice sur les modules en mousse", nl: "Twee kinderen en een begeleidster op de schuimblokken", en: "Two children and a facilitator on the foam blocks" } },
      { src: D + "psychomot-espalier.jpg", ...paysage, alt: { fr: "Un enfant debout sur un bloc lance une balle près des espaliers", nl: "Een kind staat op een blok en gooit een bal bij de wandrekken", en: "A child standing on a block throws a ball by the wall bars" } },
      { src: "/images/photos/salle-psychomotricite.jpg", ...paysage, alt: { fr: "La salle de psychomotricité, avec ses tapis et espaliers", nl: "De psychomotoriekzaal, met matten en wandrekken", en: "The psychomotor room, with its mats and wall bars" } },
    ],
    textes: {
      fr: {
        titre: "L'atelier de psychomotricité",
        accroche: "Pour les enfants de 1 à 3 ans accompagnés d'un parent proche : un espace pour se découvrir, grandir et se construire tout en s'amusant.",
        reperes: ["Mercredi, 10 h 30 – 11 h 30", "Hors congés scolaires"],
        pratique: ["1re séance gratuite", "10 € les 5 séances (15 € hors Jette)", "Sans inscription", "24 rue Esseghem"],
        details: [
          { t: "p", texte: "La maison médicale propose un atelier de psychomotricité relationnelle pour les enfants de 1 à 3 ans, accompagnés d'un parent proche. Les enfants y découvrent le jeu comme lieu de relation, de découverte et de stimulation, à travers le mouvement et les expériences sensorielles." },
          { t: "p", texte: "L'espace de psychomotricité est un terrain de jeu où l'enfant peut découvrir, explorer et jouer en toute sécurité. Accompagné par la psychomotricienne, et nourri des rencontres avec les autres enfants, l'espace et les objets, il apprend dans le plaisir du jeu à construire, anticiper, oser, partager l'espace avec les autres et prendre soin de lui, des autres et de son environnement." },
          { t: "p", texte: "Dans ce cadre ludique et rassurant, il s'affirme et prend sa place, tout en apprenant à composer avec les autres enfants." },
          { t: "h2", texte: "Infos pratiques" },
          {
            t: "liste",
            items: [
              "Tous les mercredis de 10 h 30 à 11 h 30, sauf pendant les congés scolaires.",
              "Dans la salle de gymnastique, au premier étage du 24 rue Esseghem.",
              "La première séance d'essai est gratuite.",
              "Ensuite : abonnement de 5 séances pour 10 euros (15 euros si vous n'habitez pas la commune de Jette).",
              "Sans inscription préalable.",
            ],
          },
        ],
      },
      nl: {
        titre: "De workshop psychomotoriek",
        accroche: "Voor kinderen van 1 tot 3 jaar, samen met een naaste ouder: een ruimte om zichzelf te ontdekken, te groeien en zich te ontwikkelen terwijl ze plezier maken.",
        reperes: ["Woensdag, 10.30 – 11.30 uur", "Niet tijdens de schoolvakanties"],
        pratique: ["1e sessie gratis", "10 euro voor 5 sessies (15 euro buiten Jette)", "Zonder inschrijving", "Rue Esseghem 24"],
        details: [
          { t: "p", texte: "Het wijkgezondheidscentrum biedt een workshop relationele psychomotoriek aan voor kinderen van 1 tot 3 jaar, samen met een naaste ouder. De kinderen ontdekken er spel als een plek van contact, ontdekking en stimulatie, door beweging en zintuiglijke ervaringen." },
          { t: "p", texte: "De psychomotoriekruimte is een speelplaats waar het kind veilig kan ontdekken, verkennen en spelen. Begeleid door de psychomotricienne, en gevoed door de ontmoetingen met andere kinderen, de ruimte en de voorwerpen, leert het al spelend bouwen, vooruitzien, durven, de ruimte delen met anderen en zorg dragen voor zichzelf, de anderen en zijn omgeving." },
          { t: "p", texte: "In dit speelse en geruststellende kader komt het voor zichzelf op en neemt het zijn plaats in, terwijl het leert rekening te houden met de andere kinderen." },
          { t: "h2", texte: "Praktische info" },
          {
            t: "liste",
            items: [
              "Elke woensdag van 10.30 tot 11.30 uur, behalve tijdens de schoolvakanties.",
              "In de turnzaal, op de eerste verdieping van Rue Esseghem 24.",
              "De eerste proefsessie is gratis.",
              "Daarna: abonnement van 5 sessies voor 10 euro (15 euro als u niet in Jette woont).",
              "Zonder voorafgaande inschrijving.",
            ],
          },
        ],
      },
      en: {
        titre: "The psychomotor workshop",
        accroche: "For children aged 1 to 3 with a close parent: a space to discover themselves, grow and develop while having fun.",
        reperes: ["Wednesday, 10.30 – 11.30 am", "Not during school holidays"],
        pratique: ["1st session free", "10 euros for 5 sessions (15 euros outside Jette)", "No registration", "24 rue Esseghem"],
        details: [
          { t: "p", texte: "The health centre offers a relational psychomotor workshop for children aged 1 to 3, with a close parent. Children discover play as a way to connect, explore and be stimulated, through movement and sensory experiences." },
          { t: "p", texte: "The psychomotor space is a playground where children can discover, explore and play safely. Guided by the psychomotor therapist, and learning from other children, the space and the objects, they learn through play to build, anticipate, be brave, share the space with others and take care of themselves, others and their surroundings." },
          { t: "p", texte: "In this playful and reassuring setting, children gain confidence and find their place, while learning to get along with others." },
          { t: "h2", texte: "Practical information" },
          {
            t: "liste",
            items: [
              "Every Wednesday from 10.30 to 11.30 am, except during school holidays.",
              "In the gym room, on the first floor of 24 rue Esseghem.",
              "The first trial session is free.",
              "After that: a pass of 5 sessions for 10 euros (15 euros if you do not live in Jette).",
              "No registration needed.",
            ],
          },
        ],
      },
    },
  },
];

export function trouverActivite(slug: string): Activite | undefined {
  return activites.find((a) => a.slug === slug);
}
