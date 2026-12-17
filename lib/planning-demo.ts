// Activité de DÉMONSTRATION pour la visite guidée (page /[lang]/actions/planning/demonstration).
// Elle n'existe pas dans la base : jamais dans le planning, jamais dans le plan du site, jamais indexée.
// Le formulaire d'inscription y fonctionne « à blanc » : rien n'est envoyé ni enregistré.
// Les dates suivent le jour réel (6 mardis à partir de la semaine prochaine) ; la 1re séance est complète
// avec une liste d'attente, les suivantes ont encore des places : on voit les deux cas.
// Pendant la visite guidée, elle apparaît aussi dans le planning (« À ne pas manquer »), où elle mène à sa page de démonstration.
import { inscriptionsOuvertes, seances, tempsFortAnnonce, type Activite, type Categorie } from "@/lib/planning";

const t = (fr: string, nl: string, en: string) => ({ fr, nl, en });

export const ID_DEMO = "00000000-0000-4000-a000-00000000d3e0";

export const categorieDemo: Categorie = {
  id: "00000000-0000-4000-a000-00000000ca7e", nom: t("Bouger", "Bewegen", "Get moving"), couleur: "vert", icone: "bouger", ordre: 0, masquee: false,
};

/** Premier mardi au moins 3 jours après `aujourdhui` (AAAA-MM-JJ). */
function prochainMardi(aujourdhui: string): string {
  const d = new Date(`${aujourdhui}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 3);
  while (d.getUTCDay() !== 2) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function activiteDemo(aujourdhui: string): Activite {
  const premier = prochainMardi(aujourdhui);
  const a: Activite = {
    id: ID_DEMO,
    titre: t("Atelier « Bouger en douceur » (démonstration)", "Workshop \"Zacht bewegen\" (demonstratie)", "\"Gentle movement\" workshop (demonstration)"),
    description: t(
      "Activité imaginaire, pour montrer l'inscription en ligne. Rien n'est enregistré.",
      "Denkbeeldige activiteit om de online inschrijving te tonen. Er wordt niets opgeslagen.",
      "An imaginary activity to show online registration. Nothing is saved.",
    ),
    blocs: [
      { id: "b1", type: "texte", textes: t(
        "Cette activité n'existe pas : elle sert à la visite guidée du site. Les vraies activités sont décrites ici par l'équipe, avec des photos si elle le souhaite.",
        "Deze activiteit bestaat niet: ze dient voor de rondleiding door de website. Echte activiteiten worden hier door het team beschreven, met foto's als het dat wil.",
        "This activity does not exist: it is used for the website tour. Real activities are described here by the team, with photos if they wish.",
      ) },
    ],
    categorie_id: categorieDemo.id,
    public_vise: t("Adultes (exemple)", "Volwassenen (voorbeeld)", "Adults (example)"), publics: ["adultes"],
    lieu_type: "mme", lieu: null, lieu_langues: {},
    gratuit: true, prix: null,
    heure_debut: "14:00", heure_fin: "15:00",
    repetition: { premier, frequence: "semaine", intervalle: 1, jours: [1], mensuel: "rang", fin: { type: "nombre", n: 6 } },
    pauses: [], exceptions: [],
    premiere_date: premier, derniere_date: null,
    vitrine: false, temps_fort: true, annonce_des: null,
    inscription_requise: true, inscription_souhaitee: false, intention_venue: false, infos_inscription: t("", "", ""), inscription_avant: null,
    places: 8, places_restantes: null,
    inscription_en_ligne: true, inscription_mode: "seance", liste_attente: true, inscriptions_fermees: false,
    compte_inscriptions: {},
    anime_par: t("L'équipe (exemple)", "Het team (voorbeeld)", "The team (example)"),
    poles: [], publiee: true,
  };
  const dates = seances(a).map((s) => s.dateOrigine);
  a.derniere_date = dates[dates.length - 1] ?? null;
  const remplissage = [8, 6, 3, 1, 0, 0];
  a.compte_inscriptions = Object.fromEntries(dates.map((d, i) => [d, { inscrits: remplissage[i] ?? 0, attente: i === 0 ? 2 : 0 }]));
  return a;
}

/** Le planning tel qu'il s'affiche pendant la visite guidée : les vraies activités + l'activité de démonstration. */
export function avecDemonstration<T extends { activites: Activite[]; categories: Categorie[] }>(donnees: T, aujourdhui: string): T {
  const demo = { ...activiteDemo(aujourdhui), id: "demonstration" }; // lien : /actions/planning/demonstration
  return {
    ...donnees,
    activites: [...donnees.activites.filter((a) => a.id !== "demonstration"), demo],
    categories: donnees.categories.some((c) => c.id === categorieDemo.id) ? donnees.categories : [...donnees.categories, categorieDemo],
  };
}

/**
 * Vraie activité à montrer pendant la visite guidée pour l'inscription en ligne : publiée, inscriptions ouvertes,
 * avec une séance à venir. Les temps forts déjà annoncés passent en premier, puis la séance la plus proche.
 * null s'il n'y en a aucune : la visite montre alors l'activité de démonstration.
 */
export function activitePourVisite(activites: Activite[], aujourdhui: string): Activite | null {
  const candidates = activites
    .filter((a) => a.id !== "demonstration" && inscriptionsOuvertes(a, aujourdhui))
    .map((a) => ({ a, prochaine: seances(a).find((s) => !s.annulee && s.date >= aujourdhui)?.date ?? null, fort: Boolean(tempsFortAnnonce(a, aujourdhui)) }))
    .filter((x) => x.prochaine !== null)
    .sort((x, y) => Number(y.fort) - Number(x.fort) || x.prochaine!.localeCompare(y.prochaine!));
  return candidates[0]?.a ?? null;
}

/** Faut-il ajouter l'activité de démonstration au planning pendant la visite ? Seulement s'il manque de vrais exemples. */
export function demonstrationUtile(activites: Activite[], aujourdhui: string): boolean {
  const tempsFort = activites.some((a) => tempsFortAnnonce(a, aujourdhui));
  return !tempsFort || !activitePourVisite(activites, aujourdhui);
}
