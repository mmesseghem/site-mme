// Accord par e-mail (fiches de l'équipe, partie 2) : textes de l'e-mail et de la page du lien, en FR/NL/EN.
// Le texte de l'accord est versionné : chaque réponse garde la version acceptée (VERSION_ACCORD).
// Si le texte de l'accord change, augmenter la version.
// Texte validé par Michaël le 7/12/2026 (contact : son adresse ; tout est effacé un an après le départ).
import type { Locale } from "@/lib/i18n";

export const VERSION_ACCORD = "2026-12-v1";

/** Code du lien : 32 octets tirés au hasard (impossible à deviner). */
export const estJeton = (s: unknown): s is string => typeof s === "string" && /^[A-Za-z0-9_-]{43}$/.test(s);

type TextesAccord = {
  sujet: string;
  corps: (lien: string) => string;
  titre: string;
  intro: string;
  questionNom: string;
  aideNom: string;
  apercu: string;
  questionPhoto: string;
  texteAccord: string;
  donnees: string;
  caseLue: string;
  accepter: string;
  refuser: string;
  sansPhoto: string;
  enregistrer: string;
  merci: string;
  reponseActuelle: (accepte: boolean | null, nom: string) => string;
  confirmeTitre: string;
  confirmeNom: (nom: string) => string;
  confirmePhoto: (photo: "acceptee" | "refusee" | null, retire: boolean) => string;
  confirmeLe: (quand: string) => string;
  confirmeSuite: string;
  modifier: string;
  retirer: string;
  retire: string;
  expiree: string;
  remplacee: string;
  introuvable: string;
  photoChangee: string;
  erreur: string;
  nomInvalide: string;
};

export const textesAccord: Record<Locale, TextesAccord> = {
  fr: {
    sujet: "Votre nom et votre photo sur le site de la Maison Médicale Esseghem",
    corps: (lien) => `Bonjour,

Le site internet de la Maison Médicale Esseghem présente l'équipe (trombinoscope et pages des pôles). Nous aimerions savoir comment vous souhaitez y apparaître : sous quel nom, et avec ou sans votre photo.

Cliquez sur ce lien pour voir la proposition et répondre (2 minutes) :
${lien}

Ce lien est personnel : ne le transférez pas. Vous pouvez répondre pendant 30 jours. Ouvrir le lien n'enregistre rien : seule votre réponse compte. Sans réponse, le site affiche vos initiales.

Vous pourrez retirer votre accord à tout moment avec ce même lien : gardez cet e-mail.

Merci !
L'équipe de la Maison Médicale Esseghem`,
    titre: "Votre présentation sur le site",
    intro: "Le site de la maison médicale présente l'équipe. Choisissez comment vous souhaitez y apparaître. Rien n'est enregistré tant que vous ne cliquez pas sur un bouton.",
    questionNom: "1. Comment voulez-vous être présenté·e ?",
    aideNom: "Par exemple votre prénom, ou « Dr Nom ». Vous pouvez le modifier.",
    apercu: "Aperçu",
    questionPhoto: "2. Acceptez-vous que cette photo soit publiée ?",
    texteAccord:
      "J'accepte que la Maison Médicale Esseghem publie cette photo, avec le nom choisi ci-dessus, sur son site internet (page de l'équipe et pages des pôles), dans le planning des activités et dans sa newsletter. Je peux retirer cet accord à tout moment avec ce lien : la photo est alors retirée du site et n'est plus utilisée dans de nouvelles publications. Après mon départ de la maison médicale, la photo est retirée du site, puis effacée 30 jours plus tard.",
    donnees:
      "Vos données : le responsable est l'ASBL Maison Médicale Esseghem (rue Esseghem 24, 1090 Jette). La publication repose sur votre consentement, que vous pouvez retirer à tout moment. Nous gardons la trace de votre réponse (date, heure, texte accepté), ainsi que votre nom complet et votre adresse e-mail professionnelle, qui ne sont jamais affichés sur le site. Tout est effacé un an après votre départ de la maison médicale. Vous pouvez demander l'accès à vos données, leur correction ou leur effacement, et introduire une plainte auprès de l'Autorité de protection des données. Contact : michael.wincq@mmesseghem.be.",
    caseLue: "J'ai lu ce texte.",
    accepter: "J'accepte",
    refuser: "Je refuse",
    sansPhoto: "Il n'y a pas encore de photo de vous : le site affiche vos initiales.",
    enregistrer: "Enregistrer mon nom",
    merci: "Merci, votre réponse est enregistrée.",
    reponseActuelle: (accepte, nom) =>
      `Votre réponse actuelle : « ${nom} »${accepte === null ? "" : accepte ? ", photo acceptée" : ", photo refusée (initiales)"}. Vous pouvez encore la modifier ci-dessous.`,
    confirmeTitre: "C'est enregistré",
    confirmeNom: (nom) => `Nom affiché sur le site : «\u00a0${nom}\u00a0»`,
    confirmePhoto: (photo, retire) =>
      retire ? "Photo : accord retiré, le site affiche vos initiales" : photo === "acceptee" ? "Photo : acceptée, elle apparaît sur le site" : photo === "refusee" ? "Photo : refusée, le site affiche vos initiales" : "Photo : pas encore de photo, le site affiche vos initiales",
    confirmeLe: (quand) => `Réponse enregistrée le ${quand}.`,
    confirmeSuite: "Le site se met à jour tout seul, il n'y a rien d'autre à faire. Avec ce même lien, vous pouvez modifier votre réponse pendant 30 jours après l'envoi de l'e-mail, et retirer votre accord pour la photo à tout moment : gardez l'e-mail.",
    modifier: "Modifier ma réponse",
    retirer: "Retirer mon accord pour la photo",
    retire: "Votre accord est retiré : la photo n'apparaît plus sur le site.",
    expiree: "Ce lien a dépassé ses 30 jours : vous ne pouvez plus répondre. Vous pouvez toujours retirer votre accord ci-dessous, ou demander un nouveau lien à la maison médicale.",
    remplacee: "Un lien plus récent vous a été envoyé : utilisez le dernier e-mail reçu. Vous pouvez toujours retirer votre accord ci-dessous.",
    introuvable: "Ce lien n'est pas valable. Vérifiez que vous l'avez copié en entier, ou demandez un nouveau lien à la maison médicale.",
    photoChangee: "La photo a changé depuis l'envoi de ce lien. Pour accepter la nouvelle photo, demandez un nouveau lien à la maison médicale.",
    erreur: "Un problème est survenu. Réessayez dans un instant.",
    nomInvalide: "Indiquez un nom (60 caractères au plus).",
  },
  nl: {
    sujet: "Uw naam en uw foto op de website van Maison Médicale Esseghem",
    corps: (lien) => `Hallo,

De website van Maison Médicale Esseghem stelt het team voor (teamoverzicht en pagina's van de teams). We willen graag weten hoe u daar wilt verschijnen: onder welke naam, en met of zonder uw foto.

Klik op deze link om het voorstel te bekijken en te antwoorden (2 minuten):
${lien}

Deze link is persoonlijk: stuur hem niet door. U kunt 30 dagen lang antwoorden. Het openen van de link registreert niets: alleen uw antwoord telt. Zonder antwoord toont de website uw initialen.

U kunt uw toestemming op elk moment intrekken via dezelfde link: bewaar deze e-mail.

Bedankt!
Het team van Maison Médicale Esseghem`,
    titre: "Uw voorstelling op de website",
    intro: "De website van het wijkgezondheidscentrum stelt het team voor. Kies hoe u daar wilt verschijnen. Er wordt niets geregistreerd zolang u niet op een knop klikt.",
    questionNom: "1. Hoe wilt u voorgesteld worden?",
    aideNom: "Bijvoorbeeld uw voornaam, of « Dr Naam ». U kunt dit aanpassen.",
    apercu: "Voorbeeld",
    questionPhoto: "2. Gaat u akkoord met de publicatie van deze foto?",
    texteAccord:
      "Ik ga ermee akkoord dat Maison Médicale Esseghem deze foto, met de hierboven gekozen naam, publiceert op zijn website (teampagina en pagina's van de teams), in de activiteitenplanning en in zijn nieuwsbrief. Ik kan deze toestemming op elk moment intrekken via deze link: de foto wordt dan van de website gehaald en niet meer gebruikt in nieuwe publicaties. Na mijn vertrek uit het wijkgezondheidscentrum wordt de foto van de website gehaald en 30 dagen later gewist.",
    donnees:
      "Uw gegevens: de verantwoordelijke is de vzw Maison Médicale Esseghem (rue Esseghem 24, 1090 Jette). De publicatie berust op uw toestemming, die u op elk moment kunt intrekken. We bewaren een spoor van uw antwoord (datum, uur, aanvaarde tekst), en ook uw volledige naam en uw professioneel e-mailadres, die nooit op de website verschijnen. Alles wordt gewist een jaar na uw vertrek uit het wijkgezondheidscentrum. U kunt inzage, verbetering of wissing van uw gegevens vragen, en klacht indienen bij de Gegevensbeschermingsautoriteit. Contact: michael.wincq@mmesseghem.be.",
    caseLue: "Ik heb deze tekst gelezen.",
    accepter: "Ik ga akkoord",
    refuser: "Ik weiger",
    sansPhoto: "Er is nog geen foto van u: de website toont uw initialen.",
    enregistrer: "Mijn naam opslaan",
    merci: "Bedankt, uw antwoord is opgeslagen.",
    reponseActuelle: (accepte, nom) =>
      `Uw huidige antwoord: « ${nom} »${accepte === null ? "" : accepte ? ", foto aanvaard" : ", foto geweigerd (initialen)"}. U kunt het hieronder nog wijzigen.`,
    confirmeTitre: "Uw antwoord is opgeslagen",
    confirmeNom: (nom) => `Naam op de website: « ${nom} »`,
    confirmePhoto: (photo, retire) =>
      retire ? "Foto: toestemming ingetrokken, de website toont uw initialen" : photo === "acceptee" ? "Foto: aanvaard, hij verschijnt op de website" : photo === "refusee" ? "Foto: geweigerd, de website toont uw initialen" : "Foto: nog geen foto, de website toont uw initialen",
    confirmeLe: (quand) => `Antwoord opgeslagen op ${quand}.`,
    confirmeSuite: "De website wordt vanzelf bijgewerkt, u hoeft niets anders te doen. Via dezelfde link kunt u uw antwoord wijzigen tot 30 dagen na het versturen van de e-mail, en uw toestemming voor de foto op elk moment intrekken: bewaar de e-mail.",
    modifier: "Mijn antwoord wijzigen",
    retirer: "Mijn toestemming voor de foto intrekken",
    retire: "Uw toestemming is ingetrokken: de foto verschijnt niet meer op de website.",
    expiree: "Deze link is ouder dan 30 dagen: u kunt niet meer antwoorden. U kunt uw toestemming hieronder nog altijd intrekken, of een nieuwe link vragen aan het wijkgezondheidscentrum.",
    remplacee: "U hebt een recentere link ontvangen: gebruik de laatste e-mail. U kunt uw toestemming hieronder nog altijd intrekken.",
    introuvable: "Deze link is niet geldig. Controleer of u hem volledig hebt gekopieerd, of vraag een nieuwe link aan het wijkgezondheidscentrum.",
    photoChangee: "De foto is gewijzigd sinds deze link werd verstuurd. Vraag een nieuwe link aan het wijkgezondheidscentrum om de nieuwe foto te aanvaarden.",
    erreur: "Er is een probleem opgetreden. Probeer het zo meteen opnieuw.",
    nomInvalide: "Vul een naam in (hoogstens 60 tekens).",
  },
  en: {
    sujet: "Your name and photo on the Maison Médicale Esseghem website",
    corps: (lien) => `Hello,

The Maison Médicale Esseghem website introduces the team (team page and team-specific pages). We would like to know how you wish to appear there: under which name, and with or without your photo.

Click this link to see the proposal and reply (2 minutes):
${lien}

This link is personal: please do not forward it. You can reply for 30 days. Opening the link does not record anything: only your answer counts. Without an answer, the website shows your initials.

You can withdraw your consent at any time with the same link: please keep this email.

Thank you!
The Maison Médicale Esseghem team`,
    titre: "How you appear on the website",
    intro: "The health centre's website introduces the team. Choose how you wish to appear. Nothing is recorded until you click a button.",
    questionNom: "1. How would you like to be introduced?",
    aideNom: "For example your first name, or « Dr Surname ». You can change it.",
    apercu: "Preview",
    questionPhoto: "2. Do you agree to this photo being published?",
    texteAccord:
      "I agree that the Maison Médicale Esseghem may publish this photo, with the name chosen above, on its website (team page and team-specific pages), in the activities calendar and in its newsletter. I can withdraw this consent at any time with this link: the photo is then removed from the website and no longer used in new publications. After I leave the health centre, the photo is removed from the website and deleted 30 days later.",
    donnees:
      "Your data: the controller is the non-profit Maison Médicale Esseghem (rue Esseghem 24, 1090 Jette). Publication is based on your consent, which you can withdraw at any time. We keep a record of your answer (date, time, text accepted), as well as your full name and your work email address, which are never shown on the website. Everything is deleted one year after you leave the health centre. You can ask to access, correct or delete your data, and lodge a complaint with the Data Protection Authority. Contact: michael.wincq@mmesseghem.be.",
    caseLue: "I have read this text.",
    accepter: "I agree",
    refuser: "I refuse",
    sansPhoto: "There is no photo of you yet: the website shows your initials.",
    enregistrer: "Save my name",
    merci: "Thank you, your answer has been recorded.",
    reponseActuelle: (accepte, nom) =>
      `Your current answer: « ${nom} »${accepte === null ? "" : accepte ? ", photo accepted" : ", photo refused (initials)"}. You can still change it below.`,
    confirmeTitre: "Your answer has been saved",
    confirmeNom: (nom) => `Name shown on the website: « ${nom} »`,
    confirmePhoto: (photo, retire) =>
      retire ? "Photo: consent withdrawn, the website shows your initials" : photo === "acceptee" ? "Photo: accepted, it appears on the website" : photo === "refusee" ? "Photo: refused, the website shows your initials" : "Photo: no photo yet, the website shows your initials",
    confirmeLe: (quand) => `Answer saved on ${quand}.`,
    confirmeSuite: "The website updates itself, there is nothing else to do. With this same link, you can change your answer for 30 days after the email was sent, and withdraw your consent for the photo at any time: keep the email.",
    modifier: "Change my answer",
    retirer: "Withdraw my consent for the photo",
    retire: "Your consent has been withdrawn: the photo no longer appears on the website.",
    expiree: "This link is more than 30 days old: you can no longer reply. You can still withdraw your consent below, or ask the health centre for a new link.",
    remplacee: "A more recent link has been sent to you: please use the latest email. You can still withdraw your consent below.",
    introuvable: "This link is not valid. Check that you copied it in full, or ask the health centre for a new link.",
    photoChangee: "The photo has changed since this link was sent. To accept the new photo, ask the health centre for a new link.",
    erreur: "Something went wrong. Please try again in a moment.",
    nomInvalide: "Please enter a name (60 characters at most).",
  },
};
