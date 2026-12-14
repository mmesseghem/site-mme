// « Je compte venir » (0014) : textes du petit formulaire, FR/NL/EN.
import type { Locale } from "@/lib/i18n";

export const textesIntention: Record<Locale, {
  titre: string; intro: string; seance: string; prenom: string; contact: string; aideContact: string; obligatoire: string;
  rgpd: string; rgpdLien: string; consentement: string; envoyer: string; envoi: string; okTitre: string; ok: (quand: string) => string;
  autre: string; erreurs: { requis: string; long: string; seance: string; consentement: string; contact: string };
  erreurTrop: string; erreurEnvoi: string; erreurFerme: string; demo: string; aucuneSeance: string;
}> = {
  fr: {
    titre: "Je compte venir", intro: "Pas d'inscription obligatoire : signalez simplement que vous comptez venir, pour nous aider à prévoir.",
    seance: "Séance", prenom: "Prénom", contact: "Téléphone ou e-mail", aideContact: "Facultatif : seulement pour vous prévenir si la séance est annulée.",
    obligatoire: "obligatoire", rgpd: "Seule l'équipe de la maison médicale voit ces informations. Elles sont effacées automatiquement 30 jours après la séance.",
    rgpdLien: "Politique de confidentialité", consentement: "J'accepte que la maison médicale garde ces informations pour organiser l'activité.",
    envoyer: "Je compte venir", envoi: "Envoi…", okTitre: "Merci, c'est noté !", ok: (q) => `Noté pour : ${q}. Si vous ne pouvez finalement pas venir, ce n'est pas grave.`,
    autre: "Signaler une autre personne ou une autre séance",
    erreurs: { requis: "Ce champ est obligatoire.", long: "Ce texte est trop long.", seance: "Choisissez une séance.", consentement: "Cochez la case pour continuer.", contact: "Indiquez un numéro de téléphone ou une adresse e-mail valable." },
    erreurTrop: "Trop d'envois depuis cet appareil. Réessayez plus tard ou appelez l'accueil.", erreurEnvoi: "L'envoi n'a pas fonctionné. Réessayez ou appelez l'accueil.",
    erreurFerme: "Cette séance n'est plus disponible.", demo: "Démonstration : en vrai, votre venue serait notée.", aucuneSeance: "Aucune séance à venir pour le moment.",
  },
  nl: {
    titre: "Ik kom", intro: "Inschrijven is niet verplicht: laat ons gewoon weten dat u van plan bent te komen, zodat we kunnen inschatten hoeveel mensen er zijn.",
    seance: "Sessie", prenom: "Voornaam", contact: "Telefoon of e-mail", aideContact: "Facultatief: alleen om u te verwittigen als de sessie wordt geannuleerd.",
    obligatoire: "verplicht", rgpd: "Alleen het team van het wijkgezondheidscentrum ziet deze gegevens. Ze worden 30 dagen na de sessie automatisch gewist.",
    rgpdLien: "Privacybeleid", consentement: "Ik ga ermee akkoord dat het wijkgezondheidscentrum deze gegevens bewaart om de activiteit te organiseren.",
    envoyer: "Ik kom", envoi: "Bezig…", okTitre: "Bedankt, genoteerd!", ok: (q) => `Genoteerd voor: ${q}. Kunt u toch niet komen, geen probleem.`,
    autre: "Iemand anders of een andere sessie melden",
    erreurs: { requis: "Dit veld is verplicht.", long: "Deze tekst is te lang.", seance: "Kies een sessie.", consentement: "Vink het vakje aan om verder te gaan.", contact: "Geef een geldig telefoonnummer of e-mailadres op." },
    erreurTrop: "Te veel berichten vanaf dit toestel. Probeer later opnieuw of bel het onthaal.", erreurEnvoi: "Het verzenden is mislukt. Probeer opnieuw of bel het onthaal.",
    erreurFerme: "Deze sessie is niet meer beschikbaar.", demo: "Demonstratie: in het echt zou uw komst genoteerd worden.", aucuneSeance: "Momenteel geen komende sessies.",
  },
  en: {
    titre: "I plan to come", intro: "No registration required: just let us know you plan to come, so we can get an idea of numbers.",
    seance: "Session", prenom: "First name", contact: "Phone or e-mail", aideContact: "Optional: only to let you know if the session is cancelled.",
    obligatoire: "required", rgpd: "Only the health centre team can see this information. It is deleted automatically 30 days after the session.",
    rgpdLien: "Privacy policy", consentement: "I agree that the health centre keeps this information to organise the activity.",
    envoyer: "I plan to come", envoi: "Sending…", okTitre: "Thank you, noted!", ok: (q) => `Noted for: ${q}. If you can't make it in the end, that's fine.`,
    autre: "Let us know for someone else or another session",
    erreurs: { requis: "This field is required.", long: "This text is too long.", seance: "Choose a session.", consentement: "Tick the box to continue.", contact: "Enter a valid phone number or e-mail address." },
    erreurTrop: "Too many messages from this device. Try again later or call reception.", erreurEnvoi: "Sending failed. Try again or call reception.",
    erreurFerme: "This session is no longer available.", demo: "Demonstration: in real life, your attendance would be noted.", aucuneSeance: "No upcoming sessions at the moment.",
  },
};
