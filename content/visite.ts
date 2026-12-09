// Visite guidée de la page d'accueil (components/VisiteGuidee.tsx), en FR/NL/EN.
// Chaque étape vise une zone de la page marquée `data-visite="…"` ; si plusieurs cibles sont données,
// la première visible est utilisée (ex. le menu sur ordinateur, le bouton ☰ sur téléphone).
// Sans cible (ou cible invisible) : la bulle s'affiche au centre de l'écran.
import type { Locale } from "@/lib/i18n";

export type EtapeVisite = { cibles: string[]; titre: string; texte: string };
export type TextesVisite = {
  etapes: EtapeVisite[];
  commencer: string;
  nonMerci: string;
  suivant: string;
  precedent: string;
  terminer: string;
  fermer: string;
  compteur: (n: number, total: number) => string;
  lienPied: string;
};

const fr: TextesVisite = {
  etapes: [
    { cibles: [], titre: "Bienvenue sur notre nouveau site", texte: "Une petite visite d'une minute pour découvrir où trouver l'essentiel ? Vous pouvez l'arrêter à tout moment." },
    { cibles: ["menu", "menu-tel"], titre: "Le menu", texte: "L'équipe et ses pôles, les infos pratiques (médicaments, inscription, FAQ, newsletter), nos actions en santé (planning des activités, petite enfance) et nos contacts." },
    { cibles: ["langues"], titre: "Trois langues", texte: "Le site existe en français, en néerlandais et en anglais. Changez de langue ici, à tout moment." },
    { cibles: ["contact"], titre: "Rendez-vous et médicaments", texte: "Les deux demandes les plus fréquentes : nous appeler pour un rendez-vous, ou demander un médicament en ligne. Vous voyez aussi si la maison médicale est ouverte en ce moment." },
    { cibles: ["urgence"], titre: "En dehors des heures d'ouverture", texte: "Les numéros du médecin de garde et des urgences, toujours visibles sur l'accueil." },
    { cibles: ["souhaite"], titre: "Raccourcis", texte: "Les demandes les plus courantes, en un clic." },
    { cibles: ["soins"], titre: "Nos soins", texte: "Chaque pôle a sa page : qui vous accueille, comment prendre rendez-vous, comment cela fonctionne." },
    { cibles: ["activites"], titre: "Activités santé et petite enfance", texte: "Les prochaines activités de la maison médicale : le planning complet est sur sa page, et certaines activités se réservent en ligne. À côté, la petite enfance : La Récré, l'éveil musical et l'atelier de psychomotricité, pour les 0-3 ans et leurs parents." },
    { cibles: ["pied"], titre: "En bas de chaque page", texte: "Nos coordonnées et les liens utiles : FAQ, contact, notre philosophie, politique de confidentialité." },
    { cibles: [], titre: "Bonne visite !", texte: "Vous pouvez relancer cette visite à tout moment depuis le bas de la page d'accueil (« Visite guidée du site »)." },
  ],
  commencer: "C'est parti",
  nonMerci: "Non merci",
  suivant: "Suivant",
  precedent: "Précédent",
  terminer: "Terminer",
  fermer: "Fermer la visite",
  compteur: (n, total) => `${n} / ${total}`,
  lienPied: "Visite guidée du site",
};

const nl: TextesVisite = {
  etapes: [
    { cibles: [], titre: "Welkom op onze nieuwe website", texte: "Zin in een korte rondleiding van een minuut om te ontdekken waar u het belangrijkste vindt? U kunt ze op elk moment stoppen." },
    { cibles: ["menu", "menu-tel"], titre: "Het menu", texte: "Het team en zijn disciplines, praktische info (geneesmiddelen, inschrijving, FAQ, nieuwsbrief), onze gezondheidsacties (activiteitenplanning, jonge kinderen) en onze contactgegevens." },
    { cibles: ["langues"], titre: "Drie talen", texte: "De website bestaat in het Frans, het Nederlands en het Engels. Hier verandert u op elk moment van taal." },
    { cibles: ["contact"], titre: "Afspraken en geneesmiddelen", texte: "De twee meest voorkomende vragen: ons bellen voor een afspraak, of online een geneesmiddel aanvragen. U ziet ook of het wijkgezondheidscentrum nu open is." },
    { cibles: ["urgence"], titre: "Buiten de openingsuren", texte: "De nummers van de huisarts van wacht en van de spoeddiensten, altijd zichtbaar op de startpagina." },
    { cibles: ["souhaite"], titre: "Snelkoppelingen", texte: "De meest voorkomende vragen, met één klik." },
    { cibles: ["soins"], titre: "Ons zorgaanbod", texte: "Elke discipline heeft een eigen pagina: wie u ontvangt, hoe u een afspraak maakt, hoe het werkt." },
    { cibles: ["activites"], titre: "Gezondheidsactiviteiten en jonge kinderen", texte: "De volgende activiteiten van het wijkgezondheidscentrum: de volledige planning staat op een eigen pagina, en voor sommige activiteiten kunt u online reserveren. Daarnaast het aanbod voor jonge kinderen: La Récré, muzikale ontdekking en psychomotoriek, voor 0- tot 3-jarigen en hun ouders." },
    { cibles: ["pied"], titre: "Onderaan elke pagina", texte: "Onze contactgegevens en nuttige links: FAQ, contact, onze visie, privacybeleid." },
    { cibles: [], titre: "Veel plezier!", texte: "U kunt deze rondleiding op elk moment opnieuw starten onderaan de startpagina (\"Rondleiding door de website\")." },
  ],
  commencer: "Starten",
  nonMerci: "Nee, bedankt",
  suivant: "Volgende",
  precedent: "Vorige",
  terminer: "Afsluiten",
  fermer: "Rondleiding sluiten",
  compteur: (n, total) => `${n} / ${total}`,
  lienPied: "Rondleiding door de website",
};

const en: TextesVisite = {
  etapes: [
    { cibles: [], titre: "Welcome to our new website", texte: "Would you like a one-minute tour to see where to find the essentials? You can stop it at any time." },
    { cibles: ["menu", "menu-tel"], titre: "The menu", texte: "The team and its departments, practical information (medication, registration, FAQ, newsletter), our health activities (activity schedule, early childhood) and our contact details." },
    { cibles: ["langues"], titre: "Three languages", texte: "The website is available in French, Dutch and English. Switch language here at any time." },
    { cibles: ["contact"], titre: "Appointments and medication", texte: "The two most common requests: call us for an appointment, or request medication online. You can also see whether the health centre is open right now." },
    { cibles: ["urgence"], titre: "Outside opening hours", texte: "The numbers for the on-call doctor and emergency services, always visible on the home page." },
    { cibles: ["souhaite"], titre: "Shortcuts", texte: "The most common requests, in one click." },
    { cibles: ["soins"], titre: "Our services", texte: "Each department has its own page: who you will see, how to make an appointment, how it works." },
    { cibles: ["activites"], titre: "Health activities and early childhood", texte: "The health centre's upcoming activities: the full schedule has its own page, and some activities can be booked online. Alongside: early childhood, with La Récré, music discovery and the psychomotor workshop, for 0 to 3-year-olds and their parents." },
    { cibles: ["pied"], titre: "At the bottom of every page", texte: "Our contact details and useful links: FAQ, contact, our philosophy, privacy policy." },
    { cibles: [], titre: "Enjoy the website!", texte: "You can restart this tour at any time from the bottom of the home page (\"Website tour\")." },
  ],
  commencer: "Let's go",
  nonMerci: "No thanks",
  suivant: "Next",
  precedent: "Back",
  terminer: "Finish",
  fermer: "Close the tour",
  compteur: (n, total) => `${n} / ${total}`,
  lienPied: "Website tour",
};

export const textesVisite: Record<Locale, TextesVisite> = { fr, nl, en };
