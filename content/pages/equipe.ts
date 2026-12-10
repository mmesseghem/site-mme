// Pages des pôles de l'équipe. Contenu repris de l'ancien site (export WordPress du 4/11/2026),
// nettoyé (liens piratés retirés), mis à jour et traduit.
// Les noms du personnel ne sont pas repris de l'ancien site : ceux affichés ont été donnés par l'équipe (2/12/2026).
import type { PageTraduite } from "./types";

const photoComptoir = { src: "/images/photos/accueil-comptoir.jpg", largeur: 1024, hauteur: 683 };
const photoKine = { src: "/images/photos/kine-plateau.jpg", largeur: 1024, hauteur: 683 };

const photoLogopedie = { src: "/images/photos/logopedie.jpg", largeur: 600, hauteur: 600, petite: true as const };
const photoPsychologue = { src: "/images/photos/psychologue.jpg", largeur: 600, hauteur: 600, petite: true as const };
const photoErgotherapie = { src: "/images/photos/equipe-severine.jpg", largeur: 600, hauteur: 600, petite: true as const, mini: true as const }; // un peu plus petite (demande de Séverine, 7/12)

export const pagesEquipe: Record<string, PageTraduite> = {
  "equipe/accueil": {
    fr: {
      soustitre: "Votre premier contact avec la maison médicale",
      blocs: [
        { t: "photo", alt: "Le comptoir d'accueil de la maison médicale", ...photoComptoir, petite: true },
        { t: "p", texte: "Notre équipe est composée de Sabine, Valérie, Estelle, Astrid, Nancy, Rachel et Baptiste." },
        { t: "p", texte: "L'accueillant(e) est souvent la première personne que vous rencontrez en poussant la porte de notre maison médicale." },
        { t: "p", texte: "Nous assurons la gestion des rendez-vous, et nous facilitons la communication avec les différents membres de l'équipe." },
        { t: "p", texte: "À votre écoute, nous vous accueillons avec bienveillance, répondons à vos questions et vous orientons dans vos démarches afin de faciliter votre parcours de soins." },
        { t: "p", texte: "L'accueil est joignable du lundi au vendredi, de 8 h à 19 h, au 02 424 25 40." },
        { t: "p", texte: "Pour toute demande de renseignement ou d'accompagnement, n'hésitez pas à nous contacter. Nous sommes là pour vous aider." },
        { t: "lien", texte: "Nous contacter", href: "/contact" },
      ],
    },
    nl: {
      soustitre: "Uw eerste contact met het wijkgezondheidscentrum",
      blocs: [
        { t: "photo", alt: "De onthaalbalie van het wijkgezondheidscentrum", ...photoComptoir, petite: true },
        { t: "p", texte: "Ons team bestaat uit Sabine, Valérie, Estelle, Astrid, Nancy, Rachel en Baptiste." },
        { t: "p", texte: "De onthaalmedewerker is vaak de eerste persoon die u ontmoet wanneer u de deur van ons wijkgezondheidscentrum binnenstapt." },
        { t: "p", texte: "Wij beheren de afspraken en vergemakkelijken de communicatie met de verschillende teamleden." },
        { t: "p", texte: "Wij luisteren naar u, ontvangen u met zorg, beantwoorden uw vragen en wijzen u de weg in uw stappen, om uw zorgtraject te vergemakkelijken." },
        { t: "p", texte: "Het onthaal is bereikbaar van maandag tot vrijdag, van 8 tot 19 uur, op 02 424 25 40." },
        { t: "p", texte: "Voor elke vraag om informatie of begeleiding kunt u gerust contact met ons opnemen. Wij zijn er om u te helpen." },
        { t: "lien", texte: "Contacteer ons", href: "/contact" },
      ],
    },
    en: {
      soustitre: "Your first point of contact with the health centre",
      blocs: [
        { t: "photo", alt: "The reception desk of the health centre", ...photoComptoir, petite: true },
        { t: "p", texte: "Our team is made up of Sabine, Valérie, Estelle, Astrid, Nancy, Rachel and Baptiste." },
        { t: "p", texte: "The receptionist is often the first person you meet when you walk through the door of our health centre." },
        { t: "p", texte: "We manage appointments and make communication with the different members of the team easier." },
        { t: "p", texte: "We listen to you, welcome you with kindness, answer your questions and guide you through your formalities to make your care pathway easier." },
        { t: "p", texte: "Reception is open Monday to Friday, from 8 am to 7 pm, on 02 424 25 40." },
        { t: "p", texte: "For any request for information or support, do not hesitate to contact us. We are here to help." },
        { t: "lien", texte: "Contact us", href: "/contact" },
      ],
    },
  },

  "equipe/medecine-generale": {
    fr: {
      soustitre: "Nos médecins généralistes à votre disposition",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-magali.jpg", alt: "Portrait d'un médecin de la maison médicale", nom: "Dr Magali Noki", role: "Médecin généraliste" },
            { src: "/images/photos/equipe-joseph.jpg", alt: "Portrait d'un médecin de la maison médicale", nom: "Dr Joseph Legros", role: "Médecin généraliste" },
            { initiales: "DK", nom: "Dr Doris Kabore", role: "Médecin généraliste" },
            { initiales: "VD", nom: "Dr Victoria Daudre-Vignier", role: "Médecin généraliste" },
            { initiales: "EN", nom: "Dr Elodie Nkiemene", role: "Médecin assistante" },
          ],
        },
        { t: "p", texte: "Le pôle médical réunit des médecins généralistes et des médecins en spécialisation de médecine générale, en stage pour un à deux ans." },
        { t: "p", texte: "L'équipe : les docteurs Magali Noki, Joseph Legros, Doris Kabore et Victoria Daudre-Vignier, médecins généralistes, et le docteur Elodie Nkiemene, médecin assistante en médecine générale." },
        { t: "h2", texte: "Rendez-vous et visites à domicile" },
        { t: "p", texte: "Les médecins consultent sur rendez-vous et se rendent à domicile pour les patients qui ne peuvent pas se déplacer. Les rendez-vous se prennent à l'accueil, sur place ou par téléphone." },
        { t: "p", texte: "Chaque médecin dispose aussi d'un moment dans la journée pour répondre aux appels téléphoniques." },
        { t: "encadre", titre: "Annuler un rendez-vous", texte: "Si vous ne pouvez pas venir, prévenez-nous le plus tôt possible : au moins 3 heures avant le rendez-vous chez le médecin ou l'infirmière, et au moins 24 heures avant chez le kinésithérapeute, la logopède, la psychologue ou l'assistante sociale. Un rendez-vous manqué prive une autre personne d'une consultation : merci pour votre collaboration." },
        { t: "h2", texte: "Traitements chroniques" },
        { t: "p", texte: "Pour renouveler un traitement chronique, faites votre demande à l'accueil ou en ligne : le médecin prépare l'ordonnance dans les 72 heures." },
        { t: "lien", texte: "Demander un médicament", href: "/pratique/demande-medicaments" },
        { t: "h2", texte: "Un travail d'équipe" },
        { t: "p", texte: "Les médecins partagent un dossier informatisé commun pour chaque patient et travaillent en étroite collaboration avec toute l'équipe. Des consultations conjointes peuvent être organisées (par exemple médecin et kiné, ou médecin et psychologue) et, pour les situations complexes, des réunions avec tous les intervenants concernés." },
      ],
    },
    nl: {
      soustitre: "Onze huisartsen staan voor u klaar",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-magali.jpg", alt: "Portret van een arts van het wijkgezondheidscentrum", nom: "Dr Magali Noki", role: "Huisarts" },
            { src: "/images/photos/equipe-joseph.jpg", alt: "Portret van een arts van het wijkgezondheidscentrum", nom: "Dr Joseph Legros", role: "Huisarts" },
            { initiales: "DK", nom: "Dr Doris Kabore", role: "Huisarts" },
            { initiales: "VD", nom: "Dr Victoria Daudre-Vignier", role: "Huisarts" },
            { initiales: "EN", nom: "Dr Elodie Nkiemene", role: "Huisarts in opleiding" },
          ],
        },
        { t: "p", texte: "Het artsenteam bestaat uit huisartsen en artsen in opleiding tot huisarts, die hier één tot twee jaar stage lopen." },
        { t: "p", texte: "Het team: dokter Magali Noki, dokter Joseph Legros, dokter Doris Kabore en dokter Victoria Daudre-Vignier, huisartsen, en dokter Elodie Nkiemene, arts in opleiding tot huisarts." },
        { t: "h2", texte: "Afspraken en huisbezoeken" },
        { t: "p", texte: "De artsen werken op afspraak en gaan op huisbezoek bij patiënten die zich niet kunnen verplaatsen. U maakt een afspraak aan het onthaal, ter plaatse of telefonisch." },
        { t: "p", texte: "Elke arts heeft ook een moment per dag om telefonische oproepen te beantwoorden." },
        { t: "encadre", titre: "Een afspraak annuleren", texte: "Kunt u niet komen, verwittig ons dan zo snel mogelijk: minstens 3 uur voor de afspraak bij de arts of de verpleegkundige, en minstens 24 uur voor de afspraak bij de kinesitherapeut, de logopediste, de psycholoog of de maatschappelijk assistent. Een gemiste afspraak ontneemt iemand anders een consultatie: bedankt voor uw medewerking." },
        { t: "h2", texte: "Chronische behandelingen" },
        { t: "p", texte: "Voor de hernieuwing van een chronische behandeling vraagt u het voorschrift aan bij het onthaal of online: de arts maakt het binnen 72 uur klaar." },
        { t: "lien", texte: "Geneesmiddel aanvragen", href: "/pratique/demande-medicaments" },
        { t: "h2", texte: "Teamwerk" },
        { t: "p", texte: "De artsen delen voor elke patiënt een gemeenschappelijk elektronisch dossier en werken nauw samen met het hele team. Gezamenlijke consultaties zijn mogelijk (bijvoorbeeld arts en kinesitherapeut, of arts en psycholoog) en voor complexe situaties kan een overleg met alle betrokken zorgverleners worden georganiseerd." },
      ],
    },
    en: {
      soustitre: "Our general practitioners are here for you",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-magali.jpg", alt: "Portrait of a doctor at the health centre", nom: "Dr Magali Noki", role: "General practitioner" },
            { src: "/images/photos/equipe-joseph.jpg", alt: "Portrait of a doctor at the health centre", nom: "Dr Joseph Legros", role: "General practitioner" },
            { initiales: "DK", nom: "Dr Doris Kabore", role: "General practitioner" },
            { initiales: "VD", nom: "Dr Victoria Daudre-Vignier", role: "General practitioner" },
            { initiales: "EN", nom: "Dr Elodie Nkiemene", role: "GP trainee" },
          ],
        },
        { t: "p", texte: "The medical team brings together general practitioners and doctors training to become GPs, who spend one to two years with us." },
        { t: "p", texte: "The team: Dr Magali Noki, Dr Joseph Legros, Dr Doris Kabore and Dr Victoria Daudre-Vignier, general practitioners, and Dr Elodie Nkiemene, GP trainee." },
        { t: "h2", texte: "Appointments and home visits" },
        { t: "p", texte: "The doctors see patients by appointment and visit patients at home if they cannot travel. Appointments can be made at reception, in person or by phone." },
        { t: "p", texte: "Each doctor also has time set aside every day to answer phone calls." },
        { t: "encadre", titre: "Cancelling an appointment", texte: "If you cannot come, please let us know as early as possible: at least 3 hours before an appointment with a doctor or nurse, and at least 24 hours before an appointment with the physiotherapist, speech therapist, psychologist or social worker. A missed appointment means someone else misses out on a consultation: thank you for your cooperation." },
        { t: "h2", texte: "Ongoing treatments" },
        { t: "p", texte: "To renew an ongoing treatment, ask at reception or online: the doctor will prepare the prescription within 72 hours." },
        { t: "lien", texte: "Request medication", href: "/pratique/demande-medicaments" },
        { t: "h2", texte: "Teamwork" },
        { t: "p", texte: "The doctors share a common electronic record for each patient and work closely with the whole team. Joint consultations can be arranged (for example doctor and physiotherapist, or doctor and psychologist) and, for complex situations, meetings with everyone involved." },
      ],
    },
  },

  // Texte rédigé par l'équipe kiné (document « Site internet MME », novembre 2026).
  "equipe/kinesitherapie": {
    fr: {
      soustitre: "La thérapie par le mouvement",
      blocs: [
        { t: "photo", alt: "Le plateau de kinésithérapie", ...photoKine },
        { t: "p", texte: "La kinésithérapie accompagne les personnes dans la récupération de leurs capacités physiques et fonctionnelles." },
        { t: "p", texte: "À la Maison Médicale Esseghem, notre équipe de cinq kinésithérapeutes prend en charge différentes pathologies à l'aide de techniques manuelles, d'exercices spécifiques et de mouvements thérapeutiques. Outre les pathologies musculosquelettiques courantes, l'équipe prend également en charge les vertiges positionnels paroxystiques bénins (VPPB) et les troubles de l'articulation temporo-mandibulaire (ATM)." },
        { t: "p", texte: "La prise en charge peut comprendre des exercices à réaliser à domicile. Votre participation est essentielle : la régularité et l'implication dans le traitement contribuent à son efficacité." },
        { t: "p", texte: "L'équipe : Harry, Laure, Ambre, Martin et Michaël." },
        { t: "h2", texte: "Une prescription pour commencer" },
        { t: "p", texte: "Les soins de kinésithérapie se font sur prescription médicale. Toute prescription doit obligatoirement être remise à l'accueil de la maison médicale, y compris lorsque les soins doivent être réalisés à l'extérieur." },
        { t: "p", texte: "L'accueil enregistre chaque demande et l'inscrit sur la liste d'attente, dans l'ordre de son arrivée. Les kinésithérapeutes prennent ensuite les prescriptions dans cet ordre : lorsqu'une place se libère dans leur agenda, ils contactent le patient pour lui proposer un rendez-vous. Ils peuvent aussi contacter un patient lorsqu'une demande particulière nécessite une réponse spécifique." },
        { t: "h2", texte: "Lorsque les soins doivent être réalisés à l'extérieur" },
        { t: "p", texte: "En fonction des possibilités de l'équipe et du délai d'attente, certaines prises en charge peuvent être externalisées : les séances sont alors réalisées auprès d'un kinésithérapeute extérieur à la maison médicale. La maison médicale rembourse ces séances au tarif conventionné en vigueur, selon les modalités applicables." },
        { t: "encadre", titre: "Autorisation écrite obligatoire", texte: "Cette externalisation nécessite obligatoirement une autorisation écrite préalable de la maison médicale, à recevoir avant de commencer vos séances à l'extérieur. Un patient qui prendrait directement rendez-vous dans une autre structure, sans cette autorisation écrite, ne pourra pas être remboursé par la maison médicale." },
        { t: "h2", texte: "Certaines spécialités sont externalisées" },
        { t: "p", texte: "Toutes les spécialités de kinésithérapie ne sont pas proposées au sein de notre équipe. C'est notamment le cas de la périnéologie et de la psychomotricité, qui sont systématiquement externalisées. Même pour ces prises en charge, la prescription doit d'abord être remise à l'accueil, qui enregistre la demande et organise l'externalisation. Une autorisation écrite vous est remise avant le début des séances." },
        { t: "h2", texte: "Comment procéder ?" },
        {
          t: "etapes",
          items: [
            "Déposez votre prescription à l'accueil de la maison médicale, quelle que soit la spécialité concernée ou le lieu où les soins devront être réalisés.",
            "L'accueil vous informe de la procédure à suivre et enregistre votre demande.",
            "Si les soins doivent être réalisés à l'extérieur, attendez d'avoir reçu l'autorisation écrite de la maison médicale avant de prendre rendez-vous et de commencer les séances.",
          ],
        },
        { t: "h2", texte: "Une question concernant votre prise en charge ?" },
        { t: "p", texte: "Pour toute question sur une prescription, une prise de rendez-vous, une modification ou une annulation, contactez l'accueil au 02 424 25 40. L'accueil gère les demandes de kinésithérapie et les externalisations." },
        { t: "encadre", titre: "À retenir", texte: "Toutes les prescriptions de kinésithérapie passent par l'accueil de la maison médicale. Aucune séance réalisée à l'extérieur ne sera remboursée sans autorisation écrite préalable de la maison médicale." },
      ],
    },
    nl: {
      soustitre: "Therapie door beweging",
      blocs: [
        { t: "photo", alt: "De kinesitherapieruimte", ...photoKine },
        { t: "p", texte: "Kinesitherapie begeleidt mensen bij het herstel van hun lichamelijke en functionele mogelijkheden." },
        { t: "p", texte: "In Maison Médicale Esseghem behandelt ons team van vijf kinesitherapeuten diverse aandoeningen met manuele technieken, gerichte oefeningen en therapeutische bewegingen. Naast de gewone aandoeningen van spieren en gewrichten behandelt het team ook goedaardige paroxismale positieduizeligheid (BPPV) en kaakgewrichtsproblemen (temporomandibulair gewricht)." },
        { t: "p", texte: "De behandeling kan oefeningen thuis omvatten. Uw inzet is essentieel: regelmaat en betrokkenheid maken de behandeling doeltreffender." },
        { t: "p", texte: "Het team: Harry, Laure, Ambre, Martin en Michaël." },
        { t: "h2", texte: "Starten met een voorschrift" },
        { t: "p", texte: "Kinesitherapie gebeurt op medisch voorschrift. Elk voorschrift moet verplicht worden afgegeven aan het onthaal van het wijkgezondheidscentrum, ook als de behandeling elders moet gebeuren." },
        { t: "p", texte: "Het onthaal registreert elke aanvraag en zet ze op de wachtlijst, in volgorde van aankomst. De kinesitherapeuten nemen de voorschriften in die volgorde: zodra er een plaats vrijkomt in hun agenda, nemen ze contact op met de patiënt voor een afspraak. Ze kunnen ook contact opnemen als een specifieke aanvraag een apart antwoord vraagt." },
        { t: "h2", texte: "Als de behandeling elders moet gebeuren" },
        { t: "p", texte: "Afhankelijk van de mogelijkheden van het team en de wachttijd kunnen sommige behandelingen extern gebeuren: de sessies vinden dan plaats bij een kinesitherapeut buiten het wijkgezondheidscentrum. Het wijkgezondheidscentrum betaalt die sessies terug aan het geldende conventietarief, volgens de toepasselijke regels." },
        { t: "encadre", titre: "Schriftelijke toestemming verplicht", texte: "Externe behandeling vereist altijd een voorafgaande schriftelijke toestemming van het wijkgezondheidscentrum, die u moet ontvangen vóór u de sessies elders start. Een patiënt die zonder die toestemming rechtstreeks een afspraak maakt bij een andere zorgverlener, wordt niet terugbetaald door het wijkgezondheidscentrum." },
        { t: "h2", texte: "Sommige specialisaties gebeuren extern" },
        { t: "p", texte: "Niet alle specialisaties in kinesitherapie worden binnen ons team aangeboden. Dat is onder meer het geval voor bekkenbodemtherapie en psychomotoriek, die altijd extern gebeuren. Ook voor die behandelingen moet het voorschrift eerst aan het onthaal worden afgegeven, dat de aanvraag registreert en de externe behandeling regelt. U krijgt een schriftelijke toestemming vóór de start van de sessies." },
        { t: "h2", texte: "Hoe gaat u te werk?" },
        {
          t: "etapes",
          items: [
            "Geef uw voorschrift af aan het onthaal van het wijkgezondheidscentrum, ongeacht de specialisatie of de plaats van de behandeling.",
            "Het onthaal legt u de procedure uit en registreert uw aanvraag.",
            "Moet de behandeling elders gebeuren, wacht dan op de schriftelijke toestemming van het wijkgezondheidscentrum vóór u een afspraak maakt en de sessies start.",
          ],
        },
        { t: "h2", texte: "Een vraag over uw behandeling?" },
        { t: "p", texte: "Voor elke vraag over een voorschrift, een afspraak, een wijziging of een annulering neemt u contact op met het onthaal op 02 424 25 40. Het onthaal beheert de aanvragen voor kinesitherapie en de externe behandelingen." },
        { t: "encadre", titre: "Om te onthouden", texte: "Alle voorschriften voor kinesitherapie gaan via het onthaal van het wijkgezondheidscentrum. Geen enkele sessie elders wordt terugbetaald zonder voorafgaande schriftelijke toestemming van het wijkgezondheidscentrum." },
      ],
    },
    en: {
      soustitre: "Therapy through movement",
      blocs: [
        { t: "photo", alt: "The physiotherapy room", ...photoKine },
        { t: "p", texte: "Physiotherapy helps people recover their physical and functional abilities." },
        { t: "p", texte: "At Maison Médicale Esseghem, our team of five physiotherapists treats a range of conditions using manual techniques, specific exercises and therapeutic movement. As well as common musculoskeletal problems, the team also treats benign paroxysmal positional vertigo (BPPV) and temporomandibular joint (jaw) disorders." },
        { t: "p", texte: "Treatment may include exercises to do at home. Your involvement is essential: doing them regularly and engaging with the treatment helps it work." },
        { t: "p", texte: "The team: Harry, Laure, Ambre, Martin and Michaël." },
        { t: "h2", texte: "Starting with a prescription" },
        { t: "p", texte: "Physiotherapy is provided on medical prescription. Every prescription must be handed in at the health centre's reception, even when the treatment is to take place elsewhere." },
        { t: "p", texte: "Reception records each request and adds it to the waiting list, in order of arrival. The physiotherapists then take prescriptions in that order: when a slot becomes available, they contact the patient to offer an appointment. They may also contact a patient when a particular request needs a specific answer." },
        { t: "h2", texte: "When treatment takes place elsewhere" },
        { t: "p", texte: "Depending on the team's capacity and the waiting time, some treatments may be outsourced: sessions then take place with a physiotherapist outside the health centre. The health centre reimburses these sessions at the current agreed rate, under the applicable conditions." },
        { t: "encadre", titre: "Written authorisation required", texte: "Treatment elsewhere always requires prior written authorisation from the health centre, which you must receive before starting your sessions. A patient who books directly with another practice without this written authorisation will not be reimbursed by the health centre." },
        { t: "h2", texte: "Some specialities are always outsourced" },
        { t: "p", texte: "Not all physiotherapy specialities are offered by our team. This is the case for pelvic floor therapy and psychomotor therapy, which are always outsourced. Even for these treatments, the prescription must first be handed in at reception, which records the request and arranges the outside treatment. You will receive a written authorisation before your sessions start." },
        { t: "h2", texte: "What to do" },
        {
          t: "etapes",
          items: [
            "Hand in your prescription at the health centre's reception, whatever the speciality or wherever the treatment will take place.",
            "Reception explains the procedure and records your request.",
            "If treatment is to take place elsewhere, wait until you have received the health centre's written authorisation before booking and starting your sessions.",
          ],
        },
        { t: "h2", texte: "A question about your treatment?" },
        { t: "p", texte: "For any question about a prescription, an appointment, a change or a cancellation, contact reception on 02 424 25 40. Reception manages physiotherapy requests and outside treatments." },
        { t: "encadre", titre: "Key points", texte: "All physiotherapy prescriptions go through the health centre's reception. No session carried out elsewhere will be reimbursed without the health centre's prior written authorisation." },
      ],
    },
  },

  "equipe/pole-infirmier": {
    fr: {
      soustitre: "Soins au dispensaire et à domicile",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-marie-helene.jpg", alt: "Portrait d'une infirmière de la maison médicale", nom: "Marie-Hélène", role: "Infirmière" },
            { src: "/images/photos/equipe-elise.jpg", alt: "Portrait d'une infirmière de la maison médicale", nom: "Élise", role: "Infirmière" },
            { initiales: "J", nom: "Joséphine", role: "Infirmière" },
          ],
        },
        { t: "p", texte: "Notre mission est de prendre en charge le patient dans sa globalité. Son bien-être est notre priorité : nous travaillons avec empathie, dans un but thérapeutique positif." },
        { t: "p", texte: "Nous sommes à l'écoute des patients et de leur entourage pour mettre en place les aides techniques et matérielles qui facilitent le maintien et le confort à domicile." },
        { t: "h2", texte: "Au dispensaire, sur rendez-vous" },
        { t: "p", texte: "Vous pouvez prendre rendez-vous pour une prise de sang, un vaccin, une injection, des soins de plaies simples ou complexes, ou simplement pour un avis." },
        {
          t: "liste",
          items: [
            "Lundi : 8 h – 10 h et 14 h – 15 h 30",
            "Mardi : 8 h – 12 h et 16 h – 17 h 45",
            "Mercredi : 14 h – 15 h 30",
            "Jeudi : 8 h – 12 h et 14 h – 17 h 45",
            "Vendredi : 14 h – 15 h 30",
          ],
        },
        { t: "encadre", titre: "À apporter", texte: "Pour chaque demande de soins au dispensaire (injection, soins de plaie, retrait d'un bouchon d'oreille…) : une prescription médicale. Pour une prise de sang : la demande du médecin et une vignette de mutuelle. Pour des soins de plaie : votre propre matériel de soins (crèmes…) et de fixation (sparadrap, bandes…)." },
        { t: "h2", texte: "Soins à domicile" },
        { t: "p", texte: "Les soins à domicile doivent être prescrits par un médecin. Les infirmières prennent contact avec la personne concernée ou un proche pour fixer un premier rendez-vous et évaluer la situation." },
        { t: "p", texte: "La fréquence et les horaires de passage sont fixés par les infirmières selon le planning et les besoins du soin : jusqu'à deux ou trois passages par jour si nécessaire." },
      ],
    },
    nl: {
      soustitre: "Zorg in de verpleegpost en aan huis",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-marie-helene.jpg", alt: "Portret van een verpleegkundige van het wijkgezondheidscentrum", nom: "Marie-Hélène", role: "Verpleegkundige" },
            { src: "/images/photos/equipe-elise.jpg", alt: "Portret van een verpleegkundige van het wijkgezondheidscentrum", nom: "Élise", role: "Verpleegkundige" },
            { initiales: "J", nom: "Joséphine", role: "Verpleegkundige" },
          ],
        },
        { t: "p", texte: "Onze opdracht is de patiënt in zijn geheel te verzorgen. Zijn welzijn staat voorop: we werken met empathie en met een positief therapeutisch doel." },
        { t: "p", texte: "We luisteren naar de patiënten en hun omgeving om de technische en materiële hulp te regelen die het verblijf en het comfort thuis vergemakkelijken." },
        { t: "h2", texte: "In de verpleegpost, op afspraak" },
        { t: "p", texte: "U kunt een afspraak maken voor een bloedafname, een vaccin, een inspuiting, eenvoudige of complexe wondzorg, of gewoon voor advies." },
        {
          t: "liste",
          items: [
            "Maandag: 8 – 10 uur en 14 – 15.30 uur",
            "Dinsdag: 8 – 12 uur en 16 – 17.45 uur",
            "Woensdag: 14 – 15.30 uur",
            "Donderdag: 8 – 12 uur en 14 – 17.45 uur",
            "Vrijdag: 14 – 15.30 uur",
          ],
        },
        { t: "encadre", titre: "Mee te brengen", texte: "Voor elke zorgaanvraag in de verpleegpost (inspuiting, wondzorg, verwijderen van een oorprop…): een medisch voorschrift. Voor een bloedafname: het aanvraagformulier van de arts en een klever van het ziekenfonds. Voor wondzorg: uw eigen verzorgingsmateriaal (zalven…) en bevestigingsmateriaal (pleister, verband…)." },
        { t: "h2", texte: "Thuiszorg" },
        { t: "p", texte: "Thuiszorg moet door een arts worden voorgeschreven. De verpleegkundigen nemen contact op met de patiënt of een naaste voor een eerste afspraak om de situatie te bekijken." },
        { t: "p", texte: "Hoe vaak en wanneer ze langskomen, bepalen de verpleegkundigen volgens de planning en de nodige zorg: indien nodig tot twee à drie keer per dag." },
      ],
    },
    en: {
      soustitre: "Care at the nursing clinic and at home",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-marie-helene.jpg", alt: "Portrait of a nurse at the health centre", nom: "Marie-Hélène", role: "Nurse" },
            { src: "/images/photos/equipe-elise.jpg", alt: "Portrait of a nurse at the health centre", nom: "Élise", role: "Nurse" },
            { initiales: "J", nom: "Joséphine", role: "Nurse" },
          ],
        },
        { t: "p", texte: "Our mission is to care for the patient as a whole. Their well-being is our priority: we work with empathy, with a positive therapeutic aim." },
        { t: "p", texte: "We listen to patients and their families to arrange the technical and practical support that makes life at home easier and more comfortable." },
        { t: "h2", texte: "At the nursing clinic, by appointment" },
        { t: "p", texte: "You can book an appointment for a blood test, a vaccination, an injection, simple or complex wound care, or simply for advice." },
        {
          t: "liste",
          items: [
            "Monday: 8 – 10 am and 2 – 3.30 pm",
            "Tuesday: 8 am – 12 pm and 4 – 5.45 pm",
            "Wednesday: 2 – 3.30 pm",
            "Thursday: 8 am – 12 pm and 2 – 5.45 pm",
            "Friday: 2 – 3.30 pm",
          ],
        },
        { t: "encadre", titre: "What to bring", texte: "For every care request at the nursing clinic (injection, wound care, earwax removal…): a medical prescription. For a blood test: the doctor's request form and a health insurance sticker. For wound care: your own care products (creams…) and dressings (tape, bandages…)." },
        { t: "h2", texte: "Home care" },
        { t: "p", texte: "Home care must be prescribed by a doctor. The nurses contact the patient or a relative to set up a first appointment and assess the situation." },
        { t: "p", texte: "The nurses decide how often and when they visit, depending on their schedule and the care needed: up to two or three visits a day if necessary." },
      ],
    },
  },

  "equipe/psychologue": {
    fr: {
      soustitre: "Vous écouter, vous soutenir et vous aider à trouver des pistes",
      blocs: [
        { t: "photo", alt: "La psychologue de la maison médicale, souriante, en gilet clair et chemisier fleuri", ...photoPsychologue },
        { t: "p", texte: "Vous avez besoin d'être écouté ? Vous voulez prendre le temps de faire le point sur une situation difficile, ou parler de la souffrance que vous ressentez ?" },
        { t: "p", texte: "Notre psychologue, Bénédicte, peut vous aider à voir plus clair dans les difficultés que vous traversez, vous écouter, vous soutenir et vous aider à trouver des pistes de solution." },
        { t: "h2", texte: "Prendre rendez-vous" },
        { t: "p", texte: "Pour prendre rendez-vous, contactez la psychologue le lundi et le jeudi, entre 10 h 30 et 11 h." },
        { t: "encadre", titre: "Tarif", texte: "Les consultations s'adressent aux patients inscrits à la maison médicale et ne sont pas comprises dans le forfait. La première consultation est offerte. Les suivantes coûtent 20 euros. Certaines mutuelles en remboursent une partie." },
      ],
    },
    nl: {
      soustitre: "Naar u luisteren, u steunen en samen oplossingen zoeken",
      blocs: [
        { t: "photo", alt: "De psycholoog van het wijkgezondheidscentrum, glimlachend, in een lichte cardigan en een bloemenblouse", ...photoPsychologue },
        { t: "p", texte: "Hebt u nood aan een luisterend oor? Wilt u de tijd nemen om een moeilijke situatie op een rij te zetten, of praten over het verdriet dat u voelt?" },
        { t: "p", texte: "Onze psycholoog, Bénédicte, helpt u om meer klaarheid te krijgen in de moeilijkheden die u doormaakt, luistert naar u, steunt u en zoekt samen met u naar oplossingen." },
        { t: "h2", texte: "Een afspraak maken" },
        { t: "p", texte: "Voor een afspraak neemt u contact op met de psycholoog op maandag en donderdag, tussen 10.30 en 11 uur." },
        { t: "encadre", titre: "Tarief", texte: "De consultaties zijn bedoeld voor patiënten die in het wijkgezondheidscentrum zijn ingeschreven en vallen niet onder het forfait. De eerste consultatie is gratis. De volgende kosten 20 euro. Sommige ziekenfondsen betalen een deel terug." },
      ],
    },
    en: {
      soustitre: "Listening, supporting you and helping you find a way forward",
      blocs: [
        { t: "photo", alt: "The health centre's psychologist, smiling, in a light cardigan and a floral blouse", ...photoPsychologue },
        { t: "p", texte: "Do you need someone to listen? Would you like to take time to think through a difficult situation, or talk about the pain you are feeling?" },
        { t: "p", texte: "Our psychologist, Bénédicte, can help you see your difficulties more clearly, listen to you, support you and help you find solutions." },
        { t: "h2", texte: "Making an appointment" },
        { t: "p", texte: "To make an appointment, contact the psychologist on Mondays and Thursdays between 10.30 and 11 am." },
        { t: "encadre", titre: "Fees", texte: "Consultations are for patients registered with the health centre and are not covered by the flat fee. The first consultation is free. Further consultations cost 20 euros. Some health insurance funds reimburse part of the cost." },
      ],
    },
  },

  // Texte de l'assistante sociale (Emily), 3/12/2026. Photo : une nouvelle photo viendra (même présentation que Logopédie et Psychologue).
  "equipe/assistante-sociale": {
    fr: {
      soustitre: "Vous écouter, vous conseiller et vous orienter",
      blocs: [
        { t: "p", texte: "Besoin d'un coup de main pour une démarche ou un courrier ? Notre assistante sociale est là pour vous écouter, vous conseiller et vous orienter, quelle que soit votre situation." },
        { t: "p", texte: "Elle peut notamment vous aider à :" },
        {
          t: "liste",
          items: [
            "y voir plus clair dans vos papiers : courrier, document administratif, question sociale ou juridique ;",
            "être accompagné·e dans vos démarches : contacts avec Actiris, la mutuelle, l'ONEM (chômage), etc., ou démarches en ligne si vous n'avez pas accès à un ordinateur ;",
            "traverser une période difficile : situation sociale, familiale ou financière compliquée.",
          ],
        },
        { t: "h2", texte: "Comment la rencontrer ?" },
        {
          t: "liste",
          items: [
            "Sans rendez-vous : présentez-vous à la permanence sociale, les lundis et mercredis, de 9 h 30 à 11 h 30 et de 13 h 30 à 16 h (dernière inscription).",
            "Par téléphone : pour prendre rendez-vous ou poser une question, appelez-nous au 02 424 25 40, du lundi au vendredi de 12 h à 12 h 30.",
          ],
        },
        { t: "p", texte: "Si possible, apportez les courriers ou documents concernés." },
        { t: "encadre", texte: "Ce service est accessible aux usagers de la maison médicale et de La Récré. Les échanges sont confidentiels et gratuits." },
      ],
    },
    nl: {
      soustitre: "Luisteren, adviseren en doorverwijzen",
      blocs: [
        { t: "p", texte: "Hulp nodig bij een administratieve stap of een brief? Onze maatschappelijk assistent luistert naar u, geeft advies en verwijst u door, wat uw situatie ook is." },
        { t: "p", texte: "Ze kan u onder meer helpen om:" },
        {
          t: "liste",
          items: [
            "duidelijkheid te krijgen in uw papieren: brieven, administratieve documenten, sociale of juridische vragen;",
            "begeleid te worden bij uw stappen: contacten met Actiris, het ziekenfonds, de RVA (werkloosheid) enz., of online stappen als u geen computer hebt;",
            "een moeilijke periode door te komen: een ingewikkelde sociale, familiale of financiële situatie.",
          ],
        },
        { t: "h2", texte: "Hoe kunt u haar ontmoeten?" },
        {
          t: "liste",
          items: [
            "Zonder afspraak: kom naar de sociale permanentie, op maandag en woensdag, van 9.30 tot 11.30 uur en van 13.30 tot 16 uur (laatste inschrijving).",
            "Telefonisch: om een afspraak te maken of een vraag te stellen, bel ons op 02 424 25 40, van maandag tot vrijdag tussen 12 en 12.30 uur.",
          ],
        },
        { t: "p", texte: "Breng indien mogelijk de betreffende brieven of documenten mee." },
        { t: "encadre", texte: "Deze dienst is toegankelijk voor de gebruikers van het wijkgezondheidscentrum en van La Récré. De gesprekken zijn vertrouwelijk en gratis." },
      ],
    },
    en: {
      soustitre: "Listening, advice and guidance",
      blocs: [
        { t: "p", texte: "Need a hand with paperwork or a letter? Our social worker is here to listen, advise and guide you, whatever your situation." },
        { t: "p", texte: "She can help you in particular to:" },
        {
          t: "liste",
          items: [
            "make sense of your paperwork: letters, administrative documents, social or legal questions;",
            "get support with your procedures: contacts with Actiris, your health insurance fund, the ONEM (unemployment) and so on, or online procedures if you do not have access to a computer;",
            "get through a difficult time: a complicated social, family or financial situation.",
          ],
        },
        { t: "h2", texte: "How to meet her" },
        {
          t: "liste",
          items: [
            "Without an appointment: come to the drop-in session on Mondays and Wednesdays, from 9.30 to 11.30 am and from 1.30 to 4 pm (last registration).",
            "By phone: to make an appointment or ask a question, call us on 02 424 25 40, Monday to Friday from 12 to 12.30 pm.",
          ],
        },
        { t: "p", texte: "If possible, bring the letters or documents concerned." },
        { t: "encadre", texte: "This service is open to users of the health centre and of La Récré. Meetings are confidential and free of charge." },
      ],
    },
  },

  "equipe/logopedie": {
    fr: {
      soustitre: "Langage oral, langage écrit, parole, voix, déglutition et communication",
      blocs: [
        { t: "photo", alt: "La logopède de la maison médicale, souriante, en chemisier blanc", ...photoLogopedie },
        { t: "p", texte: "La logopédie est une discipline paramédicale qui vise à prévenir, évaluer et rééduquer les troubles du langage, de la parole, de la voix, de la déglutition et de la communication à tout âge." },
        { t: "p", texte: "Une logopède peut prendre en charge les suivis enfants et adultes." },
        { t: "h2", texte: "Comment demander un suivi ?" },
        {
          t: "etapes",
          items: [
            "Demandez d'abord une prescription de bilan logopédique à votre médecin traitant.",
            "Demandez un formulaire à l'accueil et complétez-le.",
            "La logopède vous recontactera ensuite.",
          ],
        },
      ],
    },
    nl: {
      soustitre: "Mondelinge en schriftelijke taal, spraak, stem, slikken en communicatie",
      blocs: [
        { t: "photo", alt: "De logopediste van het wijkgezondheidscentrum, glimlachend, in een witte blouse", ...photoLogopedie },
        { t: "p", texte: "Logopedie is een paramedische discipline die stoornissen in taal, spraak, stem, slikken en communicatie op elke leeftijd wil voorkomen, onderzoeken en behandelen." },
        { t: "p", texte: "Een logopediste kan zowel kinderen als volwassenen begeleiden." },
        { t: "h2", texte: "Hoe vraagt u een begeleiding aan?" },
        {
          t: "etapes",
          items: [
            "Vraag eerst aan uw huisarts een voorschrift voor een logopedisch bilan.",
            "Vraag een formulier aan het onthaal en vul het in.",
            "De logopediste neemt daarna contact met u op.",
          ],
        },
      ],
    },
    en: {
      soustitre: "Spoken and written language, speech, voice, swallowing and communication",
      blocs: [
        { t: "photo", alt: "The health centre's speech therapist, smiling, in a white blouse", ...photoLogopedie },
        { t: "p", texte: "Speech therapy is a paramedical discipline that aims to prevent, assess and treat disorders of language, speech, voice, swallowing and communication at any age." },
        { t: "p", texte: "A speech therapist can follow both children and adults." },
        { t: "h2", texte: "How to ask for a follow-up?" },
        {
          t: "etapes",
          items: [
            "First ask your GP for a prescription for a speech therapy assessment.",
            "Ask reception for a form and fill it in.",
            "The speech therapist will then contact you.",
          ],
        },
      ],
    },
  },

  // Ergothérapie (Séverine) : texte de présentation à recevoir.
  "equipe/ergotherapie": {
    fr: {
      soustitre: "Garder, retrouver ou développer son autonomie au quotidien",
      blocs: [
        { t: "photo", alt: "L'ergothérapeute de la maison médicale, souriante, en blouse verte à petites fleurs", ...photoErgotherapie },
        { t: "p", texte: "L'ergothérapie aide les personnes à garder, retrouver ou développer leur autonomie dans les activités de tous les jours. L'objectif : que vous puissiez continuer à faire ce qui compte pour vous, chez vous, en toute sécurité." },
        { t: "p", texte: "Séverine, ergothérapeute de la maison médicale, part toujours de vos besoins, de vos habitudes et de vos envies. Elle cherche avec vous la solution la plus adaptée à votre situation." },
        { t: "h2", texte: "Pour qui ?" },
        {
          t: "liste",
          items: [
            "les personnes âgées qui souhaitent rester à domicile le plus longtemps possible ;",
            "les personnes qui rencontrent des difficultés au quotidien à cause d'une maladie, d'un handicap ou de douleurs ;",
            "les personnes qui rentrent d'une hospitalisation ou se remettent d'une chute ;",
            "les proches et aidants qui se posent des questions sur la manière d'aider au mieux.",
          ],
        },
        { t: "h2", texte: "Comment peut-elle vous aider ?" },
        {
          t: "liste",
          items: [
            "Adapter votre domicile : elle vient chez vous pour repérer les risques de chute et les obstacles, puis vous propose des aménagements simples (barres d'appui, éclairage, rangement, tapis à retirer, accès à la salle de bain…).",
            "Trouver les aides techniques utiles : siège de douche, rehausseur de toilette, déambulateur, couverts adaptés, pince de préhension… Elle vous conseille sur le matériel adapté et sur l'endroit où vous le procurer.",
            "Gagner en autonomie au quotidien : elle vous aide à trouver des gestes et des astuces pour vous laver, vous habiller, cuisiner, faire vos courses ou vos activités de loisirs plus facilement et avec moins de fatigue.",
          ],
        },
        { t: "h2", texte: "Comment ça se passe ?" },
        { t: "p", texte: "Lors d'une première rencontre, à la maison médicale ou à votre domicile, Séverine fait le point avec vous sur vos difficultés et vos besoins. Ensemble, vous définissez ce qui est le plus important pour vous. Elle vous propose ensuite des solutions concrètes, et assure un suivi si nécessaire." },
        { t: "encadre", titre: "Un service offert par la maison médicale", texte: "L'ergothérapie est gratuite pour les patients de la maison médicale. Pour prendre rendez-vous, parlez-en à votre médecin, à un membre de l'équipe ou à l'accueil." },
      ],
    },
    nl: {
      soustitre: "Zelfstandig blijven, opnieuw worden of meer worden in het dagelijks leven",
      blocs: [
        { t: "photo", alt: "De ergotherapeute van het wijkgezondheidscentrum, glimlachend, in een groene bloemetjesblouse", ...photoErgotherapie },
        { t: "p", texte: "Ergotherapie helpt mensen om zelfstandig te blijven, het opnieuw te worden of meer zelfstandigheid te ontwikkelen in hun dagelijkse activiteiten. Het doel: dat u kunt blijven doen wat voor u belangrijk is, thuis en in alle veiligheid." },
        { t: "p", texte: "Séverine, ergotherapeute van het wijkgezondheidscentrum, vertrekt altijd van uw noden, uw gewoonten en uw wensen. Ze zoekt samen met u naar de oplossing die het best bij uw situatie past." },
        { t: "h2", texte: "Voor wie?" },
        {
          t: "liste",
          items: [
            "ouderen die zo lang mogelijk thuis willen blijven wonen;",
            "mensen die in het dagelijks leven moeilijkheden ondervinden door een ziekte, een handicap of pijn;",
            "mensen die terugkomen na een ziekenhuisopname of herstellen van een val;",
            "naasten en mantelzorgers die zich afvragen hoe ze het best kunnen helpen.",
          ],
        },
        { t: "h2", texte: "Hoe kan ze u helpen?" },
        {
          t: "liste",
          items: [
            "Uw woning aanpassen: ze komt bij u thuis om valrisico's en obstakels op te sporen en stelt daarna eenvoudige aanpassingen voor (steunbeugels, verlichting, opbergruimte, tapijten weghalen, toegang tot de badkamer…).",
            "Nuttige hulpmiddelen vinden: douchestoel, toiletverhoger, rollator, aangepast bestek, grijptang… Ze adviseert u over het juiste materiaal en waar u het kunt krijgen.",
            "Zelfstandiger worden in het dagelijks leven: ze helpt u bewegingen en tips te vinden om u gemakkelijker en met minder vermoeidheid te wassen, aan te kleden, te koken, boodschappen te doen of uw vrijetijdsactiviteiten uit te voeren.",
          ],
        },
        { t: "h2", texte: "Hoe verloopt het?" },
        { t: "p", texte: "Tijdens een eerste ontmoeting, in het wijkgezondheidscentrum of bij u thuis, overloopt Séverine met u uw moeilijkheden en noden. Samen bepaalt u wat voor u het belangrijkst is. Daarna stelt ze concrete oplossingen voor en zorgt ze indien nodig voor een opvolging." },
        { t: "encadre", titre: "Een dienst aangeboden door het wijkgezondheidscentrum", texte: "Ergotherapie is gratis voor de patiënten van het wijkgezondheidscentrum. Om een afspraak te maken, spreekt u erover met uw arts, met een teamlid of aan het onthaal." },
      ],
    },
    en: {
      soustitre: "Keeping, regaining or building independence in everyday life",
      blocs: [
        { t: "photo", alt: "The health centre's occupational therapist, smiling, in a green floral blouse", ...photoErgotherapie },
        { t: "p", texte: "Occupational therapy helps people keep, regain or build their independence in everyday activities. The aim: that you can keep doing what matters to you, at home, safely." },
        { t: "p", texte: "Séverine, the health centre's occupational therapist, always starts from your needs, your habits and your wishes. Together with you, she looks for the solution that best suits your situation." },
        { t: "h2", texte: "Who is it for?" },
        {
          t: "liste",
          items: [
            "older people who want to stay at home for as long as possible;",
            "people who have difficulties in daily life because of an illness, a disability or pain;",
            "people returning home after a hospital stay or recovering from a fall;",
            "relatives and carers who wonder how best to help.",
          ],
        },
        { t: "h2", texte: "How can she help you?" },
        {
          t: "liste",
          items: [
            "Adapting your home: she visits you to spot fall risks and obstacles, then suggests simple changes (grab bars, lighting, storage, rugs to remove, access to the bathroom…).",
            "Finding useful aids: shower seat, raised toilet seat, walker, adapted cutlery, reaching aid… She advises you on suitable equipment and where to get it.",
            "Becoming more independent day to day: she helps you find movements and tips to wash, dress, cook, shop or enjoy your leisure activities more easily and with less fatigue.",
          ],
        },
        { t: "h2", texte: "How does it work?" },
        { t: "p", texte: "At a first meeting, at the health centre or at your home, Séverine reviews your difficulties and needs with you. Together, you decide what matters most to you. She then suggests practical solutions and follows up if needed." },
        { t: "encadre", titre: "A service offered by the health centre", texte: "Occupational therapy is free for patients of the health centre. To make an appointment, talk to your doctor, a member of the team or reception." },
      ],
    },
  },

  "equipe/actrices-en-sante": {
    fr: {
      soustitre: "Promotion de la santé et action communautaire",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-marta.jpg", alt: "Portrait d'une actrice en santé de la maison médicale", nom: "Marta", role: "Actrice en santé" },
            { src: "/images/photos/equipe-severine.jpg", alt: "Portrait d'une actrice en santé de la maison médicale", nom: "Séverine", role: "Actrice en santé" },
          ],
        },
        { t: "p", texte: "Marta et Séverine sont les actrices en santé de la maison médicale. Leur rôle : vous aider à prendre soin de votre santé autrement qu'en consultation, en partageant des infos, en apprenant ensemble et en créant du lien dans le quartier." },
        { t: "p", texte: "Parce que se sentir entouré·e fait aussi partie de la santé, leurs activités sont pensées comme des moments de rencontre. On y rompt l'isolement, on fait connaissance avec d'autres et on partage un moment convivial." },
        { t: "p", texte: "Elles construisent ces activités avec vous, à partir de vos besoins et de vos envies. Pour elles, la santé est un projet commun, accessible à toutes et tous." },
        { t: "h2", texte: "Au quotidien, elles :" },
        {
          t: "liste",
          items: [
            "vont à la rencontre des habitants pour connaître les besoins du quartier en matière de santé ;",
            "organisent des activités de bien-être et de rencontre : balades santé, yoga, jeux de société, ateliers créatifs ou cuisine, sorties culturelles… ;",
            "créent des occasions de se retrouver et de tisser des liens, pour que personne ne reste seul·e ;",
            "animent des moments d'information en salle d'attente (alimentation, soleil…) ;",
            "relaient les campagnes de prévention : grippe, diabète, rappels de vaccination… ;",
            "vous tiennent informé·e·s via la newsletter et les affiches en salle d'attente ;",
            "travaillent avec les associations et les acteurs du quartier.",
          ],
        },
        { t: "h2", texte: "Envie de participer ?" },
        { t: "p", texte: "Les activités sont ouvertes à tous, patients ou non, et gratuites ; certaines sont sur inscription." },
        { t: "p", texte: "Pas besoin de connaître quelqu'un : venez comme vous êtes, vous serez bien accueilli·e. Retrouvez le programme dans notre newsletter, sur le site ou demandez à l'accueil." },
        { t: "p", texte: "Et si vous les croisez en salle d'attente ou lors d'une activité, n'hésitez pas à venir échanger !" },
        { t: "lien", texte: "Voir le planning des activités", href: "/actions/planning" },
      ],
    },
    nl: {
      soustitre: "Gezondheidspromotie en gemeenschapswerking",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-marta.jpg", alt: "Portret van een gezondheidswerker van het wijkgezondheidscentrum", nom: "Marta", role: "Gezondheidswerker" },
            { src: "/images/photos/equipe-severine.jpg", alt: "Portret van een gezondheidswerker van het wijkgezondheidscentrum", nom: "Séverine", role: "Gezondheidswerker" },
          ],
        },
        { t: "p", texte: "Marta en Séverine zijn de gezondheidswerkers van het wijkgezondheidscentrum. Hun rol: u helpen om op een andere manier dan tijdens een consultatie voor uw gezondheid te zorgen, door informatie te delen, samen te leren en verbinding te maken in de wijk." },
        { t: "p", texte: "Omdat je omringd voelen ook bij gezondheid hoort, zijn hun activiteiten bedoeld als ontmoetingsmomenten. Je doorbreekt er de eenzaamheid, leert er anderen kennen en beleeft samen een gezellig moment." },
        { t: "p", texte: "Ze bouwen die activiteiten samen met u op, vanuit uw noden en wensen. Voor hen is gezondheid een gemeenschappelijk project, toegankelijk voor iedereen." },
        { t: "h2", texte: "Dagelijks:" },
        {
          t: "liste",
          items: [
            "gaan ze naar de bewoners toe om de gezondheidsnoden van de wijk te leren kennen;",
            "organiseren ze activiteiten rond welzijn en ontmoeting: gezondheidswandelingen, yoga, gezelschapsspelen, creatieve workshops of kookworkshops, culturele uitstappen…;",
            "creëren ze kansen om elkaar te ontmoeten en banden te smeden, zodat niemand alleen blijft;",
            "verzorgen ze infomomenten in de wachtzaal (voeding, zon…);",
            "verspreiden ze de preventiecampagnes: griep, diabetes, herhalingsvaccinaties…;",
            "houden ze u op de hoogte via de nieuwsbrief en affiches in de wachtzaal;",
            "werken ze samen met de verenigingen en partners uit de wijk.",
          ],
        },
        { t: "h2", texte: "Zin om mee te doen?" },
        { t: "p", texte: "De activiteiten staan open voor iedereen, patiënt of niet, en zijn gratis; voor sommige moet u zich inschrijven." },
        { t: "p", texte: "U hoeft niemand te kennen: kom zoals u bent, u bent welkom. Het programma vindt u in onze nieuwsbrief, op de website, of vraag ernaar aan het onthaal." },
        { t: "p", texte: "Komt u hen tegen in de wachtzaal of tijdens een activiteit? Spreek hen gerust aan!" },
        { t: "lien", texte: "Bekijk de activiteitenplanning", href: "/actions/planning" },
      ],
    },
    en: {
      soustitre: "Health promotion and community action",
      blocs: [
        {
          t: "portraits",
          cote: true,
          items: [
            { src: "/images/photos/equipe-marta.jpg", alt: "Portrait of one of the health centre's community health workers", nom: "Marta", role: "Community health worker" },
            { src: "/images/photos/equipe-severine.jpg", alt: "Portrait of one of the health centre's community health workers", nom: "Séverine", role: "Community health worker" },
          ],
        },
        { t: "p", texte: "Marta and Séverine are the health centre's community health workers. Their role: to help you look after your health in ways other than a consultation, by sharing information, learning together and building connections in the neighbourhood." },
        { t: "p", texte: "Because feeling supported is also part of health, their activities are designed as moments to meet others. They help break isolation, get to know other people and share a friendly moment." },
        { t: "p", texte: "They build these activities with you, based on your needs and wishes. For them, health is a shared project, open to everyone." },
        { t: "h2", texte: "Day to day, they:" },
        {
          t: "liste",
          items: [
            "meet local residents to understand the neighbourhood's health needs;",
            "organise well-being and social activities: health walks, yoga, board games, craft or cooking workshops, cultural outings…;",
            "create opportunities to get together and build connections, so that no one is left alone;",
            "run information sessions in the waiting room (nutrition, sun…);",
            "relay prevention campaigns: flu, diabetes, vaccination boosters…;",
            "keep you informed through the newsletter and waiting-room posters;",
            "work with local associations and partners.",
          ],
        },
        { t: "h2", texte: "Would you like to take part?" },
        { t: "p", texte: "The activities are open to everyone, patients or not, and free; some require registration." },
        { t: "p", texte: "You don't need to know anyone: come as you are, you will be made welcome. You will find the programme in our newsletter, on the website, or just ask at reception." },
        { t: "p", texte: "If you meet them in the waiting room or at an activity, feel free to come and chat!" },
        { t: "lien", texte: "See the activity schedule", href: "/actions/planning" },
      ],
    },
  },

  "equipe/pole-administratif": {
    fr: {
      soustitre: "Coordination, inscriptions et comptabilité",
      blocs: [
        { t: "p", texte: "Le pôle administratif fait tourner la maison médicale au quotidien." },
        { t: "personne", titre: "Coordination", texte: "La coordination veille à ce que chaque pôle dispose des ressources nécessaires (personnel, informatique, matériel, locaux et moyens financiers) pour offrir des soins de qualité. Le coordinateur est aussi à la disposition des patients qui souhaitent signaler un problème rencontré à la maison médicale.", src: "/images/photos/equipe-bruno.jpg", alt: "Portrait d'un membre du pôle administratif", nom: "Bruno Sarrand", role: "Coordinateur" },
        { t: "personne", titre: "Service administratif", texte: "Le service administratif gère le forfait : inscriptions des patients, échanges avec les mutuelles et facturation, mais aussi les remboursements de soins extérieurs et les commandes de matériel. Vous le rencontrez lors de votre rendez-vous d'inscription. En cas de souci avec votre mutuelle, ou si vous n'êtes pas en ordre d'assurabilité, il vous aide à régler la situation.", src: "/images/photos/equipe-emmanuel.jpg", alt: "Portrait d'un membre du pôle administratif", nom: "Emmanuel Ghesquiere", role: "Employé administratif" },
        { t: "personne", titre: "Comptabilité", texte: "La comptabilité de l'ASBL : enregistrement des opérations, factures et paiements, opérations bancaires.", src: "/images/photos/equipe-ariane.jpg", alt: "Portrait d'un membre du pôle administratif", nom: "Ariane Mugisha", role: "Comptable" },
      ],
    },
    nl: {
      soustitre: "Coördinatie, inschrijvingen en boekhouding",
      blocs: [
        { t: "p", texte: "Het administratief team zorgt ervoor dat het wijkgezondheidscentrum dag na dag draait." },
        { t: "personne", titre: "Coördinatie", texte: "De coördinatie zorgt ervoor dat elk team de nodige middelen heeft (personeel, informatica, materiaal, gebouwen en financiële middelen) om kwaliteitsvolle zorg te bieden. De coördinator staat ook ter beschikking van patiënten die een probleem willen melden.", src: "/images/photos/equipe-bruno.jpg", alt: "Portret van een lid van het administratief team", nom: "Bruno Sarrand", role: "Coördinator" },
        { t: "personne", titre: "Administratieve dienst", texte: "De administratieve dienst beheert het forfait: inschrijvingen van patiënten, contacten met de ziekenfondsen en facturatie, maar ook terugbetalingen van externe zorg en bestellingen van materiaal. U ontmoet de dienst bij uw inschrijvingsafspraak. Hebt u een probleem met uw ziekenfonds, of bent u niet in orde met uw verzekerbaarheid, dan helpt de dienst u om dat te regelen.", src: "/images/photos/equipe-emmanuel.jpg", alt: "Portret van een lid van het administratief team", nom: "Emmanuel Ghesquiere", role: "Administratief medewerker" },
        { t: "personne", titre: "Boekhouding", texte: "De boekhouding van de vzw: registratie van verrichtingen, facturen en betalingen, bankverrichtingen.", src: "/images/photos/equipe-ariane.jpg", alt: "Portret van een lid van het administratief team", nom: "Ariane Mugisha", role: "Boekhouder" },
      ],
    },
    en: {
      soustitre: "Coordination, registrations and accounts",
      blocs: [
        { t: "p", texte: "The administrative team keeps the health centre running day to day." },
        { t: "personne", titre: "Coordination", texte: "Coordination makes sure each team has what it needs (staff, IT, equipment, premises and funding) to provide quality care. The coordinator is also available to patients who want to report a problem they have had at the health centre.", src: "/images/photos/equipe-bruno.jpg", alt: "Portrait of a member of the administrative team", nom: "Bruno Sarrand", role: "Coordinator" },
        { t: "personne", titre: "Administration", texte: "The administration team manages the flat-fee system: patient registrations, contact with health insurance funds and invoicing, as well as reimbursements for outside care and equipment orders. You will meet them at your registration appointment. If you have a problem with your health insurance fund, or your insurance is not up to date, they will help you sort it out.", src: "/images/photos/equipe-emmanuel.jpg", alt: "Portrait of a member of the administrative team", nom: "Emmanuel Ghesquiere", role: "Administrative officer" },
        { t: "personne", titre: "Accounts", texte: "The non-profit's accounts: recording transactions, invoices and payments, and banking.", src: "/images/photos/equipe-ariane.jpg", alt: "Portrait of a member of the administrative team", nom: "Ariane Mugisha", role: "Accountant" },
      ],
    },
  },
};
