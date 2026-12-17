// Données d'EXEMPLE pour regarder la mise en page du planning sur les liens de prévisualisation,
// tant que la base de données n'a pas la structure du planning. Jamais affichées sur le site en ligne
// (voir lib/planning-public.ts). Les titres portent la mention « exemple » : ce ne sont pas de vraies activités.
import type { Activite, Categorie } from "@/lib/planning";

const t = (fr: string, nl: string, en: string) => ({ fr, nl, en });
const vide = t("", "", "");

export function exemplesPlanning(): { activites: Activite[]; categories: Categorie[] } {
  const categories: Categorie[] = [
    { id: "00000000-0000-4000-8000-000000000001", nom: t("Bouger", "Bewegen", "Get moving"), couleur: "vert", icone: "bouger", ordre: 1, masquee: false },
    { id: "00000000-0000-4000-8000-000000000002", nom: t("Ateliers et rencontres", "Workshops en ontmoetingen", "Workshops and meetings"), couleur: "bordeaux", icone: "discussion", ordre: 2, masquee: false },
    { id: "00000000-0000-4000-8000-000000000003", nom: t("Parents-enfants", "Ouders en kinderen", "Parents and children"), couleur: "gris", icone: "enfants", ordre: 3, masquee: false },
  ];
  const base = { blocs: [], lieu_langues: {} as Activite["lieu_langues"], public_vise: vide, publics: [] as Activite["publics"], poles: [] as Activite["poles"], gratuit: true, prix: null, pauses: [], exceptions: [], premiere_date: null, derniere_date: null, vitrine: true, publiee: true,
    temps_fort: false, annonce_des: null, inscription_requise: false, inscription_souhaitee: false, intention_venue: false, infos_inscription: vide, inscription_avant: null, places: null, places_restantes: null, anime_par: vide,
    inscription_en_ligne: false, inscription_mode: "cycle" as const, liste_attente: false, inscriptions_fermees: false, compte_inscriptions: {} };
  const texte = (fr: string, nl: string, en: string) => [{ id: "b1", type: "texte" as const, textes: t(fr, nl, en) }];
  const activites: Activite[] = [
    {
      ...base, id: "00000000-0000-4000-9000-000000000001", categorie_id: categories[2].id,
      titre: t("Rencontre parents-bébés (exemple)", "Ontmoeting ouders-baby's (voorbeeld)", "Parents and babies meet-up (example)"),
      description: t("Un moment d'éveil et d'échange pour les tout-petits et leurs parents.", "Een moment van ontdekken en uitwisselen voor de kleintjes en hun ouders.", "A time to play and share for little ones and their parents."),
      blocs: texte("Texte d'exemple : ici, Séverine décrit l'activité.", "Voorbeeldtekst: hier beschrijft Séverine de activiteit.", "Example text: Séverine describes the activity here."),
      public_vise: t("Parents et bébés", "Ouders en baby's", "Parents and babies"), publics: ["0-3"],
      anime_par: t("Prénom, psychomotricienne (exemple)", "Voornaam, psychomotoricienne (voorbeeld)", "First name, psychomotor therapist (example)"),
      lieu_type: "mme", lieu: "Salle commune", lieu_langues: { nl: "Gemeenschappelijke zaal", en: "Common room" }, heure_debut: "10:30", heure_fin: "11:30",
      repetition: { premier: "2026-11-02", frequence: "semaine", intervalle: 1, jours: [0], mensuel: "rang", fin: { type: "date", date: "2027-06-28" } },
      pauses: [{ du: "2026-12-21", au: "2027-01-03" }], exceptions: [{ date: "2026-12-14", annulee: true }],
    },
    {
      ...base, id: "00000000-0000-4000-9000-000000000002", categorie_id: categories[0].id,
      titre: t("Marche santé (exemple)", "Gezondheidswandeling (voorbeeld)", "Health walk (example)"),
      description: t("Une balade à un rythme doux, ouverte à tous.", "Een wandeling op een rustig tempo, voor iedereen.", "A gentle-paced walk, open to all."),
      blocs: texte("Texte d'exemple.", "Voorbeeldtekst.", "Example text."),
      lieu_type: "ailleurs", lieu: "Départ devant la maison médicale", lieu_langues: { nl: "Vertrek voor het wijkgezondheidscentrum", en: "Departure in front of the health centre" }, heure_debut: "14:00", heure_fin: "15:30",
      repetition: { premier: "2026-11-04", frequence: "semaine", intervalle: 2, jours: [2], mensuel: "rang", fin: { type: "nombre", n: 14 } },
      poles: ["kinesitherapie", "actrices-en-sante"],
    },
    {
      ...base, id: "00000000-0000-4000-9000-000000000003", categorie_id: categories[1].id,
      titre: t("Atelier « Bien dormir » (exemple)", "Workshop 'Goed slapen' (voorbeeld)", "'Sleep well' workshop (example)"),
      description: t("Comprendre son sommeil et trouver des pistes concrètes.", "Je slaap begrijpen en concrete tips vinden.", "Understand your sleep and find practical ideas."),
      blocs: texte("Texte d'exemple.", "Voorbeeldtekst.", "Example text."),
      lieu_type: "mme", lieu: null, lieu_langues: {}, heure_debut: "18:00", heure_fin: "19:30",
      repetition: { premier: "2026-11-19", frequence: "mois", intervalle: 1, jours: [3], mensuel: "rang", fin: { type: "nombre", n: 6 } },
    },
    {
      ...base, id: "00000000-0000-4000-9000-000000000005", categorie_id: categories[1].id,
      titre: t("Conférence santé (exemple)", "Gezondheidslezing (voorbeeld)", "Health talk (example)"),
      description: t("Un temps fort, mis en avant à l'avance, avec inscription.", "Een hoogtepunt, vooraf aangekondigd, met inschrijving.", "A highlight, announced in advance, with registration."),
      blocs: texte("Texte d'exemple.", "Voorbeeldtekst.", "Example text."),
      lieu_type: "mme", lieu: null, lieu_langues: {}, heure_debut: "19:00", heure_fin: "20:30",
      repetition: { premier: "2027-01-14", frequence: "une", intervalle: 1, jours: [3], mensuel: "rang", fin: { type: "nombre", n: 1 } },
      poles: ["medecine-generale", "kinesitherapie"],
      temps_fort: true, annonce_des: "2026-11-15", inscription_requise: true, places: 30, places_restantes: 4, inscription_avant: "2027-01-08",
      anime_par: t("Dr Exemple, médecin généraliste (exemple)", "Dr Voorbeeld, huisarts (voorbeeld)", "Dr Example, GP (example)"),
      infos_inscription: t("À l'accueil (exemple).", "Aan het onthaal (voorbeeld).", "At reception (example)."),
    },
    {
      ...base, id: "00000000-0000-4000-9000-000000000006", categorie_id: categories[0].id,
      titre: t("Fête de quartier (exemple)", "Buurtfeest (voorbeeld)", "Neighbourhood party (example)"),
      description: t("Un temps fort sans inscription.", "Een hoogtepunt zonder inschrijving.", "A highlight with no registration."),
      blocs: texte("Texte d'exemple.", "Voorbeeldtekst.", "Example text."),
      lieu_type: "ailleurs", lieu: "Parc (exemple)", heure_debut: "14:00", heure_fin: "18:00",
      repetition: { premier: "2026-12-12", frequence: "une", intervalle: 1, jours: [5], mensuel: "rang", fin: { type: "nombre", n: 1 } },
      temps_fort: true,
    },
    {
      ...base, id: "00000000-0000-4000-9000-000000000004", categorie_id: categories[0].id,
      titre: t("Gym douce (exemple)", "Zachte gym (voorbeeld)", "Gentle exercise (example)"),
      description: t("Activité terminée, pour montrer la section « Déjà réalisé ».", "Afgelopen activiteit, om de rubriek 'Al gedaan' te tonen.", "Finished activity, to show the 'Past activities' section."),
      lieu_type: "mme", lieu: null, lieu_langues: {}, heure_debut: "09:30", heure_fin: "10:30",
      repetition: { premier: "2026-09-01", frequence: "semaine", intervalle: 1, jours: [1], mensuel: "rang", fin: { type: "date", date: "2026-10-27" } },
    },
  ];
  return { activites, categories };
}
