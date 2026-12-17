// Textes fixes du planning (page publique, fiche d'une activité, bloc de l'accueil), dans les trois langues.
import type { Locale } from "@/lib/i18n";
import type { PublicCible } from "@/lib/planning";

export type TextesPlanning = {
  liste: string; calendrier: string; toutes: string; filtrer: string;
  aVenir: string; aucune: string; aucuneFiltre: string; annule: string; deplace: string;
  aLaMme: string; gratuit: string; quand: string; ou: string; pourQui: string; prix: string;
  prochainesDates: string; autresDates: (n: number) => string; ajouterAgenda: string; retour: string;
  dejaRealise: string; dejaRealiseTexte: string; seancesDu: (n: number, du: string, au: string) => string; uneSeance: (d: string) => string;
  enCeMoment: string; aujourdhui: string; demain: string; moisPrecedent: string; moisSuivant: string;
  joursCourts: string[]; choisirJour: string; rienCeJour: string; voirFiche: string;
  accueilTitre: string; accueilTout: string; accueilAutres: (n: number) => string; accueilProchaine: string; accueilVide: string;
  infoPratique: string; chargement: string;
  neManquer: string; chaqueSemaine: string; agenda: string; tempsFort: string; inscription: string;
  inscriptionObligatoire: string; inscriptionSouhaitee: string; inscriptionAvant: (d: string) => string; places: (n: number) => string;
  inscriptionEnLigne: string; inscriptionEnLigneAvant: (d: string) => string; sInscrireEnLigne: string; autrePossibilite: string;
  prochaine: (d: string) => string; pasDeSeance: (d: string) => string; changementLe: (d: string) => string;
  derniere: (d: string) => string; agendaVide: string; voirSuite: string;
  toutLeMois: string; parSemaine: string; semainePrecedente: string; semaineSuivante: string; semaineDu: (debut: string, fin: string) => string;
  choisirMoisAgenda: string; rienCetteSemaine: string; rienCeMois: string;
  publics: Record<PublicCible, string>; tousPublics: string; filtrerPublic: string; aucunPublic: string;
  animePar: string; proposePar: string; poleTitre: string; poleIntro: string; poleVoir: string; poleTout: string; poleProchaine: string;
  avec: (x: string) => string; restantes: (n: number, total: number | null) => string; complet: string; completAttente: string;
};

export const textesPlanning: Record<Locale, TextesPlanning> = {
  fr: {
    liste: "Liste", calendrier: "Calendrier", toutes: "Toutes", filtrer: "Filtrer par catégorie",
    publics: { "0-3": "0–3 ans", enfants: "Enfants (3 ans et +)", adultes: "Adultes et seniors" }, tousPublics: "Tous", filtrerPublic: "Pour qui ?",
    aucunPublic: "Aucune activité à venir pour ce public.",
    aVenir: "Activités à venir", aucune: "Aucune activité programmée pour l'instant. Renseignez-vous à l'accueil.",
    aucuneFiltre: "Aucune activité à venir dans cette catégorie.", annule: "Annulé", deplace: "Changement",
    aLaMme: "À la maison médicale", gratuit: "Gratuit", quand: "Quand", ou: "Où", pourQui: "Pour qui", prix: "Prix",
    prochainesDates: "Prochaines dates", autresDates: (n) => `et ${n} autre${n > 1 ? "s" : ""} date${n > 1 ? "s" : ""}`,
    ajouterAgenda: "Ajouter à mon agenda", retour: "Tout le planning",
    dejaRealise: "Déjà réalisé", dejaRealiseTexte: "Quelques activités menées ces derniers mois.",
    seancesDu: (n, du, au) => `${n} séances, de ${du} à ${au}`, uneSeance: (d) => `Le ${d}`,
    enCeMoment: "En ce moment", aujourdhui: "Aujourd'hui", demain: "Demain",
    moisPrecedent: "Mois précédent", moisSuivant: "Mois suivant",
    joursCourts: ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"], choisirJour: "Choisissez un jour pour voir ses activités.",
    rienCeJour: "Pas d'activité ce jour-là.", voirFiche: "En savoir plus",
    accueilTitre: "Ces deux prochaines semaines", accueilTout: "Voir tout le planning",
    accueilAutres: (n) => `+ ${n} autre${n > 1 ? "s" : ""} activité${n > 1 ? "s" : ""}`, accueilProchaine: "Prochaine activité",
    accueilVide: "Le programme des prochaines activités arrive bientôt.",
    neManquer: "À ne pas manquer", chaqueSemaine: "Chaque semaine", agenda: "Agenda", tempsFort: "Temps fort", inscription: "Inscription",
    inscriptionObligatoire: "Inscription obligatoire", inscriptionSouhaitee: "Inscription souhaitée (pas obligatoire)", inscriptionAvant: (d) => `Inscription avant le ${d}`, places: (n) => `${n} places`,
    inscriptionEnLigne: "Inscription en ligne", inscriptionEnLigneAvant: (d) => `Inscription en ligne avant le ${d}`, sInscrireEnLigne: "S'inscrire en ligne", autrePossibilite: "Autre possibilité :",
    prochaine: (d) => `Prochaine : ${d}`, pasDeSeance: (d) => `Pas de séance le ${d}`, changementLe: (d) => `Changement le ${d}`,
    animePar: "Animé par", proposePar: "Proposé par",
    poleTitre: "Nos activités collectives", poleIntro: "En plus des séances individuelles, l'équipe anime des activités de groupe.",
    poleVoir: "Voir l'activité", poleTout: "Tout le planning des activités", poleProchaine: "Prochaine séance",
    avec: (x) => `Avec ${x}`, complet: "Complet", completAttente: "Complet · liste d'attente",
    restantes: (n, total) => `${n} place${n > 1 ? "s" : ""} restante${n > 1 ? "s" : ""}${total ? ` sur ${total}` : ""}`,
    derniere: (d) => `Dernière séance : ${d}`, agendaVide: "Pas d'activité prévue pour ces semaines.", voirSuite: "Voir les semaines suivantes",
    toutLeMois: "Tout le mois", parSemaine: "Par semaine", semainePrecedente: "Semaine précédente", semaineSuivante: "Semaine suivante",
    semaineDu: (d, f) => `Semaine du ${d} au ${f}`, choisirMoisAgenda: "Choisir un mois", rienCetteSemaine: "Pas d'activité prévue cette semaine.", rienCeMois: "Pas d'activité prévue ce mois-ci.",
    infoPratique: "Infos pratiques", chargement: "Chargement du planning…",
  },
  nl: {
    publics: { "0-3": "0–3 jaar", enfants: "Kinderen (vanaf 3 jaar)", adultes: "Volwassenen en senioren" }, tousPublics: "Iedereen", filtrerPublic: "Voor wie?",
    aucunPublic: "Geen komende activiteiten voor deze doelgroep.",
    liste: "Lijst", calendrier: "Kalender", toutes: "Alle", filtrer: "Filteren op categorie",
    aVenir: "Komende activiteiten", aucune: "Momenteel zijn er geen activiteiten gepland. Vraag ernaar aan het onthaal.",
    aucuneFiltre: "Geen komende activiteiten in deze categorie.", annule: "Geannuleerd", deplace: "Wijziging",
    aLaMme: "In het wijkgezondheidscentrum", gratuit: "Gratis", quand: "Wanneer", ou: "Waar", pourQui: "Voor wie", prix: "Prijs",
    prochainesDates: "Volgende data", autresDates: (n) => `en nog ${n} ${n > 1 ? "data" : "datum"}`,
    ajouterAgenda: "Toevoegen aan mijn agenda", retour: "Volledige planning",
    dejaRealise: "Al gedaan", dejaRealiseTexte: "Enkele activiteiten van de voorbije maanden.",
    seancesDu: (n, du, au) => `${n} sessies, van ${du} tot ${au}`, uneSeance: (d) => `Op ${d}`,
    enCeMoment: "Nu bezig", aujourdhui: "Vandaag", demain: "Morgen",
    moisPrecedent: "Vorige maand", moisSuivant: "Volgende maand",
    joursCourts: ["ma", "di", "wo", "do", "vr", "za", "zo"], choisirJour: "Kies een dag om de activiteiten te zien.",
    rienCeJour: "Geen activiteit op die dag.", voirFiche: "Meer weten",
    accueilTitre: "De komende twee weken", accueilTout: "Volledige planning bekijken",
    accueilAutres: (n) => `+ nog ${n} ${n > 1 ? "activiteiten" : "activiteit"}`, accueilProchaine: "Volgende activiteit",
    accueilVide: "Het programma van de volgende activiteiten volgt binnenkort.",
    neManquer: "Niet te missen", chaqueSemaine: "Elke week", agenda: "Agenda", tempsFort: "Hoogtepunt", inscription: "Inschrijving",
    inscriptionObligatoire: "Inschrijving verplicht", inscriptionSouhaitee: "Inschrijving gewenst (niet verplicht)", inscriptionAvant: (d) => `Inschrijven vóór ${d}`, places: (n) => `${n} plaatsen`,
    inscriptionEnLigne: "Online inschrijven", inscriptionEnLigneAvant: (d) => `Online inschrijven vóór ${d}`, sInscrireEnLigne: "Online inschrijven", autrePossibilite: "Andere mogelijkheid:",
    prochaine: (d) => `Volgende: ${d}`, pasDeSeance: (d) => `Geen sessie op ${d}`, changementLe: (d) => `Wijziging op ${d}`,
    animePar: "Begeleid door", proposePar: "Aangeboden door",
    poleTitre: "Onze groepsactiviteiten", poleIntro: "Naast de individuele sessies begeleidt het team ook groepsactiviteiten.",
    poleVoir: "Bekijk de activiteit", poleTout: "Volledige activiteitenplanning", poleProchaine: "Volgende sessie",
    avec: (x) => `Met ${x}`, complet: "Volzet", completAttente: "Volzet · wachtlijst",
    restantes: (n, total) => `Nog ${n} ${n > 1 ? "plaatsen" : "plaats"} vrij${total ? ` van de ${total}` : ""}`,
    derniere: (d) => `Laatste sessie: ${d}`, agendaVide: "Geen activiteiten gepland voor deze weken.", voirSuite: "Volgende weken bekijken",
    toutLeMois: "Hele maand", parSemaine: "Per week", semainePrecedente: "Vorige week", semaineSuivante: "Volgende week",
    semaineDu: (d, f) => `Week van ${d} tot ${f}`, choisirMoisAgenda: "Een maand kiezen", rienCetteSemaine: "Geen activiteiten gepland deze week.", rienCeMois: "Geen activiteiten gepland deze maand.",
    infoPratique: "Praktische info", chargement: "Planning wordt geladen…",
  },
  en: {
    publics: { "0-3": "Ages 0–3", enfants: "Children (3+)", adultes: "Adults and seniors" }, tousPublics: "Everyone", filtrerPublic: "Who for?",
    aucunPublic: "No upcoming activities for this group.",
    liste: "List", calendrier: "Calendar", toutes: "All", filtrer: "Filter by category",
    aVenir: "Upcoming activities", aucune: "No activities are scheduled at the moment. Ask at reception.",
    aucuneFiltre: "No upcoming activities in this category.", annule: "Cancelled", deplace: "Change",
    aLaMme: "At the health centre", gratuit: "Free", quand: "When", ou: "Where", pourQui: "Who for", prix: "Price",
    prochainesDates: "Next dates", autresDates: (n) => `and ${n} more date${n > 1 ? "s" : ""}`,
    ajouterAgenda: "Add to my calendar", retour: "Full schedule",
    dejaRealise: "Past activities", dejaRealiseTexte: "A few activities from recent months.",
    seancesDu: (n, du, au) => `${n} sessions, from ${du} to ${au}`, uneSeance: (d) => `On ${d}`,
    enCeMoment: "Happening now", aujourdhui: "Today", demain: "Tomorrow",
    moisPrecedent: "Previous month", moisSuivant: "Next month",
    joursCourts: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], choisirJour: "Choose a day to see its activities.",
    rienCeJour: "No activity on that day.", voirFiche: "Find out more",
    accueilTitre: "The next two weeks", accueilTout: "See the full schedule",
    accueilAutres: (n) => `+ ${n} more ${n > 1 ? "activities" : "activity"}`, accueilProchaine: "Next activity",
    accueilVide: "The programme of upcoming activities is coming soon.",
    neManquer: "Don't miss", chaqueSemaine: "Every week", agenda: "Diary", tempsFort: "Highlight", inscription: "Registration",
    inscriptionObligatoire: "Registration required", inscriptionSouhaitee: "Registration recommended (not required)", inscriptionAvant: (d) => `Register by ${d}`, places: (n) => `${n} places`,
    inscriptionEnLigne: "Online registration", inscriptionEnLigneAvant: (d) => `Online registration by ${d}`, sInscrireEnLigne: "Register online", autrePossibilite: "Other option:",
    prochaine: (d) => `Next: ${d}`, pasDeSeance: (d) => `No session on ${d}`, changementLe: (d) => `Change on ${d}`,
    animePar: "Led by", proposePar: "Offered by",
    poleTitre: "Our group activities", poleIntro: "Alongside individual sessions, the team also runs group activities.",
    poleVoir: "See the activity", poleTout: "Full activities calendar", poleProchaine: "Next session",
    avec: (x) => `With ${x}`, complet: "Full", completAttente: "Full · waiting list",
    restantes: (n, total) => `${n} place${n > 1 ? "s" : ""} left${total ? ` out of ${total}` : ""}`,
    derniere: (d) => `Last session: ${d}`, agendaVide: "No activities planned for these weeks.", voirSuite: "See the following weeks",
    toutLeMois: "Whole month", parSemaine: "By week", semainePrecedente: "Previous week", semaineSuivante: "Next week",
    semaineDu: (d, f) => `Week of ${d} to ${f}`, choisirMoisAgenda: "Choose a month", rienCetteSemaine: "No activities planned this week.", rienCeMois: "No activities planned this month.",
    infoPratique: "Practical information", chargement: "Loading the schedule…",
  },
};
