// Pages sans contenu détaillé sur l'ancien site, ou qui dépendent d'outils à venir
// (formulaire de médicaments, newsletter, planning). Textes d'attente sûrs, sans collecte de données.
import type { PageTraduite } from "./types";

export const pagesDivers: Record<string, PageTraduite> = {
  "pratique/demande-medicaments": {
    fr: {
      soustitre: "Pour vos traitements chroniques connus",
      blocs: [
        { t: "p", texte: "Vous pouvez demander le renouvellement de vos médicaments pour un traitement chronique déjà connu de votre médecin." },
        { t: "etapes", items: ["Remplissez le formulaire ci-dessous, ou faites votre demande à l'accueil, sur place ou par téléphone au 02 424 25 40.", "Précisez le nom du médicament, le dosage, la forme et le type de boîte.", "72 heures ouvrables plus tard, votre prescription est disponible sur votre carte d'identité : rendez-vous simplement à votre pharmacie."] },
      ],
    },
    nl: {
      soustitre: "Voor uw gekende chronische behandelingen",
      blocs: [
        { t: "p", texte: "U kunt de hernieuwing aanvragen van geneesmiddelen voor een chronische behandeling die uw arts al kent." },
        { t: "etapes", items: ["Vul het formulier hieronder in, of vraag het aan bij het onthaal, ter plaatse of telefonisch op 02 424 25 40.", "Vermeld de naam van het geneesmiddel, de dosis, de vorm en het type verpakking.", "72 werkuren later staat uw voorschrift op uw identiteitskaart: ga gewoon naar uw apotheek."] },
      ],
    },
    en: {
      soustitre: "For your known ongoing treatments",
      blocs: [
        { t: "p", texte: "You can ask to renew medication for an ongoing treatment that your doctor already knows about." },
        { t: "etapes", items: ["Fill in the form below, or ask at reception, in person or by phone on 02 424 25 40.", "Give the name of the medicine, the dose, the form and the type of box.", "72 working hours later, your prescription is available on your identity card: simply go to your pharmacy."] },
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
        { t: "p", texte: "Pour la recevoir par e-mail, inscrivez-vous ci-dessous. Les numéros publiés sont à lire plus bas." },
        { t: "lien", texte: "Voir le planning des activités", href: "/actions/planning" },
      ],
    },
    nl: {
      soustitre: "Nieuws van het wijkgezondheidscentrum en de wijk",
      blocs: [
        { t: "p", texte: "De nieuwsbrief stelt de activiteiten, preventiecampagnes en het nieuws van het team voor. U vindt hem ook in de wachtzaal." },
        { t: "p", texte: "Schrijf u hieronder in om hem per e-mail te ontvangen. De verschenen nummers kunt u verderop lezen." },
        { t: "lien", texte: "Bekijk de activiteitenplanning", href: "/actions/planning" },
      ],
    },
    en: {
      soustitre: "News from the health centre and the neighbourhood",
      blocs: [
        { t: "p", texte: "The newsletter presents our activities, prevention campaigns and team news. It is also available in the waiting room." },
        { t: "p", texte: "To receive it by e-mail, sign up below. Published issues can be read further down." },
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

  // Politique de confidentialité (4/12/2026, revue le 8/12/2026). Contact public : rgpd@mmesseghem.be (décision du 9/12 ;
  // Netica fait arriver cette adresse chez Emmanuel et chez Michaël). L'accord photo de l'équipe garde l'adresse de Michaël.
  // Numéro d'entreprise et effacement dans ordoaccueil@ (« dès traitement, au plus tard 30 jours ») confirmés par Michaël le 8/12.
  // À tenir à jour : nouveau prestataire (ex. DeepL), inscription en ligne à la newsletter ou aux activités.
  confidentialite: {
    fr: {
      soustitre: "Comment nous protégeons vos données sur ce site",
      blocs: [
        { t: "p", texte: "Cette page explique quelles données ce site recueille, pourquoi, combien de temps nous les gardons et comment exercer vos droits. Elle complète le secret médical, qui s'applique à toute l'équipe." },
        { t: "h2", texte: "Qui est responsable de vos données ?" },
        { t: "p", texte: "La Maison Médicale Esseghem ASBL, Rue Esseghem 24, 1090 Jette, numéro d'entreprise 0425.402.012." },
        { t: "p", texte: "Contact pour la protection des données : rgpd@mmesseghem.be. Vous pouvez aussi écrire à l'adresse postale ci-dessus ou appeler l'accueil au 02 424 25 40." },
        { t: "h2", texte: "Un site qui ne vous suit pas" },
        { t: "liste", items: [
          "Aucune publicité, aucun bouton de réseau social qui vous suivrait.",
          "Une mesure d'audience anonyme et sans cookie (Vercel Web Analytics) compte les pages vues, le pays, le type d'appareil et le site d'où vous venez, pour savoir quelles pages sont utiles. Elle ne vous reconnaît pas d'une visite à l'autre et ne garde aucune donnée qui permette de vous identifier ; l'adresse des liens personnels (accord, inscription) n'est jamais transmise.",
          "Pas de cookie pour les visiteurs. Seuls les membres de l'équipe qui se connectent à l'espace d'administration reçoivent des cookies, indispensables à leur connexion.",
          "Une seule petite note technique peut être gardée dans votre navigateur : le fait que vous avez déjà vu une fenêtre d'annonce (par exemple celle du lancement du site), pour ne pas vous la remontrer. Elle ne contient aucune donnée personnelle, n'est jamais envoyée à personne, et disparaît si vous effacez les données du site dans votre navigateur.",
          "Les polices de caractères sont hébergées avec le site : votre navigateur ne contacte pas Google ni un autre service pour les afficher.",
        ] },
        { t: "h2", texte: "La demande de médicaments en ligne" },
        { t: "p", texte: "Données demandées : nom, prénom, date de naissance, téléphone, médicaments demandés et, si vous le souhaitez, votre adresse e-mail et votre médecin. Ces informations peuvent concerner votre santé : elles sont traitées avec la plus grande prudence." },
        { t: "p", texte: "Pourquoi : uniquement pour préparer votre prescription. Base légale : votre demande, dans le cadre de vos soins (articles 6.1.b et 9.2.h du RGPD), avec votre accord donné dans le formulaire." },
        { t: "liste", items: [
          "Votre demande est envoyée par e-mail à la boîte de l'accueil réservée aux prescriptions, consultée uniquement par les membres de l'équipe qui préparent les prescriptions. Elle est effacée de cette boîte dès qu'elle est traitée, au plus tard après 30 jours.",
          "Une copie de secours est gardée 30 jours de façon sécurisée, pour retrouver une demande si un e-mail se perd, puis effacée automatiquement. Seul l'administrateur du site peut la consulter. Elle n'est jamais reprise dans les sauvegardes du site.",
          "Si vous donnez votre adresse e-mail, vous recevez un accusé de réception, qui ne reprend ni votre nom ni vos médicaments.",
          "Pour bloquer les envois abusifs, le site compte les demandes venant d'un même appareil (adresse IP). Cette information reste en mémoire au plus une heure et n'est pas enregistrée.",
        ] },
        { t: "h2", texte: "Les inscriptions aux activités" },
        { t: "p", texte: "Pour certaines activités du planning, vous pouvez vous inscrire en ligne. Données demandées : prénom, nom et téléphone de la personne qui participe et, si vous le souhaitez, une adresse e-mail. Nous gardons aussi la langue de l'inscription, pour vous écrire dans votre langue." },
        { t: "p", texte: "Pourquoi : uniquement pour organiser l'activité (liste des participants, liste d'attente, vous prévenir d'un changement). Base légale : votre accord, donné en cochant la case du formulaire (articles 6.1.a et, si l'activité touche à la santé, 9.2.a du RGPD)." },
        { t: "liste", items: [
          "Seule l'équipe de la maison médicale voit les inscriptions. La personne qui organise l'activité peut recevoir un e-mail à chaque inscription ou désinscription, avec le nom de la personne.",
          "Si vous donnez votre adresse e-mail, vous recevez une confirmation avec un lien pour annuler. Si une place se libère et que vous êtes sur la liste d'attente, vous recevez un e-mail pour la confirmer.",
          "Les inscriptions sont effacées automatiquement 30 jours après la séance (ou après la dernière séance pour une activité en plusieurs séances), et 30 jours après une annulation.",
          "Vous pouvez annuler à tout moment avec le lien reçu par e-mail ou auprès de l'accueil : votre accord est alors retiré.",
        ] },
        { t: "h2", texte: "« Je compte venir »" },
        { t: "p", texte: "Pour certaines activités sans inscription en ligne, vous pouvez simplement signaler que vous comptez venir à une séance, sans obligation. Données demandées : votre prénom et, si vous le souhaitez, un téléphone ou une adresse e-mail, uniquement pour vous prévenir si la séance est annulée. Pourquoi : prévoir l'activité (nombre de personnes). Base légale : votre accord, donné en cochant la case. Seule l'équipe de la maison médicale voit ces informations ; la personne qui organise l'activité peut recevoir un e-mail avec votre prénom. Elles sont effacées automatiquement 30 jours après la séance. Vous pouvez demander leur effacement à tout moment auprès de l'accueil." },
        { t: "h2", texte: "La newsletter" },
        { t: "p", texte: "Si vous êtes inscrit·e à notre newsletter, nous gardons votre adresse e-mail et votre langue, uniquement pour vous l'envoyer. Chaque newsletter contient un lien pour vous désinscrire en un clic ; votre adresse est alors retirée de la liste." },
        { t: "p", texte: "Si vous vous inscrivez sur le site, vous recevez d'abord un e-mail pour confirmer votre inscription : sans confirmation, votre adresse n'est ajoutée nulle part, et le site lui-même ne la garde pas." },
        { t: "h2", texte: "Les membres de l'équipe" },
        { t: "p", texte: "Le site présente l'équipe (page de l'équipe, pages des pôles, planning des activités et newsletter). Pour chaque membre, nous gardons une fiche : le nom choisi par la personne, sa fonction et son pôle, et sa photo uniquement si elle a donné son accord. Le nom complet et l'adresse e-mail professionnelle servent seulement à demander cet accord et ne sont jamais affichés." },
        { t: "liste", items: [
          "Base légale : l'accord de la personne, donné par écrit via un lien personnel envoyé par e-mail. Nous gardons la trace de la réponse (date, heure, texte accepté). L'accord peut être retiré à tout moment avec ce même lien : la photo est alors retirée du site.",
          "Sans accord, le site affiche les initiales.",
          "Après un départ, la photo est retirée du site puis effacée 30 jours plus tard ; la fiche entière est effacée un an après le départ.",
          "Les membres de l'équipe qui gèrent le contenu se connectent à l'espace d'administration avec leur adresse e-mail et un code sur leur téléphone. Leurs actions sont notées dans un journal, pour la sécurité du site.",
        ] },
        { t: "h2", texte: "Les sauvegardes" },
        { t: "p", texte: "Pour pouvoir tout récupérer en cas de panne, le contenu de l'espace d'administration (planning et inscriptions aux activités, newsletters, fiches de l'équipe, comptes) est sauvegardé chaque nuit. Les sauvegardes sont chiffrées : seule la maison médicale peut les ouvrir. Elles sont gardées chez GitHub et sur l'équipement informatique de la maison médicale. Chaque sauvegarde est effacée automatiquement après 30 jours, sauf une par mois, gardée un an. Elles servent uniquement à remettre le site en état après une panne. Les demandes de médicaments n'y figurent jamais." },
        { t: "h2", texte: "Nos prestataires" },
        { t: "p", texte: "Pour faire fonctionner le site, nous faisons appel à des prestataires qui traitent les données pour notre compte, selon nos instructions, et ne peuvent pas les utiliser pour eux-mêmes :" },
        { t: "liste", items: [
          "Vercel : hébergement du site (serveurs à Francfort, Allemagne) et mesure d'audience anonyme ;",
          "Supabase : base de données de l'espace d'administration, inscriptions aux activités, photos de l'équipe et copie de secours (serveurs en Europe) ;",
          "GitHub : code du site et sauvegardes chiffrées ;",
          "Mailjet : envoi des e-mails du site et de la newsletter (serveurs en Europe) ;",
          "DeepL : traduction automatique des textes publiés par l'équipe (newsletter, planning, bandeau d'alerte, annonces), relus avant publication (société allemande) ;",
          "Microsoft 365 : messagerie de la maison médicale.",
        ] },
        { t: "p", texte: "Vercel, Supabase, GitHub et Microsoft sont des sociétés américaines. Les données du site sont hébergées en Europe, mais ces sociétés peuvent y accéder depuis l'extérieur de l'Union européenne, par exemple pour la maintenance. Ces transferts sont encadrés par les garanties prévues par le RGPD, définies dans nos contrats avec elles (cadre de protection des données UE–États-Unis ou clauses contractuelles types de la Commission européenne)." },
        { t: "h2", texte: "Vos droits" },
        { t: "p", texte: "Vous pouvez demander à consulter vos données, à les faire corriger ou effacer, à limiter leur utilisation, à vous y opposer, à les recevoir dans un format courant, ou retirer votre accord à tout moment. Écrivez à rgpd@mmesseghem.be ou à l'adresse postale de la maison médicale. Nous répondons dans un délai d'un mois. Pour protéger vos données, nous pouvons vous demander de prouver votre identité." },
        { t: "encadre", titre: "Une réclamation ?", texte: "Si vous estimez que vos données ne sont pas respectées, contactez-nous d'abord : nous chercherons une solution avec vous. Vous pouvez aussi introduire une réclamation auprès de l'Autorité de protection des données, Rue de la Presse 35, 1000 Bruxelles (autoriteprotectiondonnees.be)." },
        { t: "p", texte: "Dernière mise à jour : décembre 2026." },
      ],
    },
    nl: {
      soustitre: "Hoe we uw gegevens op deze website beschermen",
      blocs: [
        { t: "p", texte: "Op deze pagina leest u welke gegevens deze website verzamelt, waarom, hoe lang we ze bewaren en hoe u uw rechten kunt uitoefenen. Ze vult het medisch beroepsgeheim aan, dat voor het hele team geldt." },
        { t: "h2", texte: "Wie is verantwoordelijk voor uw gegevens?" },
        { t: "p", texte: "De vzw Maison Médicale Esseghem, Esseghemstraat 24, 1090 Jette, ondernemingsnummer 0425.402.012." },
        { t: "p", texte: "Contact voor gegevensbescherming: rgpd@mmesseghem.be. U kunt ook schrijven naar het postadres hierboven of het onthaal bellen op 02 424 25 40." },
        { t: "h2", texte: "Een website die u niet volgt" },
        { t: "liste", items: [
          "Geen reclame, geen knoppen van sociale netwerken die u zouden volgen.",
          "Een anonieme bezoekersmeting zonder cookies (Vercel Web Analytics) telt de bekeken pagina's, het land, het type toestel en de website waarvan u komt, om te weten welke pagina's nuttig zijn. Ze herkent u niet van het ene bezoek tot het andere en bewaart geen gegevens waarmee u geïdentificeerd kunt worden; het adres van persoonlijke links (toestemming, inschrijving) wordt nooit doorgegeven.",
          "Geen cookies voor bezoekers. Alleen teamleden die inloggen op de beheeromgeving krijgen cookies, die nodig zijn om in te loggen.",
          "Uw browser kan één kleine technische notitie bewaren: dat u een aankondigingsvenster al gezien hebt (bijvoorbeeld dat van de lancering van de website), zodat het niet opnieuw verschijnt. Ze bevat geen persoonsgegevens, wordt nooit naar iemand verstuurd en verdwijnt als u de websitegegevens in uw browser wist.",
          "De lettertypes worden samen met de website gehost: uw browser neemt geen contact op met Google of een andere dienst om ze te tonen.",
        ] },
        { t: "h2", texte: "Online geneesmiddelen aanvragen" },
        { t: "p", texte: "Gevraagde gegevens: naam, voornaam, geboortedatum, telefoon, gevraagde geneesmiddelen en, als u dat wenst, uw e-mailadres en uw arts. Deze gegevens kunnen over uw gezondheid gaan: we gaan er uiterst zorgvuldig mee om." },
        { t: "p", texte: "Waarom: alleen om uw voorschrift klaar te maken. Rechtsgrond: uw aanvraag, in het kader van uw zorg (artikelen 6.1.b en 9.2.h van de AVG), met de toestemming die u in het formulier geeft." },
        { t: "liste", items: [
          "Uw aanvraag wordt per e-mail verstuurd naar de mailbox van het onthaal voor voorschriften, die alleen de teamleden raadplegen die de voorschriften klaarmaken. Ze wordt uit die mailbox verwijderd zodra ze behandeld is, uiterlijk na 30 dagen.",
          "Een reservekopie wordt 30 dagen veilig bewaard, om een aanvraag terug te vinden als een e-mail verloren gaat, en daarna automatisch gewist. Alleen de beheerder van de website kan ze inkijken. Ze wordt nooit opgenomen in de back-ups van de website.",
          "Als u uw e-mailadres opgeeft, krijgt u een ontvangstbevestiging, zonder uw naam of uw geneesmiddelen.",
          "Om misbruik tegen te gaan, telt de website de aanvragen vanaf hetzelfde toestel (IP-adres). Die informatie blijft hoogstens een uur in het geheugen en wordt niet opgeslagen.",
        ] },
        { t: "h2", texte: "Inschrijvingen voor activiteiten" },
        { t: "p", texte: "Voor sommige activiteiten van de planning kunt u zich online inschrijven. Gevraagde gegevens: voornaam, naam en telefoonnummer van de persoon die deelneemt en, als u dat wilt, een e-mailadres. We bewaren ook de taal van de inschrijving, om u in uw taal te schrijven." },
        { t: "p", texte: "Waarom: alleen om de activiteit te organiseren (deelnemerslijst, wachtlijst, u verwittigen bij een wijziging). Rechtsgrond: uw toestemming, gegeven door het vakje in het formulier aan te vinken (artikelen 6.1.a en, als de activiteit met gezondheid te maken heeft, 9.2.a van de AVG)." },
        { t: "liste", items: [
          "Alleen het team van het wijkgezondheidscentrum ziet de inschrijvingen. De persoon die de activiteit organiseert, kan bij elke in- of uitschrijving een e-mail krijgen met de naam van de persoon.",
          "Als u uw e-mailadres geeft, krijgt u een bevestiging met een link om te annuleren. Komt er een plaats vrij terwijl u op de wachtlijst staat, dan krijgt u een e-mail om ze te bevestigen.",
          "Inschrijvingen worden automatisch gewist 30 dagen na de sessie (of na de laatste sessie voor een activiteit met meerdere sessies), en 30 dagen na een annulering.",
          "U kunt op elk moment annuleren met de link uit de e-mail of via het onthaal: uw toestemming wordt dan ingetrokken.",
        ] },
        { t: "h2", texte: "« Ik kom »" },
        { t: "p", texte: "Voor sommige activiteiten zonder online inschrijving kunt u gewoon laten weten dat u van plan bent naar een sessie te komen, zonder verplichting. Gevraagde gegevens: uw voornaam en, als u dat wilt, een telefoonnummer of e-mailadres, alleen om u te verwittigen als de sessie wordt geannuleerd. Waarom: de activiteit voorbereiden (aantal deelnemers). Rechtsgrond: uw toestemming, gegeven door het vakje aan te vinken. Alleen het team van het wijkgezondheidscentrum ziet deze gegevens; de organisator van de activiteit kan een e-mail met uw voornaam ontvangen. Ze worden 30 dagen na de sessie automatisch gewist. U kunt op elk moment vragen om ze te wissen bij het onthaal." },
        { t: "h2", texte: "De nieuwsbrief" },
        { t: "p", texte: "Als u ingeschreven bent op onze nieuwsbrief, bewaren we uw e-mailadres en uw taal, alleen om u de nieuwsbrief te sturen. Elke nieuwsbrief bevat een link om u met één klik uit te schrijven; uw adres wordt dan van de lijst gehaald." },
        { t: "p", texte: "Als u zich via de website inschrijft, krijgt u eerst een e-mail om uw inschrijving te bevestigen: zonder bevestiging wordt uw adres nergens toegevoegd, en de website zelf bewaart het niet." },
        { t: "h2", texte: "De teamleden" },
        { t: "p", texte: "De website stelt het team voor (teampagina, pagina's van de diensten, activiteitenplanning en nieuwsbrief). Voor elk teamlid houden we een fiche bij: de naam die de persoon kiest, de functie en de dienst, en de foto alleen als de persoon daarvoor toestemming heeft gegeven. De volledige naam en het professionele e-mailadres dienen alleen om die toestemming te vragen en worden nooit getoond." },
        { t: "liste", items: [
          "Rechtsgrond: de toestemming van de persoon, schriftelijk gegeven via een persoonlijke link die per e-mail wordt verstuurd. We bewaren een spoor van het antwoord (datum, uur, aanvaarde tekst). De toestemming kan op elk moment met dezelfde link worden ingetrokken: de foto wordt dan van de website gehaald.",
          "Zonder toestemming toont de website de initialen.",
          "Na een vertrek wordt de foto van de website gehaald en 30 dagen later gewist; de volledige fiche wordt een jaar na het vertrek gewist.",
          "De teamleden die de inhoud beheren, loggen in op de beheeromgeving met hun e-mailadres en een code op hun telefoon. Hun handelingen worden in een logboek bijgehouden, voor de veiligheid van de website.",
        ] },
        { t: "h2", texte: "De back-ups" },
        { t: "p", texte: "Om bij een storing alles te kunnen herstellen, wordt de inhoud van de beheeromgeving (planning en inschrijvingen voor activiteiten, nieuwsbrieven, fiches van het team, accounts) elke nacht geback-upt. De back-ups zijn versleuteld: alleen het wijkgezondheidscentrum kan ze openen. Ze worden bewaard bij GitHub en op de computerapparatuur van het wijkgezondheidscentrum. Elke back-up wordt na 30 dagen automatisch gewist, behalve één per maand, die een jaar wordt bewaard. Ze dienen uitsluitend om de website na een storing te herstellen. Aanvragen voor geneesmiddelen zitten er nooit in." },
        { t: "h2", texte: "Onze dienstverleners" },
        { t: "p", texte: "Om de website te laten werken, doen we een beroep op dienstverleners die de gegevens voor ons verwerken, volgens onze instructies, en ze niet voor zichzelf mogen gebruiken:" },
        { t: "liste", items: [
          "Vercel: hosting van de website (servers in Frankfurt, Duitsland) en anonieme bezoekersmeting;",
          "Supabase: databank van de beheeromgeving, inschrijvingen voor activiteiten, foto's van het team en reservekopie (servers in Europa);",
          "GitHub: code van de website en versleutelde back-ups;",
          "Mailjet: verzending van de e-mails van de website en van de nieuwsbrief (servers in Europa);",
          "DeepL: automatische vertaling van de teksten die het team publiceert (nieuwsbrief, planning, waarschuwingsbanner, aankondigingen), nagelezen vóór publicatie (Duits bedrijf);",
          "Microsoft 365: e-mail van het wijkgezondheidscentrum.",
        ] },
        { t: "p", texte: "Vercel, Supabase, GitHub en Microsoft zijn Amerikaanse bedrijven. De gegevens van de website worden in Europa gehost, maar deze bedrijven kunnen er van buiten de Europese Unie toegang toe hebben, bijvoorbeeld voor onderhoud. Die doorgiften zijn omkaderd door de waarborgen van de AVG, vastgelegd in onze contracten met hen (EU-VS-kader voor gegevensbescherming of modelcontractbepalingen van de Europese Commissie)." },
        { t: "h2", texte: "Uw rechten" },
        { t: "p", texte: "U kunt vragen om uw gegevens in te kijken, ze te laten verbeteren of wissen, het gebruik ervan te beperken, u ertegen te verzetten, ze in een gangbaar formaat te ontvangen, of uw toestemming op elk moment intrekken. Schrijf naar rgpd@mmesseghem.be of naar het postadres van het wijkgezondheidscentrum. We antwoorden binnen een maand. Om uw gegevens te beschermen, kunnen we u vragen uw identiteit aan te tonen." },
        { t: "encadre", titre: "Een klacht?", texte: "Vindt u dat uw gegevens niet gerespecteerd worden, neem dan eerst contact met ons op: we zoeken samen met u een oplossing. U kunt ook een klacht indienen bij de Gegevensbeschermingsautoriteit, Drukpersstraat 35, 1000 Brussel (gegevensbeschermingsautoriteit.be)." },
        { t: "p", texte: "Laatst bijgewerkt: december 2026." },
      ],
    },
    en: {
      soustitre: "How we protect your data on this website",
      blocs: [
        { t: "p", texte: "This page explains what data this website collects, why, how long we keep it and how to exercise your rights. It adds to medical confidentiality, which applies to the whole team." },
        { t: "h2", texte: "Who is responsible for your data?" },
        { t: "p", texte: "Maison Médicale Esseghem ASBL (non-profit), Rue Esseghem 24, 1090 Jette, company number 0425.402.012." },
        { t: "p", texte: "Data protection contact: rgpd@mmesseghem.be. You can also write to the postal address above or call reception on 02 424 25 40." },
        { t: "h2", texte: "A website that does not track you" },
        { t: "liste", items: [
          "No advertising, no social media buttons that would track you.",
          "Anonymous, cookie-free audience measurement (Vercel Web Analytics) counts the pages viewed, the country, the type of device and the website you came from, so that we know which pages are useful. It does not recognise you from one visit to the next and keeps no data that could identify you; the address of personal links (consent, registration) is never sent.",
          "No cookies for visitors. Only team members who log in to the administration area receive cookies, which are needed for them to log in.",
          "Your browser may keep one small technical note: that you have already seen an announcement window (for example the one for the website launch), so that it is not shown again. It contains no personal data, is never sent to anyone, and disappears if you clear the site's data in your browser.",
          "Fonts are hosted with the website: your browser does not contact Google or any other service to display them.",
        ] },
        { t: "h2", texte: "Online medication requests" },
        { t: "p", texte: "Data requested: surname, first name, date of birth, phone number, the medication requested and, if you wish, your email address and your doctor. This information may relate to your health: it is handled with the greatest care." },
        { t: "p", texte: "Why: only to prepare your prescription. Legal basis: your request, as part of your care (Articles 6(1)(b) and 9(2)(h) GDPR), with the consent you give in the form." },
        { t: "liste", items: [
          "Your request is emailed to the reception mailbox reserved for prescriptions, which only the team members who prepare prescriptions can read. It is deleted from that mailbox as soon as it has been handled, and after 30 days at the latest.",
          "A backup copy is kept securely for 30 days, in case an email gets lost, and then deleted automatically. Only the website administrator can see it. It is never included in the website backups.",
          "If you give your email address, you receive an acknowledgement that does not include your name or your medication.",
          "To block abuse, the website counts requests coming from the same device (IP address). This information stays in memory for one hour at most and is not stored.",
        ] },
        { t: "h2", texte: "Registering for activities" },
        { t: "p", texte: "For some activities in the schedule, you can register online. Data requested: first name, last name and phone number of the person taking part and, if you wish, an email address. We also keep the language of the registration, so we can write to you in your language." },
        { t: "p", texte: "Why: only to organise the activity (list of participants, waiting list, letting you know about changes). Legal basis: your consent, given by ticking the box in the form (Articles 6.1.a and, if the activity relates to health, 9.2.a of the GDPR)." },
        { t: "liste", items: [
          "Only the health centre team can see registrations. The person organising the activity may receive an email for each registration or cancellation, with the person's name.",
          "If you give your email address, you receive a confirmation with a link to cancel. If a place becomes free while you are on the waiting list, you receive an email to confirm it.",
          "Registrations are deleted automatically 30 days after the session (or after the last session for an activity with several sessions), and 30 days after a cancellation.",
          "You can cancel at any time with the link in the email or at reception: your consent is then withdrawn.",
        ] },
        { t: "h2", texte: "“I plan to come”" },
        { t: "p", texte: "For some activities without online registration, you can simply let us know that you plan to come to a session, with no obligation. Information requested: your first name and, if you wish, a phone number or e-mail address, only to let you know if the session is cancelled. Why: to plan the activity (number of people). Legal basis: your consent, given by ticking the box. Only the health centre team can see this information; the person organising the activity may receive an e-mail with your first name. It is deleted automatically 30 days after the session. You can ask reception to delete it at any time." },
        { t: "h2", texte: "The newsletter" },
        { t: "p", texte: "If you subscribe to our newsletter, we keep your email address and your language, only to send it to you. Every newsletter has a link to unsubscribe in one click; your address is then removed from the list." },
        { t: "p", texte: "If you subscribe on the website, you first receive an email to confirm your subscription: without confirmation, your address is not added anywhere, and the website itself does not keep it." },
        { t: "h2", texte: "Team members" },
        { t: "p", texte: "The website presents the team (team page, department pages, activity schedule and newsletter). For each team member, we keep a profile: the name they choose, their role and department, and their photo only if they have agreed. Their full name and work email address are used only to ask for that agreement and are never displayed." },
        { t: "liste", items: [
          "Legal basis: the person's consent, given in writing through a personal link sent by email. We keep a record of the answer (date, time, text accepted). Consent can be withdrawn at any time with the same link: the photo is then removed from the website.",
          "Without consent, the website shows initials.",
          "When someone leaves, their photo is removed from the website and deleted 30 days later; the whole profile is deleted one year after they leave.",
          "Team members who manage content log in to the administration area with their email address and a code on their phone. Their actions are recorded in a log, for the website's security.",
        ] },
        { t: "h2", texte: "Backups" },
        { t: "p", texte: "So that everything can be recovered after a failure, the content of the administration area (schedule and activity registrations, newsletters, team profiles, accounts) is backed up every night. Backups are encrypted: only the health centre can open them. They are stored with GitHub and on the health centre's own IT equipment. Each backup is deleted automatically after 30 days, except one per month, which is kept for a year. They are used only to restore the website after a failure. Medication requests are never included." },
        { t: "h2", texte: "Our service providers" },
        { t: "p", texte: "To run the website, we use service providers who process data on our behalf, following our instructions, and may not use it for their own purposes:" },
        { t: "liste", items: [
          "Vercel: website hosting (servers in Frankfurt, Germany) and anonymous audience measurement;",
          "Supabase: database for the administration area, activity registrations, team photos and the backup copy (servers in Europe);",
          "GitHub: the website's code and encrypted backups;",
          "Mailjet: sending the website's emails and the newsletter (servers in Europe);",
          "DeepL: automatic translation of the texts published by the team (newsletter, activities, alert banner, announcements), reviewed before publication (German company);",
          "Microsoft 365: the health centre's email.",
        ] },
        { t: "p", texte: "Vercel, Supabase, GitHub and Microsoft are American companies. The website's data is hosted in Europe, but these companies may access it from outside the European Union, for example for maintenance. These transfers are covered by the GDPR safeguards set out in our contracts with them (EU–US Data Privacy Framework or the European Commission's standard contractual clauses)." },
        { t: "h2", texte: "Your rights" },
        { t: "p", texte: "You can ask to see your data, to have it corrected or deleted, to restrict its use, to object to it, to receive it in a common format, or withdraw your consent at any time. Write to rgpd@mmesseghem.be or to the health centre's postal address. We reply within one month. To protect your data, we may ask you to prove your identity." },
        { t: "encadre", titre: "A complaint?", texte: "If you feel your data is not being respected, please contact us first: we will look for a solution with you. You can also lodge a complaint with the Belgian Data Protection Authority, Rue de la Presse 35, 1000 Brussels (dataprotectionauthority.be)." },
        { t: "p", texte: "Last updated: December 2026." },
      ],
    },
  },
};
