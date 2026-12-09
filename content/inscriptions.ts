// Textes de l'inscription en ligne aux activités du planning (formulaire, e-mails, page d'annulation), FR/NL/EN.
// Mention RGPD : à valider par Michaël (9/12/2026).
import type { Locale } from "@/lib/i18n";

export type TextesInscription = {
  titre: string; intro: string; choisirSeance: string; seanceComplete: string; seanceAttente: string;
  restantes: (n: number) => string; prenom: string; nom: string; aideNom: string; telephone: string; aideTelephone: string;
  email: string; aideEmail: string; obligatoire: string; envoyer: string; envoi: string; envoyerAttente: string;
  completAttente: string; complet: string; ferme: string; fermeDate: string;
  okTitre: string; ok: (activite: string, quand: string) => string; attenteTitre: string; attente: (activite: string, quand: string) => string;
  okEmail: string; okSansEmail: string; autre: string;
  erreurs: { requis: string; telephone: string; email: string; long: string; seance: string };
  erreurChamps: string; erreurTitre: string; erreurComplet: string; erreurFerme: string; erreurDoublon: string;
  erreurTrop: string; erreurEnvoi: string; demoTitre: string; demo: string;
  rgpdTitre: string; rgpd: string; rgpdLien: string;
  cycleEntier: string;
  // E-mails
  mailSujetOk: (activite: string) => string; mailSujetAttente: (activite: string) => string; mailSujetPlace: (activite: string) => string;
  mailBonjour: (prenom: string) => string; mailOk: (activite: string, quand: string) => string; mailAttente: (activite: string, quand: string) => string;
  mailPlace: (activite: string, quand: string) => string;
  mailAnnuler: string; mailFin: string;
  // Page d'annulation
  annulTitre: string; annulTexte: (activite: string, quand: string) => string; annulBouton: string; annulEnCours: string;
  annulOk: string; annulDeja: string; annulInconnu: string; annulPasse: string; retourPlanning: string;
};

export const textesInscription: Record<Locale, TextesInscription> = {
  fr: {
    titre: "S'inscrire en ligne", intro: "Une inscription = une place. Pour inscrire plusieurs personnes, remplissez le formulaire pour chacune.",
    choisirSeance: "Choisissez la séance", seanceComplete: "complet", seanceAttente: "complet, liste d'attente",
    restantes: (n) => `${n} place${n > 1 ? "s" : ""}`,
    prenom: "Prénom", nom: "Nom", aideNom: "De la personne qui participe (pour un enfant : son nom).",
    telephone: "Téléphone", aideTelephone: "Pour vous prévenir en cas de changement.",
    email: "E-mail", aideEmail: "Facultatif : pour recevoir la confirmation et un lien pour annuler.",
    obligatoire: "obligatoire", envoyer: "M'inscrire", envoi: "Inscription en cours…", envoyerAttente: "M'inscrire sur la liste d'attente",
    completAttente: "C'est complet, mais vous pouvez vous inscrire sur la liste d'attente : nous vous prévenons si une place se libère.",
    complet: "C'est complet. Pour être tenu au courant, appelez l'accueil au 02 424 25 40.",
    ferme: "Les inscriptions en ligne sont fermées. Renseignez-vous à l'accueil au 02 424 25 40.",
    fermeDate: "Les inscriptions en ligne sont terminées.",
    okTitre: "Vous êtes inscrit·e", ok: (a, q) => `Votre place est réservée : ${a}, ${q}.`,
    attenteTitre: "Vous êtes sur la liste d'attente", attente: (a, q) => `${a}, ${q} : nous vous prévenons si une place se libère.`,
    okEmail: "Vous allez recevoir un e-mail de confirmation, avec un lien pour annuler si vous ne pouvez plus venir.",
    okSansEmail: "Si vous ne pouvez plus venir, prévenez l'accueil au 02 424 25 40 pour libérer votre place.",
    autre: "Inscrire une autre personne",
    erreurs: { requis: "Ce champ est obligatoire.", telephone: "Ce numéro ne semble pas correct.", email: "Cette adresse e-mail ne semble pas correcte.", long: "Ce texte est trop long.", seance: "Choisissez une séance." },
    erreurChamps: "Certains champs sont à corriger.", erreurTitre: "L'inscription n'a pas pu être enregistrée.",
    erreurComplet: "Désolé, la dernière place vient d'être prise.", erreurFerme: "Les inscriptions sont fermées pour cette séance.",
    erreurDoublon: "Ce numéro de téléphone est déjà inscrit pour cette séance.",
    erreurTrop: "Trop d'inscriptions depuis cet appareil. Réessayez dans une heure ou appelez l'accueil au 02 424 25 40.",
    erreurEnvoi: "Un problème technique est survenu. Réessayez ou appelez l'accueil au 02 424 25 40.",
    demoTitre: "Mode test", demo: "Le formulaire n'est pas encore relié à la base : aucune inscription n'a été enregistrée.",
    rgpdTitre: "Vos données",
    rgpd: "Votre nom, votre téléphone et votre e-mail servent uniquement à organiser cette activité. Seule l'équipe de la maison médicale les voit. Ils sont effacés 30 jours après l'activité.",
    rgpdLien: "Politique de confidentialité",
    cycleEntier: "toutes les séances",
    mailSujetOk: (a) => `Inscription confirmée : ${a}`, mailSujetAttente: (a) => `Liste d'attente : ${a}`, mailSujetPlace: (a) => `Une place s'est libérée : ${a}`,
    mailBonjour: (p) => `Bonjour ${p},`, mailOk: (a, q) => `Votre inscription est confirmée : ${a}, ${q}.`,
    mailAttente: (a, q) => `Vous êtes sur la liste d'attente : ${a}, ${q}. Nous vous écrirons si une place se libère.`,
    mailPlace: (a, q) => `Bonne nouvelle : une place s'est libérée et elle est pour vous. Vous êtes inscrit·e : ${a}, ${q}.`,
    mailAnnuler: "Si vous ne pouvez plus venir, annulez ici pour libérer votre place :",
    mailFin: "À bientôt,\nLa Maison Médicale Esseghem\nRue Esseghem 24, 1090 Jette · 02 424 25 40",
    annulTitre: "Annuler mon inscription", annulTexte: (a, q) => `${a}, ${q}.`, annulBouton: "Oui, annuler mon inscription", annulEnCours: "Annulation…",
    annulOk: "Votre inscription est annulée. Merci d'avoir libéré votre place.", annulDeja: "Cette inscription est déjà annulée.",
    annulInconnu: "Ce lien n'est plus valable (l'inscription a peut-être déjà été effacée).", annulPasse: "Cette séance est passée.",
    retourPlanning: "Voir le planning des activités",
  },
  nl: {
    titre: "Online inschrijven", intro: "Eén inschrijving = één plaats. Wilt u meerdere personen inschrijven, vul dan voor elk het formulier in.",
    choisirSeance: "Kies de sessie", seanceComplete: "volzet", seanceAttente: "volzet, wachtlijst",
    restantes: (n) => `${n} ${n > 1 ? "plaatsen" : "plaats"}`,
    prenom: "Voornaam", nom: "Naam", aideNom: "Van de persoon die deelneemt (voor een kind: zijn of haar naam).",
    telephone: "Telefoon", aideTelephone: "Om u te verwittigen bij een wijziging.",
    email: "E-mail", aideEmail: "Facultatief: om de bevestiging te krijgen en een link om te annuleren.",
    obligatoire: "verplicht", envoyer: "Inschrijven", envoi: "Bezig met inschrijven…", envoyerAttente: "Inschrijven op de wachtlijst",
    completAttente: "Het is volzet, maar u kunt zich op de wachtlijst zetten: we verwittigen u als er een plaats vrijkomt.",
    complet: "Het is volzet. Bel het onthaal op 02 424 25 40 om op de hoogte te blijven.",
    ferme: "De online inschrijvingen zijn gesloten. Informeer bij het onthaal op 02 424 25 40.",
    fermeDate: "De online inschrijvingen zijn afgelopen.",
    okTitre: "U bent ingeschreven", ok: (a, q) => `Uw plaats is gereserveerd: ${a}, ${q}.`,
    attenteTitre: "U staat op de wachtlijst", attente: (a, q) => `${a}, ${q}: we verwittigen u als er een plaats vrijkomt.`,
    okEmail: "U krijgt een bevestigingsmail, met een link om te annuleren als u niet meer kunt komen.",
    okSansEmail: "Kunt u niet meer komen? Verwittig het onthaal op 02 424 25 40 om uw plaats vrij te maken.",
    autre: "Nog iemand inschrijven",
    erreurs: { requis: "Dit veld is verplicht.", telephone: "Dit nummer lijkt niet juist.", email: "Dit e-mailadres lijkt niet juist.", long: "Deze tekst is te lang.", seance: "Kies een sessie." },
    erreurChamps: "Sommige velden moeten verbeterd worden.", erreurTitre: "De inschrijving kon niet worden opgeslagen.",
    erreurComplet: "Sorry, de laatste plaats is net ingenomen.", erreurFerme: "De inschrijvingen voor deze sessie zijn gesloten.",
    erreurDoublon: "Dit telefoonnummer is al ingeschreven voor deze sessie.",
    erreurTrop: "Te veel inschrijvingen vanaf dit toestel. Probeer over een uur opnieuw of bel het onthaal op 02 424 25 40.",
    erreurEnvoi: "Er is een technisch probleem. Probeer opnieuw of bel het onthaal op 02 424 25 40.",
    demoTitre: "Testmodus", demo: "Het formulier is nog niet verbonden met de databank: er is geen inschrijving opgeslagen.",
    rgpdTitre: "Uw gegevens",
    rgpd: "Uw naam, telefoonnummer en e-mailadres dienen alleen om deze activiteit te organiseren. Alleen het team van het wijkgezondheidscentrum ziet ze. Ze worden 30 dagen na de activiteit gewist.",
    rgpdLien: "Privacybeleid",
    cycleEntier: "alle sessies",
    mailSujetOk: (a) => `Inschrijving bevestigd: ${a}`, mailSujetAttente: (a) => `Wachtlijst: ${a}`, mailSujetPlace: (a) => `Er is een plaats vrijgekomen: ${a}`,
    mailBonjour: (p) => `Beste ${p},`, mailOk: (a, q) => `Uw inschrijving is bevestigd: ${a}, ${q}.`,
    mailAttente: (a, q) => `U staat op de wachtlijst: ${a}, ${q}. We schrijven u als er een plaats vrijkomt.`,
    mailPlace: (a, q) => `Goed nieuws: er is een plaats vrijgekomen en die is voor u. U bent ingeschreven: ${a}, ${q}.`,
    mailAnnuler: "Kunt u niet meer komen? Annuleer hier om uw plaats vrij te maken:",
    mailFin: "Tot binnenkort,\nWijkgezondheidscentrum Esseghem\nEsseghemstraat 24, 1090 Jette · 02 424 25 40",
    annulTitre: "Mijn inschrijving annuleren", annulTexte: (a, q) => `${a}, ${q}.`, annulBouton: "Ja, mijn inschrijving annuleren", annulEnCours: "Bezig met annuleren…",
    annulOk: "Uw inschrijving is geannuleerd. Bedankt om uw plaats vrij te maken.", annulDeja: "Deze inschrijving is al geannuleerd.",
    annulInconnu: "Deze link is niet meer geldig (de inschrijving is misschien al gewist).", annulPasse: "Deze sessie is voorbij.",
    retourPlanning: "Naar de activiteitenplanning",
  },
  en: {
    titre: "Register online", intro: "One registration = one place. To register several people, fill in the form for each of them.",
    choisirSeance: "Choose the session", seanceComplete: "full", seanceAttente: "full, waiting list",
    restantes: (n) => `${n} place${n > 1 ? "s" : ""}`,
    prenom: "First name", nom: "Last name", aideNom: "Of the person taking part (for a child: the child's name).",
    telephone: "Phone", aideTelephone: "So we can let you know if anything changes.",
    email: "Email", aideEmail: "Optional: to receive the confirmation and a link to cancel.",
    obligatoire: "required", envoyer: "Register", envoi: "Registering…", envoyerAttente: "Join the waiting list",
    completAttente: "It's full, but you can join the waiting list: we'll let you know if a place becomes free.",
    complet: "It's full. To stay informed, call reception on 02 424 25 40.",
    ferme: "Online registration is closed. Please ask at reception on 02 424 25 40.",
    fermeDate: "Online registration has ended.",
    okTitre: "You're registered", ok: (a, q) => `Your place is booked: ${a}, ${q}.`,
    attenteTitre: "You're on the waiting list", attente: (a, q) => `${a}, ${q}: we'll let you know if a place becomes free.`,
    okEmail: "You'll receive a confirmation email, with a link to cancel if you can no longer come.",
    okSansEmail: "If you can no longer come, please let reception know on 02 424 25 40 to free up your place.",
    autre: "Register someone else",
    erreurs: { requis: "This field is required.", telephone: "This number doesn't look right.", email: "This email address doesn't look right.", long: "This text is too long.", seance: "Choose a session." },
    erreurChamps: "Some fields need correcting.", erreurTitre: "Your registration could not be saved.",
    erreurComplet: "Sorry, the last place has just been taken.", erreurFerme: "Registration is closed for this session.",
    erreurDoublon: "This phone number is already registered for this session.",
    erreurTrop: "Too many registrations from this device. Try again in an hour or call reception on 02 424 25 40.",
    erreurEnvoi: "A technical problem occurred. Try again or call reception on 02 424 25 40.",
    demoTitre: "Test mode", demo: "The form is not yet connected to the database: no registration was saved.",
    rgpdTitre: "Your data",
    rgpd: "Your name, phone number and email are used only to organise this activity. Only the health centre team can see them. They are deleted 30 days after the activity.",
    rgpdLien: "Privacy policy",
    cycleEntier: "all sessions",
    mailSujetOk: (a) => `Registration confirmed: ${a}`, mailSujetAttente: (a) => `Waiting list: ${a}`, mailSujetPlace: (a) => `A place has become free: ${a}`,
    mailBonjour: (p) => `Hello ${p},`, mailOk: (a, q) => `Your registration is confirmed: ${a}, ${q}.`,
    mailAttente: (a, q) => `You're on the waiting list: ${a}, ${q}. We'll write to you if a place becomes free.`,
    mailPlace: (a, q) => `Good news: a place has become free and it's yours. You're registered: ${a}, ${q}.`,
    mailAnnuler: "If you can no longer come, cancel here to free up your place:",
    mailFin: "See you soon,\nEsseghem Health Centre\nRue Esseghem 24, 1090 Jette · 02 424 25 40",
    annulTitre: "Cancel my registration", annulTexte: (a, q) => `${a}, ${q}.`, annulBouton: "Yes, cancel my registration", annulEnCours: "Cancelling…",
    annulOk: "Your registration has been cancelled. Thank you for freeing up your place.", annulDeja: "This registration has already been cancelled.",
    annulInconnu: "This link is no longer valid (the registration may already have been deleted).", annulPasse: "This session is over.",
    retourPlanning: "See the activity schedule",
  },
};
