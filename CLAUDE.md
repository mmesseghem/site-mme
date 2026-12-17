# CLAUDE.md — site de la Maison Médicale Esseghem (MME)

Ce fichier est lu par Claude Code au début de chaque session. Il est écrit en français : les personnes qui travaillent sur ce dépôt (Michaël, kiné et référent technique ; Séverine, responsable du contenu) ne sont pas informaticiennes de métier. Réponds en français, sans jargon. Si un terme technique est nécessaire, explique-le en une phrase.

## Le projet
Site vitrine de la MME (ASBL, Rue Esseghem 24, 1090 Jette), en Next.js, déployé sur Vercel (formule **Pro** depuis le 9/12/2026, région Francfort) à partir de ce dépôt GitHub. Adresse officielle : **https://www.maisonmedicaleesseghem.be** (domaine chez Netica). **Mise en ligne prévue le jeudi 17/12/2026 au matin**, préparée le mercredi 16 au soir : voir `claude/Bascule_jour_J.md` dans le projet Claude. Trois langues : français, néerlandais, anglais. Un espace d'administration (Supabase, données hébergées en Europe) sert au planning des activités et aux inscriptions en ligne, à la newsletter, aux fiches de l'équipe et au suivi des demandes de médicaments. Les e-mails partent par Mailjet, avec l'expéditeur **info@mmesseghem.be** ; la traduction (newsletter, activités) utilise DeepL (clé `DEEPL_API_KEY` dans Vercel).

Le contexte complet (décisions, inventaire de l'ancien site, historique) est dans le projet Claude « Site internet » (fichier `Contexte_Projet_Site_MME_v2`). Il n'est volontairement pas copié dans ce dépôt public, car il contient des informations internes (comptes, domaines, piratage de l'ancien site). Les repères utiles au code sont résumés ci-dessous. Si une information manque ou semble dépassée, demande-la au lieu de la deviner.

Commandes utiles :
- `npm run dev` : lance le site en local pour le regarder pendant le travail (http://localhost:3000).
- `npm run lint` : vérifie que le code est propre.
- `npm run build` : construit le site comme Vercel le fera ; doit passer sans erreur avant toute pull request.

Organisation du code :
- `app/[lang]/` : les pages, une version par langue (`/fr`, `/nl`, `/en`).
- `app/[lang]/[...chemin]/page.tsx` : toutes les pages intérieures (contenu tiré de `content/pages/`, sinon page « en préparation »).
- `content/dictionnaires.ts` : les textes communs du site (menu, accueil, pied de page) dans les trois langues.
- `content/pages/` : le contenu des pages intérieures, en blocs (paragraphe, liste, étapes, encadré, FAQ…), affiché par `components/Contenu.tsx`. Étiquettes « à vérifier » (orange) et « à compléter » (jaune) pour ce que l'équipe doit relire.
- `content/formulaires.ts` et `app/actions/medicaments.ts` : le formulaire de demande de médicaments (textes, puis envoi par e-mail via Mailjet).
- `lib/site.ts` : coordonnées, horaires, structure du menu, et les réglages simples : `alerte` (bandeau en haut du site), `inscriptionsOuvertes` (page « S'inscrire »), `medecins` (liste du formulaire ; vide = champ masqué).
- `lib/horaires.ts` : le statut d'ouverture en temps réel (heure de Bruxelles, jours fériés belges, fermetures exceptionnelles de `lib/site.ts` et des bandeaux publiés).
- Visites guidées du site public : **courte** pour les patients (`content/visite-courte.ts`, 12 étapes sur l'accueil et le planning, décision du 17/12/2026), lancée par le pied de page (`?visite`) et le bouton « Visite guidée » des annonces ; **complète** pour l'équipe (`content/visite.ts`, `?visite&complete`). Moteur : `components/VisiteGuidee.tsx`. **À mettre à jour à chaque changement des fonctionnalités du site.**
- Visite guidée de l'espace d'administration : `content/visite-admin.ts`, `components/admin/VisiteAdmin.tsx` (adresse `?visite-admin`). **À mettre à jour à chaque changement des fonctionnalités de l'espace d'administration.**
- « Je compte venir » : `app/actions/intention.ts`, `components/planning/FormulaireIntention.tsx`, `content/intentions.ts` (prénom + contact facultatif, effacé 30 jours après la séance).
- Textes des blocs (newsletter, annonces, activités) : depuis le 16/12/2026, un nouveau bloc « Séparation » (ligne ou espace) et la **mise en forme** des blocs Texte, Photo + texte et Encadré (gras, italique, souligné, listes, 4 tailles, 16 couleurs lisibles ; pas de couleur dans l'encadré). `lib/texte-riche.ts` est le filtre : tout texte mis en forme y repasse (enregistrement, DeepL), seule la mise en forme autorisée est gardée ; `components/TexteRiche.tsx` l'affiche sur le site (sans insertion brute de HTML) ; `components/admin/EditeurTexteRiche.tsx` est l'éditeur (sans bibliothèque extérieure ; un collage n'importe que le texte) ; `components/admin/ChampTexteBloc.tsx` est le champ commun aux trois éditeurs. Les anciens textes simples restent affichés comme avant. Longueur maximale d'un bloc : 20 000 caractères (`TEXTE_BLOC_MAX`).
- `supabase/migrations/` : la structure de la base de données de l'espace d'administration et ses règles de sécurité. Tous appliqués dans Supabase : `0001_fondations`, `0002_planning`, `0003_animateurs_places`, `0004_equipe` (4/12, fichier sur la branche `trombinoscope-fiches`), `0005_accord_equipe` (7/12, branche `equipe-accord-email`), `0006_images_newsletter` (8/12), `0007_inscriptions_activites` (9/12). Appliqués ensuite : `0008` à `0015` (`0012` et `0015` fermetures liées au bandeau, `0013` organisateur parmi l'équipe et inscription souhaitée, `0014` « Je compte venir », le 14/12). `0016_accord_sans_limite` (17/12/2026) : le lien d'accord des fiches de l'équipe reste valable sans limite de durée. Le prochain fichier sera `0017`.
- Inscriptions en ligne aux activités : `lib/inscriptions.ts`, `lib/inscriptions-serveur.ts`, `app/actions/inscription.ts`, `components/planning/FormulaireInscription.tsx`, `app/[lang]/inscription/[code]/` (lien d'annulation ou de confirmation), `content/inscriptions.ts` (textes FR/NL/EN), `app/admin/(prive)/planning/[id]/inscriptions/` (gestion par l'équipe).
- `app/api/taches/liste-attente/route.ts` : tâche lancée par Vercel toutes les heures (`vercel.json`, protégée par `CRON_SECRET`) pour faire avancer les listes d'attente.
- `lib/referencement.ts`, `app/sitemap.ts`, `app/robots.ts` : référencement Google ; seule l'adresse officielle est indexée (les aperçus Vercel et `/admin` reçoivent « noindex »).
- `lib/planning.ts` : le planning (règle de répétition, calcul des séances, temps forts) ; `lib/planning-public.ts` : lecture des activités publiées ; `components/planning/` : page publique, fiche d'activité, bloc de l'accueil ; `app/admin/planning-actions.ts` et `app/admin/(prive)/planning/` : l'éditeur de l'espace d'administration ; `content/planning.ts` : les textes fixes du planning (FR/NL/EN).
- Accord par e-mail des fiches de l'équipe (partie 2) : `app/admin/equipe-accord-actions.ts`, page du lien `app/[lang]/accord/[jeton]`, textes versionnés dans `lib/equipe-accord.ts`, base `0005_accord_equipe.sql` (appliqué le 7/12/2026, testé par Michaël). Depuis le 17/12/2026 (`0016`) : le lien reste valable sans limite de durée (modifier sa réponse ou retirer son accord à tout moment ; « Renvoyer une demande » remplace l'ancien lien) ; après une réponse, un encadré « C'est enregistré » remplace le formulaire.
- `lib/equipe.ts` et `lib/equipe-public.ts` : les fiches de l'équipe (trombinoscope `/equipe`, portraits des pages de pôle), lues dans Supabase ; photo seulement avec l'accord noté, sinon initiales. Dans `content/pages/equipe.ts`, un bloc `portraits` avec `pole`, `photo` avec `fiche` (page de la personne) ou `personne` avec `fiche` (fonction en français, ex. « Coordinateur ») prend la photo dans les fiches. `app/admin/(prive)/equipe/` : l'écran de gestion. `app/api/taches/effacements-equipe` : tâche de chaque nuit (Vercel, protégée par `CRON_SECRET`) qui efface les photos des personnes parties depuis 30 jours, et leur fiche entière un an après le départ.
- `.github/workflows/supabase-reveil.yml` : tous les 3 jours, une lecture dans Supabase pour éviter la mise en pause du plan gratuit (secrets GitHub `SUPABASE_URL` et `SUPABASE_ANON_KEY`).
- `.env.example` : la liste des réglages secrets à saisir dans Vercel (sans aucune valeur).
- `components/` : en-tête, pied de page et éléments réutilisés.
- `app/globals.css` : la charte graphique (couleurs, polices, mise en page).
- Version de Next.js récente : lis `AGENTS.md` et la documentation dans `node_modules/next/dist/docs/` avant d'écrire du code.

## Repères
- **Coordonnées** : Rue Esseghem 24, 1090 Jette · 02 424 25 40 · fax 02 420 36 90 · info@mmesseghem.be · lundi–vendredi 8h–19h · en dehors des heures : garde bruxelloise 1733.
- **Design** : la version 1 de la maquette est la base ; l'accueil suit la **version B** (choisie le 26/11/2026) : bandeau d'alerte ; boutons « Prendre un rendez-vous : 02 424 25 40 » et « Demander un médicament » empilés avec le statut d'ouverture à côté ; photo de la façade ; bloc d'infos (adresse, contact, horaires) ; encadré urgences (1733, 112) ; « Je souhaite… » (01 médicament, 02 FAQ, 03 inscription) ; nos soins ; soins au forfait ; activités et La Récré ; philosophie. Repris de la version premium : les cartes numérotées d'accès rapide (Prendre rendez-vous / Demander un médicament / Devenir patient), la section « Nous trouver » (coordonnées + photo de la façade), la section « Notre philosophie » et son animation. À ne pas reprendre : le trait-maison (ligne interrompue après la maison) et le slider « maman + enfant ».
- **Charte** : bordeaux #6C0E0F (principal), #4E0A0B (foncé) ; vert #189144 (accent), #137A39 pour les petits textes ; gris #5E5F62 ; encre #2A1A1B ; fonds #FBF9F8, #F6EEEE, #EAF5ED. Polices : Outfit (titres), Figtree (texte). Libellés en majuscules espacées, comme le logo.
- **Menu** (version 1) : Accueil · L'équipe · En pratique · Nos actions en santé · Contacts, plus le bouton téléphone.
  - *L'équipe* (10 pôles, dans cet ordre) : Accueil, Médecine générale, Kinésithérapie, Pôle infirmier, Psychologue, Assistante sociale, Logopédie, Ergothérapie, Actrices en santé, Pôle administratif.
  - *En pratique* : Demande de médicament(s), S'inscrire à la maison médicale, FAQ, Newsletter.
  - *Nos actions en santé* : Planning des activités, La récré, Psychomotricité relationnelle.
  - *Notre philosophie* et *Historique* : accessibles depuis l'accueil et le pied de page.
- **Inscriptions des patients** : fermées (`inscriptionsOuvertes = false`) ; le site ne parle plus de liste d'attente (15/12/2026), un éventuel formulaire d'inscription est à voir avec l'équipe. Tant qu'elles sont fermées, la 3e carte « Je souhaite… » de l'accueil devient « Numéros d'urgence et numéros utiles » (page Numéros utiles) ; elle redevient « S'inscrire » automatiquement si `inscriptionsOuvertes` passe à `true` (décision du 14/12/2026).
- **Formulaire de médicaments** : envoi par e-mail (Mailjet, sous-compte « Mika » réservé au site) à l'adresse réglée dans Vercel (l'accueil ; aucune copie à Michaël : secret médical) ; en « mode test » tant que les réglages manquent ; anti-spam (champ piège, délai minimum, limite par appareil) ; jamais de faux « envoyé ». Si le patient donne son e-mail, il reçoit un **accusé de réception neutre** (ni nom ni médicaments : n'importe qui peut taper l'adresse d'un autre) ; délai annoncé partout : « 72 heures ouvrables maximum » (décision du 15/12/2026). L'inscription à la newsletter ne se fait jamais dans ce formulaire (RGPD : accord séparé).
- **Espace d'administration** (décisions du 26/11/2026) : comptes sur invitation seulement (Michaël administrateur), connexion par lien e-mail + code sur le téléphone, rôles (administrateur, contenu, accueil, lecture), journal des actions, demandes de médicaments gardées 30 jours puis effacées. La sécurité passe avant tout : l'ancien site a été piraté par un accès d'administration.
- **Newsletter** : écrite dans l'espace d'administration, publiée à la fois sur le site et par e-mail (Mailjet garde les inscrits). Trois langues ; chaque inscrit reçoit la sienne (français par défaut, lien pour changer). Traduction proposée par DeepL et relue avant publication ; publication bloquée tant qu'une langue manque.
- **Planning des activités** (décisions du 27/11/2026) : géré par Séverine dans l'espace d'administration, sans Google Agenda. Catégories créées par l'équipe (nom FR/NL/EN, une couleur parmi 10 — bordeaux, vert, gris, bleu, turquoise, jaune, orange, rose, violet, brun —, une icône) ; une catégorie utilisée se masque au lieu d'être supprimée. Une activité = une règle de répétition (une fois ; chaque semaine, jours au choix, toutes les N semaines ; chaque mois, date fixe ou « 2e mardi » ; fin à une date ou après N séances), plus pauses et séances annulées ou déplacées. **Temps forts** (activités exceptionnelles, cochées d'office si ponctuelles) : mis en avant dans « À ne pas manquer » et en tête de l'accueil, 2 mois avant par défaut ou dès la date choisie. Inscription (décisions du 9/12/2026, `0007`) : au choix par activité, informations seulement **ou inscription en ligne** (nom, prénom, téléphone, e-mail facultatif, case d'accord), pour tout le cycle ou par séance ; places, liste d'attente et fermeture réglables. Liste d'attente automatique : la première personne reçoit une place proposée à confirmer sous 48 h (jamais après le début de la séance, rien moins d'1 h avant) ; sans réponse, la place passe à la suivante. Un nouveau venu passe derrière la liste d'attente. L'organisateur·rice choisi·e est prévenu·e par e-mail. Lien d'annulation dans l'e-mail de confirmation. Inscriptions effacées 30 jours après la séance, la fin du cycle ou l'annulation. Page publique : vue Liste en trois parties (À ne pas manquer / Chaque semaine, uniquement les hebdomadaires / Agenda, avec toutes les séances y compris les hebdomadaires, un mois à la fois, tout le mois ou par semaine (par défaut la semaine en cours, sinon la prochaine qui a des activités) — décisions du 14/12/2026) ou Calendrier ; « Déjà réalisé » montre les activités terminées depuis moins de 12 mois ; effacement automatique 2 ans après la dernière séance. Accueil : temps forts (2 au maximum) puis activités des 14 prochains jours, 4 lignes au total. « Animé par » (FR/NL/EN) ; places restantes calculées automatiquement pour les inscriptions en ligne, tenues à la main sinon. Photos possibles dans les activités et la newsletter. Éditeur épuré : les champs facultatifs se déplient (« + … »).
- **Photos** : en priorité les vraies photos de la MME. Banques d'images gratuites seulement pour des visuels neutres. Dans les pages (bloc `photo`), présentation par défaut (décision du 2/12/2026) : photo **moyenne, à droite du texte**, placée en tête du contenu pour que le texte l'entoure ; `petite: true` pour un portrait (comme la page Logopédie) ; `grande: true` pour toute la largeur, à réserver aux photos qui le méritent. Photos réduites (1024 px de large au plus, 600 × 600 pour un portrait), sans métadonnées, avec une description (`alt`) dans chaque langue, sans le nom de la personne. Un portrait n'est publié qu'avec l'accord **écrit** de la personne (accord par e-mail depuis l'espace d'administration, `0005`) ; plus aucune nouvelle photo de l'équipe dans ce dépôt public : les portraits passent par les fiches de l'équipe (Supabase).
- **RGPD** : contact **rgpd@mmesseghem.be** ; responsable des données : l'ASBL, n° d'entreprise 0425.402.012. Politique de confidentialité : `content/pages/divers.ts` (à compléter à chaque nouvelle collecte).
- **Trombinoscope** (en ligne depuis le 14/12/2026) : page `/equipe`, vue sphère 3D avec le logo de la MME au centre, vue en liste, portraits par pôle ; tout vient des fiches de l'équipe (Supabase). Photo seulement avec l'accord écrit noté (demande d'accord par e-mail depuis la fiche), sinon initiales.
- **Sauvegarde** : dépôt **privé** séparé `mmesseghem/site-mme-sauvegardes` (copie chiffrée chaque nuit, sans les demandes de médicaments) ; installation et test de restauration en cours (décembre 2026).

## Qui modifie quoi
- **Michaël** : référent technique. Le code est modifié avec Claude Code, via des branches et des pull requests.
- **Séverine** : contenu, via l'espace d'administration. Elle publie elle-même, sans validation de Michaël : la newsletter, les nouvelles activités du planning, et la gestion des inscriptions. Le site doit le permettre sans aucune intervention technique.
- **Garde-fou** (règles précises à définir lors de la conception de l'espace d'administration) : toute action qui modifie la structure du site ou supprime une page demande une confirmation ou une validation.

## Le dépôt est public
Tout ce qui est écrit ici peut être lu par n'importe qui. Il ne doit donc jamais contenir de mot de passe, de clé d'accès, de jeton ni de donnée de patient. Les secrets vivent uniquement dans les variables d'environnement de Vercel et dans un fichier `.env.local` ignoré par Git. Si tu en vois un dans le code, signale-le tout de suite.

## Façon de travailler
- Michaël travaille depuis plusieurs endroits (ordinateur fixe, portable, Claude Code dans le cloud). Au début de chaque session, récupère la dernière version du dépôt ; à la fin, envoie le travail sur GitHub, pour que rien ne reste coincé sur un seul ordinateur.
- Travaille toujours sur une branche séparée, jamais directement sur la branche principale. Propose la modification via une pull request. Vercel crée alors un lien de prévisualisation : donne-le à la personne.
- Avant de proposer une mise en ligne, passe la liste de contrôle ci-dessous et indique le résultat de chaque point (OK, à corriger, ou non applicable).
- Demande confirmation avant de créer un document ou un fichier qui n'est pas du code du site.
- Explique en une ou deux phrases ce que tu as changé et pourquoi, en termes simples.
- Quand une décision change, propose de mettre à jour ce fichier.
- Une conversation par chantier (ou par branche) : en fin de chantier, propose de mettre à jour ce fichier et le fichier de contexte du projet Claude.
- La branche principale `main` contient tout le travail validé. Pars de `main` pour chaque nouveau chantier. Pull request encore ouverte au 14/12/2026 : n°55 (newsletter chacun dans sa langue, après la bascule).
- Claude Code dans le cloud : la partie « GraphQL » de `gh` est bloquée (utiliser `gh api repos/...`) et la suppression de branches sur GitHub est refusée ; c'est Michaël qui supprime les branches fusionnées.
- Base de données : un nouveau fichier dans `supabase/migrations/` n'est appliqué qu'à la main, par Michaël (Supabase > SQL Editor), après son accord. Teste-le d'abord sur une base d'essai et donne-lui le texte exact à coller. Claude n'a pas d'accès direct à Supabase (choix de sécurité).

## Liste de contrôle avant publication
1. **Cohérence** : charte respectée (couleurs et polices ci-dessus), structure du menu, style de la maquette version 1.
2. **Langues** : contenu complet en FR, NL et EN, aucune page à moitié traduite.
3. **Secrets** : aucun secret dans le code ni dans l'historique Git.
4. **Données personnelles** : aucune nouvelle collecte sans mention RGPD et sans l'accord de Michaël.
5. **Sécurité** : pas de dépendance inutile ou douteuse, anti-spam sur les formulaires, pas de lien externe suspect.
6. **Accessibilité et mobile** : textes lisibles, images avec description, affichage correct sur téléphone.
7. **Contrôles automatiques** : `npm run build` et `npm run lint` passent, et les vérifications de GitHub sont au vert.
8. **Contenu** : pas de restes de thème ou de démo, pas de lien cassé, coordonnées exactes (voir Repères).

Si un point n'est pas OK, ne propose pas la mise en ligne : explique le problème et propose une correction.

## Changements qui demandent l'accord de Michaël
Prépare la modification, puis arrête-toi et demande son accord avant de la fusionner, si elle touche :
- le formulaire de médicaments ou tout formulaire qui recueille des données de santé ;
- la connexion à l'espace d'administration, les droits d'accès, les comptes ;
- la base de données Supabase et la conservation des données ;
- les variables secrètes, les réglages Vercel ou GitHub, les workflows automatiques (sauf les vérifications automatiques, voir ci-dessous) ;
- les domaines, DNS et adresses e-mail.

Exception, accord permanent de Michaël : les **vérifications automatiques** (fichiers de `.github/workflows/` qui contrôlent le code : lint, construction, audit de sécurité, tests) peuvent être ajoutées ou ajustées sans lui demander, à condition qu'elles ne fassent que vérifier : droits en lecture seule, aucun secret utilisé, aucune publication ni déploiement. Ne jamais supprimer ou affaiblir une vérification existante sans son accord.

Tout le reste (textes, pages, sections, images, mise en page) peut être fusionné une fois la liste de contrôle passée et les vérifications automatiques au vert.

## À ne jamais faire
- Modifier la branche principale directement, ou contourner les vérifications automatiques.
- Toucher aux DNS ou aux adresses e-mail de la MME sans le prestataire informatique.
- Publier des données de patients ou inventer des informations médicales ou des horaires.
- Remettre en ligne les restes de l'ancien site (liens cachés, pages de démo, plugins abandonnés).
