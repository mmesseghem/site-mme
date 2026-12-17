// Visite guidée complète du site (components/VisiteGuidee.tsx), en FR/NL/EN.
// Elle passe de page en page. Chaque étape :
// - `page` : adresse sans la langue ("" = accueil, "/actions/planning"…). PAGE_ACTIVITE = la page d'une VRAIE activité
//   avec inscription en ligne ouverte (choisie au moment de la visite, temps forts d'abord) ; s'il n'y en a aucune,
//   l'activité de DÉMONSTRATION (/actions/planning/demonstration, hors base, rien n'est enregistré), avec `textesDemo` ;
// - `cibles` : zones à mettre en évidence (sélecteurs CSS ; la première visible est utilisée, sinon bulle au centre) ;
// - `chapitre` : repère affiché au-dessus du titre.
// La visite vise des zones de mise en page, jamais des textes précis : elle suit d'elle-même les changements de contenu
// (nouvelles activités, pages relues…). Les textes ci-dessous décrivent uniquement ce qui existe sur le site.
import type { Locale } from "@/lib/i18n";

export type Chapitre = "accueil" | "equipe" | "pratique" | "planning" | "activite" | "petiteEnfance" | "maison";
export type EtapeVisite = {
  page: string; cibles: string[]; chapitre: Chapitre; textes: Record<Locale, [string, string]>; fete?: boolean;
  /** Textes pour l'activité de démonstration (étapes PAGE_ACTIVITE, quand aucune vraie activité ne convient). */
  textesDemo?: Record<Locale, [string, string]>;
};

/** Étape sur la page d'une vraie activité avec inscription en ligne (ou la démonstration à défaut). */
export const PAGE_ACTIVITE = "@activite";
export const PAGE_DEMONSTRATION = "/actions/planning/demonstration";

const dv = (nom: string) => `[data-visite="${nom}"]`;

export const etapesVisite: EtapeVisite[] = [
  // ---------- Accueil ----------
  // Fenêtre de bienvenue festive (confettis et serpentins), puis la visite s'enchaîne.
  { page: "", cibles: [], chapitre: "accueil", fete: true, textes: {
    fr: ["Notre nouveau site est arrivé !", "Plus clair, en trois langues, avec des nouveautés : le planning des activités, l'inscription en ligne, la petite enfance réunie sur une page… Envie d'une visite guidée ? Elle se fait étape par étape, et vous pouvez l'arrêter à tout moment."],
    nl: ["Onze nieuwe website is er!", "Overzichtelijker, in drie talen, met nieuwe functies: de activiteitenplanning, online inschrijven, het aanbod voor jonge kinderen op één pagina… Zin in een rondleiding? Stap voor stap, en u kunt ze op elk moment stoppen."],
    en: ["Our new website is here!", "Clearer, in three languages, with new features: the activity schedule, online registration, early childhood on one page… Fancy a guided tour? It goes step by step, and you can stop it at any time."],
  } },
  { page: "", cibles: [".alerte"], chapitre: "accueil", textes: {
    fr: ["Le bandeau d'alerte", "Il sert aux informations urgentes ou ponctuelles (fermeture, congés, campagne). Il arrive en glissant et pulse trois fois pour attirer l'œil, puis reste fixe. L'équipe l'écrit elle-même dans l'espace d'administration et choisit sa couleur et ses dates : il apparaît et disparaît tout seul."],
    nl: ["De waarschuwingsbanner", "Hij dient voor dringende of tijdelijke informatie (sluiting, vakantie, campagne). Hij schuift binnen en pulseert drie keer om de aandacht te trekken, daarna blijft hij staan. Het team schrijft hem zelf in de beheeromgeving en kiest kleur en data: hij verschijnt en verdwijnt vanzelf."],
    en: ["The alert banner", "It is used for urgent or one-off information (closure, holidays, campaign). It slides in and pulses three times to catch the eye, then stays still. The team writes it in the admin area and chooses its colour and dates: it appears and disappears on its own."],
  } },
  { page: "", cibles: [dv("menu"), dv("menu-tel")], chapitre: "accueil", textes: {
    fr: ["Le menu", "L'équipe et ses pôles, les infos pratiques (médicaments, inscription, FAQ, numéros utiles, newsletter), nos actions en santé (planning des activités, petite enfance) et nos contacts."],
    nl: ["Het menu", "Het team en zijn disciplines, praktische info (geneesmiddelen, inschrijving, FAQ, nuttige nummers, nieuwsbrief), onze gezondheidsacties (activiteitenplanning, jonge kinderen) en onze contactgegevens."],
    en: ["The menu", "The team and its departments, practical information (medication, registration, FAQ, useful numbers, newsletter), our health activities (activity schedule, early childhood) and our contact details."],
  } },
  { page: "", cibles: [dv("langues")], chapitre: "accueil", textes: {
    fr: ["Trois langues", "Tout le site existe en français, en néerlandais et en anglais. En tapant l'adresse du site, chacun arrive directement dans la langue de son téléphone ou de son ordinateur. On peut toujours en changer ici."],
    nl: ["Drie talen", "De hele website bestaat in het Frans, het Nederlands en het Engels. Wie het adres van de website intikt, komt meteen terecht in de taal van zijn smartphone of computer. Hier kunt u altijd van taal veranderen."],
    en: ["Three languages", "The whole website is available in French, Dutch and English. Visitors who type in the website address land directly in the language of their phone or computer. You can always switch language here."],
  } },
  { page: "", cibles: [dv("contact")], chapitre: "accueil", textes: {
    fr: ["Rendez-vous et médicaments", "Les deux demandes les plus fréquentes, tout en haut. À côté, le statut d'ouverture en direct : ouvert ou fermé, et quand nous rouvrons (jours fériés compris)."],
    nl: ["Afspraken en geneesmiddelen", "De twee meest voorkomende vragen, helemaal bovenaan. Ernaast de openingsstatus, live: open of gesloten, en wanneer we weer opengaan (feestdagen inbegrepen)."],
    en: ["Appointments and medication", "The two most common requests, right at the top. Next to them, the live opening status: open or closed, and when we reopen (public holidays included)."],
  } },
  { page: "", cibles: [dv("urgence")], chapitre: "accueil", textes: {
    fr: ["Urgence ou maison médicale fermée", "Les numéros du médecin de garde et des urgences, toujours visibles."],
    nl: ["Dringend of gesloten", "De nummers van de huisarts van wacht en de spoeddiensten, altijd zichtbaar."],
    en: ["Emergency or centre closed", "The numbers for the on-call doctor and emergency services, always visible."],
  } },
  { page: "", cibles: [dv("souhaite")], chapitre: "accueil", textes: {
    fr: ["Je souhaite…", "Des raccourcis vers ce que l'on cherche le plus souvent."],
    nl: ["Ik wil…", "Snelkoppelingen naar wat het vaakst gezocht wordt."],
    en: ["I would like to…", "Shortcuts to what people look for most often."],
  } },
  { page: "", cibles: [dv("soins")], chapitre: "accueil", textes: {
    fr: ["Nos services", "Un accès direct à chaque pôle : les soins, mais aussi l'accompagnement social et la promotion de la santé."],
    nl: ["Onze diensten", "Rechtstreekse toegang tot elke discipline: de zorg, maar ook de sociale begeleiding en de gezondheidspromotie."],
    en: ["Our services", "Direct access to each department: care, but also social support and health promotion."],
  } },
  { page: "", cibles: [dv("forfait")], chapitre: "accueil", textes: {
    fr: ["Soins au forfait", "Un bref rappel : une fois inscrit, le patient ne paie plus la médecine générale, la kiné générale ni les soins infirmiers ; sa mutuelle verse un forfait mensuel. En contrepartie, il doit venir à la maison médicale pour ces soins. Le bouton mène à la page d'inscription, qui annonce que les inscriptions sont fermées pour le moment."],
    nl: ["Zorg via het forfait", "Een korte herinnering: wie ingeschreven is, betaalt niet meer voor huisartsgeneeskunde, algemene kinesitherapie en verpleegkundige zorg; het ziekenfonds betaalt een maandelijks forfait. In ruil moet hij voor die zorg naar het wijkgezondheidscentrum komen. De knop leidt naar de inschrijvingspagina, die meldt dat de inschrijvingen momenteel gesloten zijn."],
    en: ["Care under the flat-fee system", "A short reminder: once registered, patients no longer pay for general practice, general physiotherapy or nursing care; their health insurance fund pays a monthly flat fee. In return, they must come to the health centre for this care. The button leads to the registration page, which states that registrations are closed for now."],
  } },
  { page: "", cibles: [dv("activites")], chapitre: "accueil", textes: {
    fr: ["Activités santé", "Les prochaines activités s'affichent ici automatiquement, sur toute la largeur : les temps forts en premier, puis les deux semaines à venir. Rien à mettre à jour à la main : tout vient du planning."],
    nl: ["Gezondheidsactiviteiten", "De volgende activiteiten verschijnen hier automatisch, over de volle breedte: eerst de hoogtepunten, dan de komende twee weken. Niets met de hand bij te werken: alles komt uit de planning."],
    en: ["Health activities", "Upcoming activities appear here automatically, across the full width: highlights first, then the next two weeks. Nothing to update by hand: it all comes from the schedule."],
  } },
  { page: "", cibles: [dv("petite-enfance")], chapitre: "accueil", textes: {
    fr: ["Petite enfance", "Les trois activités pour les 0-3 ans en un coup d'œil, avec une photo et leur jour : la Récré, l'éveil musical et la psychomotricité. Un clic mène à chacune."],
    nl: ["Jonge kinderen", "De drie activiteiten voor 0- tot 3-jarigen in één oogopslag, met een foto en hun dag: La Récré, muzikale ontdekking en psychomotoriek. Eén klik brengt u naar elk ervan."],
    en: ["Early childhood", "The three activities for 0 to 3-year-olds at a glance, each with a photo and its day: La Récré, music discovery and the psychomotor workshop. One click takes you to each."],
  } },
  { page: "", cibles: [dv("newsletter")], chapitre: "accueil", textes: {
    fr: ["La newsletter", "La couverture du dernier numéro, mise à jour automatiquement à chaque publication. Un clic pour le lire, un autre pour s'abonner. Nous la verrons en détail plus loin."],
    nl: ["De nieuwsbrief", "De voorpagina van het laatste nummer, automatisch bijgewerkt bij elke publicatie. Eén klik om het te lezen, een andere om in te schrijven. We bekijken hem straks in detail."],
    en: ["The newsletter", "The cover of the latest issue, updated automatically each time one is published. One click to read it, another to subscribe. We will look at it in detail later."],
  } },

  // ---------- L'équipe ----------
  { page: "/equipe", cibles: [".trombi-sphere-bloc", ".trombi-liste-bloc"], chapitre: "equipe", textes: {
    fr: ["Toute l'équipe", "Nouveau : toute l'équipe en un coup d'œil, autour du logo de la maison médicale. On fait glisser pour faire tourner la sphère ; un clic sur un visage ouvre la page de la personne ou de son pôle. Sur téléphone, l'équipe s'affiche en liste."],
    nl: ["Het hele team", "Nieuw: het hele team in één oogopslag, rond het logo van het wijkgezondheidscentrum. Sleep om de bol te laten draaien; een klik op een gezicht opent de pagina van de persoon of van zijn discipline. Op de smartphone verschijnt het team als lijst."],
    en: ["The whole team", "New: the whole team at a glance, around the health centre's logo. Drag to turn the sphere; click a face to open the page of that person or their department. On a phone, the team is shown as a list."],
  } },
  { page: "/equipe", cibles: [".trombi-filtres", ".trombi-vues", ".trombi-liste-bloc"], chapitre: "equipe", textes: {
    fr: ["Pôle par pôle", "On choisit un pôle pour le voir de plus près, ou on passe en vue liste. Sur le site, chaque photo ne s'affiche qu'avec l'accord écrit de la personne ; sinon, ses initiales."],
    nl: ["Discipline per discipline", "Kies een discipline om ze van dichterbij te bekijken, of schakel over naar de lijstweergave. Op de website verschijnt een foto alleen met de schriftelijke toestemming van de persoon; anders de initialen."],
    en: ["Department by department", "Choose a department to see it up close, or switch to the list view. On the website, a photo only appears with the person's written consent; otherwise, their initials."],
  } },
  { page: "/equipe/medecine-generale", cibles: ["main"], chapitre: "equipe", textes: {
    fr: ["Une page par pôle", "Chaque pôle a sa page : qui vous accueille (avec les visages de l'équipe), comment prendre rendez-vous, comment cela fonctionne. Ici, la médecine générale."],
    nl: ["Eén pagina per discipline", "Elke discipline heeft een eigen pagina: wie u ontvangt (met de gezichten van het team), hoe u een afspraak maakt, hoe het werkt. Hier: huisartsgeneeskunde."],
    en: ["One page per department", "Each department has its own page: who you will see (with the team's faces), how to make an appointment, how it works. Here: general practice."],
  } },

  // ---------- En pratique ----------
  { page: "/pratique/demande-medicaments", cibles: [".formulaire"], chapitre: "pratique", textes: {
    fr: ["Demander un médicament en ligne", "La demande arrive directement à l'accueil par e-mail ; réponse en 72 heures ouvrables maximum. Si le patient donne son e-mail, il reçoit un accusé de réception. Le formulaire est protégé contre les envois automatiques (spam)."],
    nl: ["Online een geneesmiddel aanvragen", "De aanvraag komt rechtstreeks per e-mail bij het onthaal; antwoord binnen maximaal 72 werkuren. Wie zijn e-mailadres geeft, krijgt een ontvangstbevestiging. Het formulier is beveiligd tegen automatische berichten (spam)."],
    en: ["Requesting medication online", "The request goes straight to reception by e-mail; reply within 72 working hours at most. Patients who give their e-mail receive an acknowledgement. The form is protected against automated messages (spam)."],
  } },
  { page: "/pratique/faq", cibles: [".questions"], chapitre: "pratique", textes: {
    fr: ["Questions fréquentes", "Les réponses aux questions que l'on nous pose le plus souvent. On clique sur une question pour lire la réponse."],
    nl: ["Veelgestelde vragen", "De antwoorden op de vragen die ons het vaakst gesteld worden. Klik op een vraag om het antwoord te lezen."],
    en: ["Frequently asked questions", "Answers to the questions we are asked most often. Click a question to read the answer."],
  } },
  { page: "/pratique/numeros-utiles", cibles: [".numeros"], chapitre: "pratique", textes: {
    fr: ["Numéros utiles", "Des services utiles réunis sur une page ; sur téléphone, on appelle d'un simple appui."],
    nl: ["Nuttige nummers", "Nuttige diensten samen op één pagina; op de smartphone belt u met één tik."],
    en: ["Useful numbers", "Useful services gathered on one page; on a phone, one tap to call."],
  } },
  { page: "/pratique/newsletter", cibles: [".archive-numeros", ".page-entete .titre-page"], chapitre: "pratique", textes: {
    fr: ["La newsletter", "Les numéros publiés, à lire sur le site, en trois langues, avec photos. L'équipe les écrit dans l'espace d'administration ; la traduction est proposée automatiquement puis relue."],
    nl: ["De nieuwsbrief", "De verschenen nummers, te lezen op de website, in drie talen, met foto's. Het team schrijft ze in de beheeromgeving; de vertaling wordt automatisch voorgesteld en daarna nagelezen."],
    en: ["The newsletter", "Published issues, readable on the website, in three languages, with photos. The team writes them in the admin area; translation is suggested automatically, then checked."],
  } },
  { page: "/newsletter/dernier", cibles: [".numero"], chapitre: "pratique", textes: {
    fr: ["Un numéro de la newsletter", "Voici le dernier numéro paru : les affiches en grand, les textes, les encadrés « À noter ». La même mise en page sert à l'e-mail envoyé aux personnes inscrites, chacune dans sa langue."],
    nl: ["Een nummer van de nieuwsbrief", "Dit is het laatst verschenen nummer: de affiches in het groot, de teksten, de kaders ‘Om te onthouden’. Dezelfde opmaak wordt gebruikt voor de e-mail aan de ingeschreven personen, elk in zijn taal."],
    en: ["A newsletter issue", "Here is the latest issue: posters in large format, texts, ‘Please note’ boxes. The same layout is used for the e-mail sent to subscribers, each in their own language."],
  } },

  // ---------- Planning ----------
  { page: "/actions/planning", cibles: [".page-entete .titre-page"], chapitre: "planning", textes: {
    fr: ["Le planning des activités", "Nouveau : toutes les activités de la maison médicale au même endroit, tenues à jour par l'équipe elle-même. Les activités passées disparaissent toutes seules."],
    nl: ["De activiteitenplanning", "Nieuw: alle activiteiten van het wijkgezondheidscentrum op één plek, door het team zelf bijgehouden. Voorbije activiteiten verdwijnen vanzelf."],
    en: ["The activity schedule", "New: all the health centre's activities in one place, kept up to date by the team itself. Past activities disappear on their own."],
  } },
  { page: "/actions/planning", cibles: [".pl-vues"], chapitre: "planning", textes: {
    fr: ["Liste ou calendrier", "Deux façons de voir le planning. Dans le calendrier, des points de couleur marquent les jours d'activité ; un clic sur un jour montre son programme."],
    nl: ["Lijst of kalender", "Twee manieren om de planning te bekijken. In de kalender tonen gekleurde stippen de dagen met activiteiten; klik op een dag voor het programma."],
    en: ["List or calendar", "Two ways to view the schedule. In the calendar, coloured dots mark activity days; click a day to see its programme."],
  } },
  { page: "/actions/planning", cibles: [".pl-filtres"], chapitre: "planning", textes: {
    fr: ["Filtrer par catégorie", "Chaque activité a une catégorie, avec sa couleur et son icône : on n'affiche que ce qui nous intéresse."],
    nl: ["Filteren op categorie", "Elke activiteit heeft een categorie, met eigen kleur en icoon: toon alleen wat u interesseert."],
    en: ["Filter by category", "Each activity has a category with its own colour and icon: show only what interests you."],
  } },
  { page: "/actions/planning", cibles: [".pl-partie:has(#pl-forts)"], chapitre: "planning", textes: {
    fr: ["À ne pas manquer", "Les temps forts (événements exceptionnels) sont mis en avant ici et sur l'accueil, deux mois à l'avance, avec les places restantes quand on s'inscrit en ligne. S'il n'y en a pas encore, la visite ajoute une activité de démonstration en exemple."],
    nl: ["Niet te missen", "De hoogtepunten (uitzonderlijke evenementen) worden hier en op de startpagina twee maanden vooraf in de kijker gezet, met de resterende plaatsen als u online kunt inschrijven. Zijn er nog geen, dan voegt de rondleiding een demonstratieactiviteit toe als voorbeeld."],
    en: ["Don't miss", "Highlights (special events) are featured here and on the home page, two months ahead, with remaining places when online registration is open. If there are none yet, the tour adds a demonstration activity as an example."],
  } },
  { page: "/actions/planning", cibles: [".pl-partie:has(#pl-hebdo)"], chapitre: "planning", textes: {
    fr: ["Chaque semaine", "Les activités régulières, avec leur jour et leur heure. « En ce moment » s'affiche pendant qu'une activité a lieu."],
    nl: ["Elke week", "De vaste activiteiten, met dag en uur. Een label toont wanneer een activiteit nu bezig is."],
    en: ["Every week", "Regular activities, with their day and time. A label shows when an activity is happening right now."],
  } },
  { page: "/actions/planning", cibles: [".pl-partie:has(#pl-agenda)"], chapitre: "planning", textes: {
    fr: ["L'agenda, semaine par semaine", "Toutes les séances, y compris celles des activités de chaque semaine. On choisit un mois, puis tout le mois ou semaine par semaine avec les flèches. L'agenda s'ouvre sur la semaine en cours (ou la prochaine qui a des activités). Des étiquettes indiquent si l'inscription est obligatoire ou seulement souhaitée."],
    nl: ["De agenda, week per week", "Alle sessies, ook die van de wekelijkse activiteiten. Kies een maand, dan de hele maand of week per week met de pijlen. De agenda opent op de huidige week (of de eerstvolgende week met activiteiten). Labels tonen of inschrijven verplicht of enkel gewenst is."],
    en: ["The diary, week by week", "Every session, including those of weekly activities. Choose a month, then the whole month or week by week with the arrows. The diary opens on the current week (or the next one with activities). Labels show whether registration is required or only recommended."],
  } },

  // ---------- Fiche d'une activité (vraie activité avec inscription en ligne, sinon démonstration) ----------
  { page: PAGE_ACTIVITE, cibles: [".pl-fiche-tete"], chapitre: "activite", textes: {
    fr: ["Nouveau : l'inscription en ligne", "Pour certaines activités, comme celle-ci, on s'inscrit directement sur le site ; les places restantes se mettent à jour toutes seules. Chaque activité a sa page : description, photos, qui l'anime, pour qui, prix éventuel."],
    nl: ["Nieuw: online inschrijven", "Voor sommige activiteiten, zoals deze, schrijft u zich rechtstreeks via de website in; de resterende plaatsen worden vanzelf bijgewerkt. Elke activiteit heeft een eigen pagina: beschrijving, foto's, wie ze begeleidt, voor wie, eventuele prijs."],
    en: ["New: online registration", "For some activities, like this one, you can register directly on the website; remaining places update automatically. Each activity has its own page: description, photos, who leads it, who it is for, any price."],
  }, textesDemo: {
    fr: ["Nouveau : l'inscription en ligne", "Pour certaines activités, on s'inscrit directement sur le site ; les places restantes se mettent à jour toutes seules. Voici une activité imaginaire, pour la démonstration. Chaque activité a sa page : description, photos, qui l'anime, pour qui, prix éventuel."],
    nl: ["Nieuw: online inschrijven", "Voor sommige activiteiten schrijft u zich rechtstreeks via de website in; de resterende plaatsen worden vanzelf bijgewerkt. Hier een denkbeeldige activiteit, voor de demonstratie. Elke activiteit heeft een eigen pagina: beschrijving, foto's, wie ze begeleidt, voor wie, eventuele prijs."],
    en: ["New: online registration", "For some activities, you can register directly on the website; remaining places update automatically. Here is an imaginary activity, for the demonstration. Each activity has its own page: description, photos, who leads it, who it is for, any price."],
  } },
  { page: PAGE_ACTIVITE, cibles: [".pl-fiche-infos"], chapitre: "activite", textes: {
    fr: ["Infos pratiques et dates", "Lieu, horaires et prochaines dates (séances annulées ou déplacées bien indiquées). « Ajouter à mon agenda » les met dans le calendrier du téléphone."],
    nl: ["Praktische info en data", "Plaats, uren en volgende data (geannuleerde of verplaatste sessies duidelijk aangegeven). \"Toevoegen aan mijn agenda\" zet ze in de agenda van uw smartphone."],
    en: ["Practical details and dates", "Place, times and next dates (cancelled or moved sessions clearly shown). \"Add to my calendar\" puts them in your phone's calendar."],
  }, textesDemo: {
    fr: ["Infos pratiques et dates", "Lieu, horaires et prochaines dates (séances annulées ou déplacées bien indiquées). Sur les vraies activités, « Ajouter à mon agenda » les met dans le calendrier du téléphone."],
    nl: ["Praktische info en data", "Plaats, uren en volgende data (geannuleerde of verplaatste sessies duidelijk aangegeven). Bij echte activiteiten zet \"Toevoegen aan mijn agenda\" ze in de agenda van uw smartphone."],
    en: ["Practical details and dates", "Place, times and next dates (cancelled or moved sessions clearly shown). On real activities, \"Add to my calendar\" puts them in your phone's calendar."],
  } },
  { page: PAGE_ACTIVITE, cibles: [".pl-inscrire"], chapitre: "activite", textes: {
    fr: ["S'inscrire", "On choisit sa séance s'il y en a plusieurs, puis nom, prénom, téléphone, et un e-mail si on le souhaite (confirmation et lien pour annuler). Quand c'est complet, liste d'attente automatique : si une place se libère, la personne suivante est prévenue et a 48 heures pour confirmer. Pour d'autres activités, l'inscription est seulement souhaitée, ou l'on peut simplement signaler « Je compte venir » (prénom seulement). Attention : ce formulaire est réel, une inscription envoyée ici compte vraiment."],
    nl: ["Inschrijven", "U kiest een sessie als er meerdere zijn, dan naam, voornaam, telefoon, en eventueel een e-mailadres (bevestiging en link om te annuleren). Is het volzet, dan is er een automatische wachtlijst: komt er een plaats vrij, dan krijgt de volgende persoon bericht en heeft 48 uur om te bevestigen. Voor andere activiteiten is inschrijven enkel gewenst, of kunt u gewoon \"Ik kom\" laten weten (alleen voornaam). Let op: dit formulier is echt, een inschrijving hier telt echt."],
    en: ["Registering", "Choose a session if there are several, then surname, first name, phone, and an e-mail if wished (confirmation and a link to cancel). When it is full, there is an automatic waiting list: if a place frees up, the next person is notified and has 48 hours to confirm. For other activities, registration is only recommended, or you can simply say \"I plan to come\" (first name only). Please note: this form is real, a registration sent here really counts."],
  }, textesDemo: {
    fr: ["S'inscrire", "On choisit sa séance : ici, la première est complète (liste d'attente), les autres ont encore des places. Puis nom, prénom, téléphone, et un e-mail si on le souhaite (confirmation et lien pour annuler). Liste d'attente automatique : quand une place se libère, la personne suivante est prévenue et a 48 heures pour confirmer. L'organisateur·rice est averti·e des changements et suit les inscrits dans l'espace d'administration (liste imprimable)."],
    nl: ["Inschrijven", "U kiest een sessie: hier is de eerste volzet (wachtlijst), de andere hebben nog plaats. Dan naam, voornaam, telefoon, en eventueel een e-mailadres (bevestiging en link om te annuleren). Automatische wachtlijst: komt er een plaats vrij, dan krijgt de volgende persoon bericht en heeft 48 uur om te bevestigen. De organisator wordt verwittigd bij wijzigingen en volgt de inschrijvingen in de beheeromgeving (afdrukbare lijst)."],
    en: ["Registering", "Choose a session: here the first is full (waiting list), the others still have places. Then surname, first name, phone, and an e-mail if wished (confirmation and a link to cancel). Automatic waiting list: when a place frees up, the next person is notified and has 48 hours to confirm. The organiser is notified of changes and follows registrations in the admin area (printable list)."],
  } },

  // ---------- Petite enfance ----------
  { page: "/actions/petite-enfance", cibles: [".pe-activites"], chapitre: "petiteEnfance", textes: {
    fr: ["Petite enfance : trois ateliers réunis", "Nouveau : La Récré, l'éveil musical et l'atelier de psychomotricité sont regroupés sur une seule page, pour les 0-3 ans et leurs parents."],
    nl: ["Jonge kinderen: drie activiteiten samen", "Nieuw: La Récré, muzikale ontdekking en psychomotoriek staan samen op één pagina, voor 0- tot 3-jarigen en hun ouders."],
    en: ["Early childhood: three activities together", "New: La Récré, music discovery and the psychomotor workshop are grouped on one page, for 0 to 3-year-olds and their parents."],
  } },
  { page: "/actions/petite-enfance", cibles: [".pe-activite"], chapitre: "petiteEnfance", textes: {
    fr: ["Chaque atelier", "En un coup d'œil : quand, pour qui, comment ; des photos (avec l'accord écrit des parents) ; et une page détaillée pour en savoir plus."],
    nl: ["Elke activiteit", "In één oogopslag: wanneer, voor wie, hoe; foto's (met schriftelijke toestemming van de ouders); en een uitgebreide pagina voor meer info."],
    en: ["Each activity", "At a glance: when, for whom, how; photos (with parents' written consent); and a detailed page to find out more."],
  } },
  { page: "/actions/petite-enfance", cibles: [".pe-bas"], chapitre: "petiteEnfance", textes: {
    fr: ["Flyer et contact", "Le flyer à télécharger, le contact direct de la petite enfance et nos partenaires."],
    nl: ["Flyer en contact", "De flyer om te downloaden, het rechtstreekse contact voor jonge kinderen en onze partners."],
    en: ["Flyer and contact", "The flyer to download, direct contact for early childhood and our partners."],
  } },

  // ---------- La maison médicale ----------
  { page: "/philosophie", cibles: [".page-entete .titre-page"], chapitre: "maison", textes: {
    fr: ["Notre philosophie et notre histoire", "Une seule page : d'abord pourquoi nous avons choisi le forfait (financer la santé plutôt que la maladie), puis notre histoire depuis 1981. On y arrive depuis le bas de l'accueil et le pied de chaque page."],
    nl: ["Onze visie en ons verhaal", "Eén pagina: eerst waarom we voor het forfait kozen (gezondheid financieren in plaats van ziekte), daarna ons verhaal sinds 1981. Bereikbaar onderaan de startpagina en via de voettekst van elke pagina."],
    en: ["Our philosophy and our history", "A single page: first why we chose the flat fee (funding health rather than illness), then our story since 1981. You can reach it from the bottom of the home page and the footer of every page."],
  } },
  { page: "/philosophie", cibles: [".frise"], chapitre: "maison", textes: {
    fr: ["Notre histoire", "Plus de 40 ans en frise chronologique : des débuts en 1981 aux locaux agrandis en 2022."],
    nl: ["Ons verhaal", "Meer dan 40 jaar als tijdlijn: van het begin in 1981 tot de vergrote lokalen in 2022."],
    en: ["Our history", "More than 40 years as a timeline: from the beginning in 1981 to the enlarged premises in 2022."],
  } },
  { page: "/contact", cibles: [".cartes-contact"], chapitre: "maison", textes: {
    fr: ["Contacts", "Adresse, téléphone, e-mail et horaires."],
    nl: ["Contact", "Adres, telefoon, e-mail en openingsuren."],
    en: ["Contact", "Address, phone, e-mail and opening hours."],
  } },
  { page: "/contact", cibles: [dv("pied")], chapitre: "maison", textes: {
    fr: ["En bas de chaque page", "Nos coordonnées et les liens utiles (FAQ, contact, notre philosophie et notre histoire, politique de confidentialité), et le lien pour relancer cette visite."],
    nl: ["Onderaan elke pagina", "Onze contactgegevens en nuttige links (FAQ, contact, onze visie en ons verhaal, privacybeleid), en de link om deze rondleiding opnieuw te starten."],
    en: ["At the bottom of every page", "Our contact details and useful links (FAQ, contact, our philosophy and our history, privacy policy), and the link to restart this tour."],
  } },
  { page: "/contact", cibles: [], chapitre: "maison", textes: {
    fr: ["Bonne visite !", "C'est la fin du tour. Le site fonctionne aussi bien sur téléphone que sur ordinateur."],
    nl: ["Veel plezier!", "Dit is het einde van de rondleiding. De website werkt even goed op smartphone als op computer."],
    en: ["Enjoy the website!", "That's the end of the tour. The website works just as well on a phone as on a computer."],
  } },
];

/** Étape du bandeau d'alerte : le bandeau y rejoue son animation (et un bandeau de démonstration s'affiche s'il n'y en a aucun). */
export const ETAPE_BANDEAU = etapesVisite.findIndex((e) => e.cibles.includes(".alerte"));

export const chapitresVisite: Record<Chapitre, Record<Locale, string>> = {
  accueil: { fr: "Accueil", nl: "Startpagina", en: "Home" },
  equipe: { fr: "L'équipe", nl: "Het team", en: "The team" },
  pratique: { fr: "En pratique", nl: "Praktisch", en: "Practical" },
  planning: { fr: "Planning des activités", nl: "Activiteitenplanning", en: "Activity schedule" },
  activite: { fr: "Une activité", nl: "Een activiteit", en: "An activity" },
  petiteEnfance: { fr: "Petite enfance", nl: "Jonge kinderen", en: "Early childhood" },
  maison: { fr: "La maison médicale", nl: "Het wijkgezondheidscentrum", en: "The health centre" },
};

export const boutonsVisite: Record<Locale, { commencer: string; nonMerci: string; suivant: string; precedent: string; terminer: string; fermer: string; lienPied: string }> = {
  fr: { commencer: "Faire la visite guidée", nonMerci: "Découvrir le site", suivant: "Suivant", precedent: "Précédent", terminer: "Terminer", fermer: "Fermer la visite", lienPied: "Visite guidée du site" },
  nl: { commencer: "Rondleiding starten", nonMerci: "Naar de website", suivant: "Volgende", precedent: "Vorige", terminer: "Afsluiten", fermer: "Rondleiding sluiten", lienPied: "Rondleiding door de website" },
  en: { commencer: "Take the tour", nonMerci: "Explore the website", suivant: "Next", precedent: "Back", terminer: "Finish", fermer: "Close the tour", lienPied: "Website tour" },
};

/** Bandeau de démonstration, affiché seulement à l'étape du bandeau s'il n'y a aucun bandeau en cours. */
export const bandeauDemo: Record<Locale, string> = {
  fr: "Exemple : la maison médicale sera exceptionnellement fermée le … (bandeau de démonstration, visible seulement pendant la visite guidée).",
  nl: "Voorbeeld: het wijkgezondheidscentrum zal uitzonderlijk gesloten zijn op … (demonstratiebanner, alleen zichtbaar tijdens de rondleiding).",
  en: "Example: the health centre will exceptionally be closed on … (demonstration banner, only visible during the website tour).",
};
