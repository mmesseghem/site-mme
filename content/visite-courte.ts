// Visite guidée COURTE du site, pour les patients (décision du 17/12/2026) : l'essentiel en 12 étapes,
// d'abord sur l'accueil, puis sur le planning. C'est elle que lancent le lien du pied de page (« ?visite »)
// et le bouton « Visite guidée » des annonces.
// La visite complète (content/visite.ts, 36 étapes, pour l'équipe) reste disponible avec « ?visite&complete ».
// Même fonctionnement que la visite complète (voir l'en-tête de content/visite.ts) ; aucune étape sur une activité
// précise, pour rester courte et éviter toute inscription par erreur.
import type { EtapeVisite } from "@/content/visite";

const dv = (nom: string) => `[data-visite="${nom}"]`;

export const etapesVisiteCourte: EtapeVisite[] = [
  // ---------- Accueil ----------
  { page: "", cibles: [], chapitre: "accueil", fete: true, textes: {
    fr: ["Bienvenue sur notre site !", "Voici l'essentiel en quelques étapes. Vous pouvez arrêter la visite à tout moment."],
    nl: ["Welkom op onze website!", "Hier vindt u het belangrijkste in een paar stappen. U kunt de rondleiding op elk moment stoppen."],
    en: ["Welcome to our website!", "Here are the essentials in a few steps. You can stop the tour at any time."],
  } },
  { page: "", cibles: [dv("langues")], chapitre: "accueil", textes: {
    fr: ["Trois langues", "Le site existe en français, en néerlandais et en anglais. Vous pouvez changer de langue ici."],
    nl: ["Drie talen", "De website bestaat in het Frans, het Nederlands en het Engels. Hier kunt u van taal veranderen."],
    en: ["Three languages", "The website is available in French, Dutch and English. You can switch language here."],
  } },
  { page: "", cibles: [dv("contact")], chapitre: "accueil", textes: {
    fr: ["Rendez-vous et médicaments", "Pour un rendez-vous, appelez-nous. Pour un renouvellement de médicaments, utilisez le formulaire en ligne : votre demande est traitée dans les 72 heures ouvrables. À côté, vous voyez si nous sommes ouverts en ce moment."],
    nl: ["Afspraken en geneesmiddelen", "Voor een afspraak belt u ons. Voor een herhaling van geneesmiddelen gebruikt u het onlineformulier: we behandelen uw aanvraag binnen 72 werkuren. Ernaast ziet u of we op dit moment open zijn."],
    en: ["Appointments and medication", "To make an appointment, call us. For a repeat prescription, use the online form: we handle it within 72 working hours. Next to it, you can see whether we are open right now."],
  } },
  { page: "", cibles: [dv("urgence")], chapitre: "accueil", textes: {
    fr: ["Urgence ou maison médicale fermée", "Le soir, le week-end ou en cas d'urgence : les numéros du médecin de garde et des urgences sont toujours ici."],
    nl: ["Dringend of gesloten", "'s Avonds, in het weekend of in een noodgeval: de nummers van de huisarts van wacht en de spoeddiensten staan altijd hier."],
    en: ["Emergency or centre closed", "In the evening, at the weekend or in an emergency: the numbers for the on-call doctor and emergency services are always here."],
  } },
  { page: "", cibles: [dv("souhaite")], chapitre: "accueil", textes: {
    fr: ["Je souhaite…", "Des raccourcis vers ce que l'on cherche le plus souvent, comme une demande de médicament ou les questions fréquentes."],
    nl: ["Ik wil…", "Snelkoppelingen naar wat het vaakst gezocht wordt, zoals een aanvraag voor geneesmiddelen of de veelgestelde vragen."],
    en: ["I would like to…", "Shortcuts to what people look for most often, such as a medication request or the frequently asked questions."],
  } },
  { page: "", cibles: [dv("soins")], chapitre: "accueil", textes: {
    fr: ["Nos services", "Chaque pôle (médecins, kinés, infirmières, psychologue, assistante sociale…) a sa page, avec l'équipe."],
    nl: ["Onze diensten", "Elke discipline (artsen, kinesitherapeuten, verpleegkundigen, psycholoog, maatschappelijk werker…) heeft een eigen pagina, met het team."],
    en: ["Our services", "Each department (doctors, physiotherapists, nurses, psychologist, social worker…) has its own page, with the team."],
  } },
  { page: "", cibles: [dv("petite-enfance")], chapitre: "accueil", textes: {
    fr: ["Petite enfance", "La Récré, l'éveil musical et la psychomotricité pour les 0-3 ans, chacun sur sa page."],
    nl: ["Jonge kinderen", "La Récré, muzikale ontdekking en psychomotoriek voor 0- tot 3-jarigen, elk op een eigen pagina."],
    en: ["Early childhood", "La Récré, music discovery and the psychomotor workshop for 0 to 3-year-olds, each on its own page."],
  } },
  { page: "", cibles: [dv("newsletter")], chapitre: "accueil", textes: {
    fr: ["La newsletter", "Notre dernier numéro, et l'inscription pour la recevoir par e-mail."],
    nl: ["De nieuwsbrief", "Ons laatste nummer, en de inschrijving om hem per e-mail te ontvangen."],
    en: ["The newsletter", "Our latest issue, and how to subscribe to receive it by email."],
  } },
  { page: "", cibles: [dv("activites")], chapitre: "accueil", textes: {
    fr: ["Activités santé", "Les prochaines activités de la maison médicale s'affichent ici. Allons voir le planning complet…"],
    nl: ["Gezondheidsactiviteiten", "De volgende activiteiten van het wijkgezondheidscentrum verschijnen hier. Laten we de volledige planning bekijken…"],
    en: ["Health activities", "The health centre's upcoming activities appear here. Let's look at the full schedule…"],
  } },

  // ---------- Planning ----------
  { page: "/actions/planning", cibles: [".pl-partie:has(#pl-forts)", ".pl-partie:has(#pl-hebdo)"], chapitre: "planning", textes: {
    fr: ["À ne pas manquer et chaque semaine", "En haut, les temps forts à ne pas manquer. Ensuite, les activités qui ont lieu chaque semaine."],
    nl: ["Niet te missen en elke week", "Bovenaan de hoogtepunten die u niet mag missen. Daarna de activiteiten die elke week plaatsvinden."],
    en: ["Not to be missed and every week", "At the top, the highlights not to be missed. Then the activities that take place every week."],
  } },
  { page: "/actions/planning", cibles: [".pl-partie:has(#pl-agenda)"], chapitre: "planning", textes: {
    fr: ["L'agenda", "Toutes les séances, semaine par semaine ou tout le mois. Vous pouvez aussi choisir la vue Calendrier, en haut de la page."],
    nl: ["De agenda", "Alle sessies, week per week of de hele maand. Bovenaan de pagina kunt u ook de kalenderweergave kiezen."],
    en: ["The diary", "All sessions, week by week or for the whole month. You can also choose the calendar view at the top of the page."],
  } },
  { page: "/actions/planning", cibles: [], chapitre: "planning", textes: {
    fr: ["S'inscrire", "Cliquez sur une activité pour tout savoir : quand, où, pour qui. Quand c'est proposé, inscrivez-vous en ligne ou à l'accueil, ou signalez simplement que vous comptez venir. Bonne découverte !"],
    nl: ["Inschrijven", "Klik op een activiteit om alles te weten: wanneer, waar, voor wie. Als het mogelijk is, schrijft u zich online of aan het onthaal in, of laat u gewoon weten dat u van plan bent te komen. Veel plezier met ontdekken!"],
    en: ["Signing up", "Click on an activity to find out everything: when, where, for whom. When it is offered, sign up online or at reception, or simply let us know you plan to come. Enjoy exploring!"],
  } },
];
