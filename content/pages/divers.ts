// Pages sans contenu détaillé sur l'ancien site, ou qui dépendent d'outils à venir
// (formulaire de médicaments, newsletter, planning). Textes d'attente sûrs, sans collecte de données.
import type { PageTraduite } from "./types";

export const pagesDivers: Record<string, PageTraduite> = {
  "pratique/demande-medicaments": {
    fr: {
      soustitre: "Pour vos traitements chroniques connus",
      blocs: [
        { t: "p", texte: "Vous pouvez demander le renouvellement de vos médicaments pour un traitement chronique déjà connu de votre médecin." },
        { t: "etapes", items: ["Remplissez le formulaire ci-dessous, ou faites votre demande à l'accueil, sur place ou par téléphone au 02 424 25 40.", "Précisez le nom du médicament, le dosage, la forme et le type de boîte.", "72 heures plus tard, votre prescription est disponible sur votre carte d'identité : rendez-vous simplement à votre pharmacie."] },
      ],
    },
    nl: {
      soustitre: "Voor uw gekende chronische behandelingen",
      blocs: [
        { t: "p", texte: "U kunt de hernieuwing aanvragen van geneesmiddelen voor een chronische behandeling die uw arts al kent." },
        { t: "etapes", items: ["Vul het formulier hieronder in, of vraag het aan bij het onthaal, ter plaatse of telefonisch op 02 424 25 40.", "Vermeld de naam van het geneesmiddel, de dosis, de vorm en het type verpakking.", "72 uur later staat uw voorschrift op uw identiteitskaart: ga gewoon naar uw apotheek."] },
      ],
    },
    en: {
      soustitre: "For your known ongoing treatments",
      blocs: [
        { t: "p", texte: "You can ask to renew medication for an ongoing treatment that your doctor already knows about." },
        { t: "etapes", items: ["Fill in the form below, or ask at reception, in person or by phone on 02 424 25 40.", "Give the name of the medicine, the dose, the form and the type of box.", "72 hours later, your prescription is available on your identity card: simply go to your pharmacy."] },
      ],
    },
  },

  "offres-emploi": {
    fr: {
      soustitre: "Rejoindre une équipe autogérée",
      blocs: [
        { t: "p", texte: "La maison médicale réunit une équipe pluridisciplinaire de première ligne : médecins, kinésithérapeutes, infirmières, accueil, assistante sociale, psychologue, logopède, ergothérapie et promotion de la santé." },
        { t: "p", texte: "Elle fonctionne en autogestion, sans hiérarchie : chacun participe aux réunions, à la cohésion de l'équipe et à la vie de la maison. Nous sommes attentifs au travail en situation de diversité socioculturelle et de précarité." },
        { t: "p", texte: "Quand un poste s'ouvre, l'offre est publiée sur cette page." },
        { t: "lien", texte: "Notre philosophie", href: "/philosophie" },
      ],
    },
    nl: {
      soustitre: "Werken in een zelfgestuurd team",
      blocs: [
        { t: "p", texte: "Het wijkgezondheidscentrum brengt een multidisciplinair eerstelijnsteam samen: artsen, kinesitherapeuten, verpleegkundigen, onthaal, maatschappelijk assistent, psycholoog, logopedist, ergotherapie en gezondheidspromotie." },
        { t: "p", texte: "Het werkt zelfgestuurd, zonder hiërarchie: iedereen neemt deel aan de vergaderingen, de teamwerking en het leven van het centrum. We hebben oog voor werken in een context van socio-culturele diversiteit en kwetsbaarheid." },
        { t: "p", texte: "Wanneer er een functie vrijkomt, wordt de vacature op deze pagina gepubliceerd." },
        { t: "lien", texte: "Onze visie", href: "/philosophie" },
      ],
    },
    en: {
      soustitre: "Join a self-managed team",
      blocs: [
        { t: "p", texte: "The health centre brings together a multidisciplinary primary care team: doctors, physiotherapists, nurses, reception, social worker, psychologist, speech therapist, occupational therapy and health promotion." },
        { t: "p", texte: "It is self-managed, without hierarchy: everyone takes part in meetings, team life and the running of the centre. We value working in a context of socio-cultural diversity and hardship." },
        { t: "p", texte: "When a position opens, the vacancy is published on this page." },
        { t: "lien", texte: "Our philosophy", href: "/philosophie" },
      ],
    },
  },

  "pratique/newsletter": {
    fr: {
      soustitre: "Les nouvelles de la maison médicale et du quartier",
      blocs: [
        { t: "p", texte: "La newsletter présente les activités, les campagnes de prévention et les nouvelles de l'équipe. Elle est aussi disponible en salle d'attente." },
        { t: "p", texte: "Les numéros publiés sont à lire ci-dessous. L'inscription en ligne, pour recevoir la newsletter par e-mail, arrivera bientôt sur cette page." },
        { t: "lien", texte: "Voir le planning des activités", href: "/actions/planning" },
      ],
    },
    nl: {
      soustitre: "Nieuws van het wijkgezondheidscentrum en de wijk",
      blocs: [
        { t: "p", texte: "De nieuwsbrief stelt de activiteiten, preventiecampagnes en het nieuws van het team voor. U vindt hem ook in de wachtzaal." },
        { t: "p", texte: "De verschenen nummers kunt u hieronder lezen. De online inschrijving, om de nieuwsbrief per e-mail te ontvangen, komt binnenkort op deze pagina." },
        { t: "lien", texte: "Bekijk de activiteitenplanning", href: "/actions/planning" },
      ],
    },
    en: {
      soustitre: "News from the health centre and the neighbourhood",
      blocs: [
        { t: "p", texte: "The newsletter presents our activities, prevention campaigns and team news. It is also available in the waiting room." },
        { t: "p", texte: "Published issues can be read below. Online sign-up, to receive the newsletter by email, will soon be available on this page." },
        { t: "lien", texte: "See the activity schedule", href: "/actions/planning" },
      ],
    },
  },

  // Page Planning : seuls le sous-titre et le premier paragraphe sont affichés, au-dessus du planning.
  "actions/planning": {
    fr: {
      soustitre: "Ateliers, balades santé et actions de prévention",
      blocs: [
        { t: "p", texte: "La maison médicale propose tout au long de l'année des activités ouvertes à tous : balades santé, yoga, ateliers créatifs ou cuisine, animations en salle d'attente et campagnes de prévention." },
      ],
    },
    nl: {
      soustitre: "Workshops, gezondheidswandelingen en preventieacties",
      blocs: [
        { t: "p", texte: "Het wijkgezondheidscentrum organiseert het hele jaar door activiteiten voor iedereen: gezondheidswandelingen, yoga, creatieve of kookworkshops, animaties in de wachtzaal en preventiecampagnes." },
      ],
    },
    en: {
      soustitre: "Workshops, health walks and prevention activities",
      blocs: [
        { t: "p", texte: "Throughout the year, the health centre offers activities open to everyone: health walks, yoga, craft or cooking workshops, waiting-room activities and prevention campaigns." },
      ],
    },
  },

  // Politique de confidentialité (4/12/2026). Contact RGPD : Emmanuel Ghesquiere (adresse donnée par Michaël).
  // Étiquettes « à vérifier » : numéro d'entreprise, durée de conservation dans ordoaccueil@, transferts hors UE.
  confidentialite: {
    fr: {
      soustitre: "Comment nous protégeons vos données sur ce site",
      blocs: [
        { t: "p", texte: "Cette page explique quelles données ce site recueille, pourquoi, combien de temps nous les gardons et comment exercer vos droits. Elle complète le secret médical, qui s'applique à toute l'équipe." },
        { t: "h2", texte: "Qui est responsable de vos données ?" },
        { t: "p", texte: "La Maison Médicale Esseghem ASBL, Rue Esseghem 24, 1090 Jette, numéro d'entreprise 0425.402.012.", verifier: true },
        { t: "p", texte: "Personne de contact pour la protection des données : Emmanuel Ghesquiere, emmanuel.ghesquiere@mmesseghem.be. Vous pouvez aussi écrire à l'adresse ci-dessus ou appeler l'accueil au 02 424 25 40." },
        { t: "h2", texte: "Un site qui ne vous suit pas" },
        { t: "liste", items: [
          "Aucun outil de mesure d'audience, aucune publicité, aucun bouton de réseau social qui vous suivrait.",
          "Pas de cookie pour les visiteurs. Seuls les membres de l'équipe qui se connectent à l'espace d'administration reçoivent des cookies, indispensables à leur connexion.",
          "Les polices de caractères sont hébergées avec le site : votre navigateur ne contacte pas Google ni un autre service pour les afficher.",
        ] },
        { t: "h2", texte: "La demande de médicaments en ligne" },
        { t: "p", texte: "Données demandées : nom, prénom, date de naissance, téléphone, médicaments demandés et, si vous le souhaitez, votre adresse e-mail et votre médecin. Ces informations peuvent concerner votre santé : elles sont traitées avec la plus grande prudence." },
        { t: "p", texte: "Pourquoi : uniquement pour préparer votre prescription. Base légale : votre demande, dans le cadre de vos soins (articles 6.1.b et 9.2.h du RGPD), avec votre accord donné dans le formulaire." },
        { t: "liste", items: [
          "Votre demande est envoyée par e-mail à la boîte de l'accueil réservée aux prescriptions, consultée uniquement par les membres de l'équipe qui préparent les prescriptions. Elle est effacée de cette boîte dès qu'elle est traitée, au plus tard après 30 jours.",
          "Une copie de secours est gardée 30 jours de façon sécurisée, pour retrouver une demande si un e-mail se perd, puis effacée automatiquement. Seul l'administrateur du site peut la consulter.",
          "Si vous donnez votre adresse e-mail, vous recevez un accusé de réception, qui ne reprend ni votre nom ni vos médicaments.",
          "Pour bloquer les envois abusifs, le site compte les demandes venant d'un même appareil (adresse IP). Cette information reste en mémoire au plus une heure et n'est pas enregistrée.",
        ] },
        { t: "p", texte: "La durée de 30 jours au maximum dans la boîte de l'accueil doit encore être confirmée par l'équipe.", verifier: true },
        { t: "h2", texte: "La newsletter" },
        { t: "p", texte: "Si vous êtes inscrit·e à notre newsletter, nous gardons votre adresse e-mail et votre langue, uniquement pour vous l'envoyer. Chaque newsletter contient un lien pour vous désinscrire en un clic ; votre adresse est alors retirée de la liste." },
        { t: "h2", texte: "Nos prestataires" },
        { t: "p", texte: "Pour faire fonctionner le site, nous faisons appel à des prestataires qui traitent les données pour notre compte, selon nos instructions, et ne peuvent pas les utiliser pour eux-mêmes :" },
        { t: "liste", items: [
          "Vercel : hébergement du site (serveurs à Francfort, Allemagne) ;",
          "Supabase : base de données de l'espace d'administration et copie de secours (serveurs en Europe) ;",
          "Mailjet : envoi des e-mails du site et de la newsletter (serveurs en Europe) ;",
          "Microsoft 365 : messagerie de la maison médicale.",
        ] },
        { t: "p", texte: "Certains de ces prestataires sont des sociétés américaines. Les transferts éventuels hors de l'Union européenne sont encadrés par les garanties prévues par le RGPD (cadre de protection des données UE–États-Unis ou clauses contractuelles types).", verifier: true },
        { t: "h2", texte: "Vos droits" },
        { t: "p", texte: "Vous pouvez demander à consulter vos données, à les faire corriger ou effacer, à limiter leur utilisation, à vous y opposer, à les recevoir dans un format courant, ou retirer votre accord à tout moment. Écrivez à emmanuel.ghesquiere@mmesseghem.be ou à l'adresse de la maison médicale. Nous répondons dans un délai d'un mois. Pour protéger vos données, nous pouvons vous demander de prouver votre identité." },
        { t: "encadre", titre: "Une réclamation ?", texte: "Si vous estimez que vos données ne sont pas respectées, contactez-nous d'abord : nous chercherons une solution avec vous. Vous pouvez aussi introduire une réclamation auprès de l'Autorité de protection des données, Rue de la Presse 35, 1000 Bruxelles (autoriteprotectiondonnees.be)." },
        { t: "p", texte: "Dernière mise à jour : décembre 2026." },
      ],
    },
    nl: {
      soustitre: "Hoe we uw gegevens op deze website beschermen",
      blocs: [
        { t: "p", texte: "Op deze pagina leest u welke gegevens deze website verzamelt, waarom, hoe lang we ze bewaren en hoe u uw rechten kunt uitoefenen. Ze vult het medisch beroepsgeheim aan, dat voor het hele team geldt." },
        { t: "h2", texte: "Wie is verantwoordelijk voor uw gegevens?" },
        { t: "p", texte: "De vzw Maison Médicale Esseghem, Esseghemstraat 24, 1090 Jette, ondernemingsnummer 0425.402.012.", verifier: true },
        { t: "p", texte: "Contactpersoon voor gegevensbescherming: Emmanuel Ghesquiere, emmanuel.ghesquiere@mmesseghem.be. U kunt ook schrijven naar het adres hierboven of het onthaal bellen op 02 424 25 40." },
        { t: "h2", texte: "Een website die u niet volgt" },
        { t: "liste", items: [
          "Geen bezoekersstatistieken, geen reclame, geen knoppen van sociale netwerken die u zouden volgen.",
          "Geen cookies voor bezoekers. Alleen teamleden die inloggen op de beheeromgeving krijgen cookies, die nodig zijn om in te loggen.",
          "De lettertypes worden samen met de website gehost: uw browser neemt geen contact op met Google of een andere dienst om ze te tonen.",
        ] },
        { t: "h2", texte: "Online geneesmiddelen aanvragen" },
        { t: "p", texte: "Gevraagde gegevens: naam, voornaam, geboortedatum, telefoon, gevraagde geneesmiddelen en, als u dat wenst, uw e-mailadres en uw arts. Deze gegevens kunnen over uw gezondheid gaan: we gaan er uiterst zorgvuldig mee om." },
        { t: "p", texte: "Waarom: alleen om uw voorschrift klaar te maken. Rechtsgrond: uw aanvraag, in het kader van uw zorg (artikelen 6.1.b en 9.2.h van de AVG), met de toestemming die u in het formulier geeft." },
        { t: "liste", items: [
          "Uw aanvraag wordt per e-mail verstuurd naar de mailbox van het onthaal voor voorschriften, die alleen de teamleden raadplegen die de voorschriften klaarmaken. Ze wordt uit die mailbox verwijderd zodra ze behandeld is, uiterlijk na 30 dagen.",
          "Een reservekopie wordt 30 dagen veilig bewaard, om een aanvraag terug te vinden als een e-mail verloren gaat, en daarna automatisch gewist. Alleen de beheerder van de website kan ze inkijken.",
          "Als u uw e-mailadres opgeeft, krijgt u een ontvangstbevestiging, zonder uw naam of uw geneesmiddelen.",
          "Om misbruik tegen te gaan, telt de website de aanvragen vanaf hetzelfde toestel (IP-adres). Die informatie blijft hoogstens een uur in het geheugen en wordt niet opgeslagen.",
        ] },
        { t: "p", texte: "De bewaartermijn van hoogstens 30 dagen in de mailbox van het onthaal moet het team nog bevestigen.", verifier: true },
        { t: "h2", texte: "De nieuwsbrief" },
        { t: "p", texte: "Als u ingeschreven bent op onze nieuwsbrief, bewaren we uw e-mailadres en uw taal, alleen om u de nieuwsbrief te sturen. Elke nieuwsbrief bevat een link om u met één klik uit te schrijven; uw adres wordt dan van de lijst gehaald." },
        { t: "h2", texte: "Onze dienstverleners" },
        { t: "p", texte: "Om de website te laten werken, doen we een beroep op dienstverleners die de gegevens voor ons verwerken, volgens onze instructies, en ze niet voor zichzelf mogen gebruiken:" },
        { t: "liste", items: [
          "Vercel: hosting van de website (servers in Frankfurt, Duitsland);",
          "Supabase: databank van de beheeromgeving en reservekopie (servers in Europa);",
          "Mailjet: verzending van de e-mails van de website en van de nieuwsbrief (servers in Europa);",
          "Microsoft 365: e-mail van het wijkgezondheidscentrum.",
        ] },
        { t: "p", texte: "Sommige van deze dienstverleners zijn Amerikaanse bedrijven. Eventuele doorgiften buiten de Europese Unie zijn omkaderd door de waarborgen van de AVG (EU-VS-kader voor gegevensbescherming of modelcontractbepalingen).", verifier: true },
        { t: "h2", texte: "Uw rechten" },
        { t: "p", texte: "U kunt vragen om uw gegevens in te kijken, ze te laten verbeteren of wissen, het gebruik ervan te beperken, u ertegen te verzetten, ze in een gangbaar formaat te ontvangen, of uw toestemming op elk moment intrekken. Schrijf naar emmanuel.ghesquiere@mmesseghem.be of naar het adres van het wijkgezondheidscentrum. We antwoorden binnen een maand. Om uw gegevens te beschermen, kunnen we u vragen uw identiteit aan te tonen." },
        { t: "encadre", titre: "Een klacht?", texte: "Vindt u dat uw gegevens niet gerespecteerd worden, neem dan eerst contact met ons op: we zoeken samen met u een oplossing. U kunt ook een klacht indienen bij de Gegevensbeschermingsautoriteit, Drukpersstraat 35, 1000 Brussel (gegevensbeschermingsautoriteit.be)." },
        { t: "p", texte: "Laatst bijgewerkt: december 2026." },
      ],
    },
    en: {
      soustitre: "How we protect your data on this website",
      blocs: [
        { t: "p", texte: "This page explains what data this website collects, why, how long we keep it and how to exercise your rights. It adds to medical confidentiality, which applies to the whole team." },
        { t: "h2", texte: "Who is responsible for your data?" },
        { t: "p", texte: "Maison Médicale Esseghem ASBL (non-profit), Rue Esseghem 24, 1090 Jette, company number 0425.402.012.", verifier: true },
        { t: "p", texte: "Data protection contact: Emmanuel Ghesquiere, emmanuel.ghesquiere@mmesseghem.be. You can also write to the address above or call reception on 02 424 25 40." },
        { t: "h2", texte: "A website that does not track you" },
        { t: "liste", items: [
          "No audience measurement, no advertising, no social media buttons that would track you.",
          "No cookies for visitors. Only team members who log in to the administration area receive cookies, which are needed for them to log in.",
          "Fonts are hosted with the website: your browser does not contact Google or any other service to display them.",
        ] },
        { t: "h2", texte: "Online medication requests" },
        { t: "p", texte: "Data requested: surname, first name, date of birth, phone number, the medication requested and, if you wish, your email address and your doctor. This information may relate to your health: it is handled with the greatest care." },
        { t: "p", texte: "Why: only to prepare your prescription. Legal basis: your request, as part of your care (Articles 6(1)(b) and 9(2)(h) GDPR), with the consent you give in the form." },
        { t: "liste", items: [
          "Your request is emailed to the reception mailbox reserved for prescriptions, which only the team members who prepare prescriptions can read. It is deleted from that mailbox as soon as it has been handled, and after 30 days at the latest.",
          "A backup copy is kept securely for 30 days, in case an email gets lost, and then deleted automatically. Only the website administrator can see it.",
          "If you give your email address, you receive an acknowledgement that does not include your name or your medication.",
          "To block abuse, the website counts requests coming from the same device (IP address). This information stays in memory for one hour at most and is not stored.",
        ] },
        { t: "p", texte: "The maximum of 30 days in the reception mailbox still needs to be confirmed by the team.", verifier: true },
        { t: "h2", texte: "The newsletter" },
        { t: "p", texte: "If you subscribe to our newsletter, we keep your email address and your language, only to send it to you. Every newsletter has a link to unsubscribe in one click; your address is then removed from the list." },
        { t: "h2", texte: "Our service providers" },
        { t: "p", texte: "To run the website, we use service providers who process data on our behalf, following our instructions, and may not use it for their own purposes:" },
        { t: "liste", items: [
          "Vercel: website hosting (servers in Frankfurt, Germany);",
          "Supabase: database for the administration area and the backup copy (servers in Europe);",
          "Mailjet: sending the website's emails and the newsletter (servers in Europe);",
          "Microsoft 365: the health centre's email.",
        ] },
        { t: "p", texte: "Some of these providers are American companies. Any transfer outside the European Union is covered by the safeguards provided for by the GDPR (EU–US Data Privacy Framework or standard contractual clauses).", verifier: true },
        { t: "h2", texte: "Your rights" },
        { t: "p", texte: "You can ask to see your data, to have it corrected or deleted, to restrict its use, to object to it, to receive it in a common format, or withdraw your consent at any time. Write to emmanuel.ghesquiere@mmesseghem.be or to the health centre's address. We reply within one month. To protect your data, we may ask you to prove your identity." },
        { t: "encadre", titre: "A complaint?", texte: "If you feel your data is not being respected, please contact us first: we will look for a solution with you. You can also lodge a complaint with the Belgian Data Protection Authority, Rue de la Presse 35, 1000 Brussels (dataprotectionauthority.be)." },
        { t: "p", texte: "Last updated: December 2026." },
      ],
    },
  },
};
