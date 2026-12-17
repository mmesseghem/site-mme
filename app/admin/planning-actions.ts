"use server";
// Actions du planning (rôles « contenu » et « administrateur »). Revérifiées côté serveur à chaque appel.
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { traiterEtPrevenir } from "@/lib/inscriptions-serveur";
import { exigerSession } from "@/lib/admin/session";
import { nettoyerBlocs, nettoyerTextes } from "@/lib/admin/nettoyage";
import { traduire as traduireDeepL } from "@/lib/traduction";
import { langues, photosManquantes, TEXTE_BLOC_MAX, type Textes } from "@/lib/newsletter";
import {
  bornes, couleurs, detailManquants, publicsCibles, nettoyerPoles, estDate, estHeure, languesManquantesActivite, maintenantBruxelles, regleParDefaut, seances, MAX_SEANCES,
  type Activite, type Categorie, type Couleur, type Exception, type Pause, type Repetition,
} from "@/lib/planning";
import { iconesCategories } from "@/components/IconesPlanning";

const rolesEdition = ["administrateur", "contenu"] as const;
export type Resultat = { ok?: string; erreur?: string };

const COLONNES = "id, titre, description, blocs, categorie_id, public_vise, publics, lieu_type, lieu, lieu_langues, gratuit, prix, heure_debut, heure_fin, repetition, pauses, exceptions, premiere_date, derniere_date, vitrine, temps_fort, annonce_des, inscription_requise, inscription_souhaitee, intention_venue, infos_inscription, inscription_avant, places, places_restantes, anime_par, poles, publiee, modifiee_le, inscription_en_ligne, inscription_mode, liste_attente, inscriptions_fermees, compte_inscriptions";
const texteCourt = (s: unknown, max: number) => (typeof s === "string" ? s.trim().slice(0, max) : "");
const heure = (s: unknown) => (typeof s === "string" && estHeure(s.slice(0, 5)) ? s.slice(0, 5) : null);

// ---------- Nettoyage ----------
function nettoyerRepetition(x: unknown): Repetition | null {
  const r = (x ?? {}) as Partial<Repetition>;
  if (!estDate(r.premier)) return null;
  const frequence = r.frequence === "semaine" || r.frequence === "mois" ? r.frequence : "une";
  const jours = Array.isArray(r.jours) ? [...new Set(r.jours.filter((j) => Number.isInteger(j) && j >= 0 && j <= 6))] : [];
  const fin = r.fin?.type === "aucune" && (r.frequence === "semaine" || r.frequence === "mois")
    ? { type: "aucune" as const }
    : r.fin?.type === "date" && estDate(r.fin.date)
    ? { type: "date" as const, date: r.fin.date }
    : { type: "nombre" as const, n: Math.max(1, Math.min(MAX_SEANCES, Math.round(Number((r.fin as { n?: number })?.n) || 1))) };
  return {
    premier: r.premier, frequence,
    intervalle: Math.max(1, Math.min(12, Math.round(Number(r.intervalle) || 1))),
    jours, mensuel: r.mensuel === "date" ? "date" : "rang", fin,
  };
}

function nettoyerPauses(x: unknown): Pause[] {
  if (!Array.isArray(x)) return [];
  return x.slice(0, 20).flatMap((p) => (estDate(p?.du) && estDate(p?.au) && p.du <= p.au ? [{ du: p.du, au: p.au }] : []));
}

function nettoyerExceptions(x: unknown): Exception[] {
  if (!Array.isArray(x)) return [];
  return x.slice(0, MAX_SEANCES).flatMap((e): Exception[] => {
    if (!estDate(e?.date)) return [];
    if (e.annulee) return [{ date: e.date, annulee: true }];
    const r: Exception = { date: e.date };
    if (estDate(e.nouvelle_date) && e.nouvelle_date !== e.date) r.nouvelle_date = e.nouvelle_date;
    const hd = heure(e.heure_debut), hf = heure(e.heure_fin);
    if (hd) r.heure_debut = hd;
    if (hf) r.heure_fin = hf;
    const lieu = texteCourt(e.lieu, 200);
    if (lieu) r.lieu = lieu;
    return Object.keys(r).length > 1 ? [r] : [];
  });
}

type DonneesActivite = Omit<Activite, "id" | "premiere_date" | "derniere_date" | "publiee" | "modifiee_le" | "compte_inscriptions">;

function nettoyerActivite(a: Partial<DonneesActivite>): { propre?: DonneesActivite & { premiere_date: string | null; derniere_date: string | null }; erreur?: string } {
  const repetition = nettoyerRepetition(a.repetition);
  if (!repetition) return { erreur: "Choisissez le premier jour de l'activité." };
  if (repetition.frequence === "semaine" && !repetition.jours.length) return { erreur: "Cochez au moins un jour de la semaine." };
  const heure_debut = heure(a.heure_debut);
  if (!heure_debut) return { erreur: "Indiquez l'heure de début." };
  const heure_fin = heure(a.heure_fin);
  if (heure_fin && heure_fin <= heure_debut) return { erreur: "L'heure de fin doit être après l'heure de début." };
  const propre = {
    titre: nettoyerTextes(a.titre, 200),
    description: nettoyerTextes(a.description, 300),
    blocs: nettoyerBlocs(a.blocs),
    categorie_id: typeof a.categorie_id === "string" && /^[0-9a-f-]{36}$/.test(a.categorie_id) ? a.categorie_id : null,
    public_vise: nettoyerTextes(a.public_vise, 120),
    publics: Array.isArray(a.publics) ? publicsCibles.filter((p) => a.publics!.includes(p)) : [],
    lieu_type: a.lieu_type === "ailleurs" ? ("ailleurs" as const) : ("mme" as const),
    lieu: texteCourt(a.lieu, 200) || null,
    // Traductions du lieu : seulement s'il y a un lieu en français.
    lieu_langues: texteCourt(a.lieu, 200)
      ? Object.fromEntries((["nl", "en"] as const).map((l) => [l, texteCourt(a.lieu_langues?.[l], 200)]).filter(([, v]) => v))
      : {},
    gratuit: a.gratuit !== false,
    prix: a.gratuit === false ? texteCourt(a.prix, 60) || null : null,
    heure_debut, heure_fin, repetition,
    pauses: nettoyerPauses(a.pauses),
    exceptions: nettoyerExceptions(a.exceptions),
    vitrine: a.vitrine !== false,
    temps_fort: Boolean(a.temps_fort),
    annonce_des: a.temps_fort && estDate(a.annonce_des) ? a.annonce_des : null,
    inscription_requise: Boolean(a.inscription_requise),
    inscription_souhaitee: Boolean(a.inscription_requise && a.inscription_souhaitee),
    intention_venue: Boolean(a.intention_venue && !(a.inscription_requise && a.inscription_en_ligne)),
    infos_inscription: a.inscription_requise ? nettoyerTextes(a.infos_inscription, 300) : nettoyerTextes({}, 0),
    inscription_avant: a.inscription_requise && estDate(a.inscription_avant) ? a.inscription_avant : null,
    places: a.inscription_requise && Number(a.places) >= 1 ? Math.min(10000, Math.round(Number(a.places))) : null,
    places_restantes: null as number | null,
    anime_par: nettoyerTextes(a.anime_par, 150),
    poles: nettoyerPoles(a.poles),
    // Inscription en ligne : suppose « inscription obligatoire » et un nombre de places (règle aussi vérifiée par la base).
    inscription_en_ligne: Boolean(a.inscription_requise && a.inscription_en_ligne),
    inscription_mode: a.inscription_mode === "seance" ? ("seance" as const) : ("cycle" as const),
    liste_attente: Boolean(a.inscription_requise && a.inscription_en_ligne && a.liste_attente),
    inscriptions_fermees: Boolean(a.inscriptions_fermees),
  };
  if (propre.inscription_en_ligne && propre.places === null) return { erreur: "Inscription en ligne : indiquez le nombre de places." };
  // Places restantes : seulement si l'inscription est obligatoire, entre 0 et le total.
  if (propre.inscription_requise && !propre.inscription_en_ligne && a.places_restantes !== null && a.places_restantes !== undefined && String(a.places_restantes) !== "") {
    const n = Math.max(0, Math.round(Number(a.places_restantes)) || 0);
    if (propre.places !== null && n > propre.places) return { erreur: "Les places restantes ne peuvent pas dépasser le nombre de places." };
    propre.places_restantes = Math.min(10000, n);
  }
  if (propre.lieu_type === "ailleurs" && !propre.lieu) return { erreur: "Indiquez l'adresse ou le point de rendez-vous." };
  // Sans date de fin, une inscription « pour tout le cycle » ne s'effacerait jamais : seulement séance par séance.
  if (propre.repetition.fin.type === "aucune" && propre.inscription_en_ligne && propre.inscription_mode === "cycle")
    return { erreur: "Activité sans fin : l'inscription en ligne doit se faire séance par séance (pas pour tout le cycle)." };
  const { premiere, derniere } = bornes(propre);
  // Sans date de fin : pas de « dernière date » (l'activité n'est jamais terminée ni effacée automatiquement).
  const sansFin = propre.repetition.fin.type === "aucune";
  return { propre: { ...propre, premiere_date: sansFin ? propre.repetition.premier : premiere, derniere_date: sansFin ? null : derniere } };
}

// ---------- Activités ----------
export async function creerActivite() {
  const { supabase, refuse, profil } = await exigerSession([...rolesEdition]);
  if (refuse) redirect("/admin/planning");
  const aujourdhui = maintenantBruxelles().date;
  const vide = { fr: "", nl: "", en: "" };
  const { data } = await supabase.from("activites").insert({
    titre: vide, description: vide, public_vise: vide, infos_inscription: vide, anime_par: vide, temps_fort: true,
    blocs: [{ id: crypto.randomUUID(), type: "texte", textes: vide }],
    repetition: regleParDefaut(aujourdhui), premiere_date: aujourdhui, derniere_date: aujourdhui,
  }).select("id").single<{ id: string }>();
  // Par défaut, l'organisateur·rice est la personne qui crée l'activité (prévenue des inscriptions).
  if (data) await supabase.from("activites_organisation").insert({ activite_id: data.id, organisateur_id: profil.id });
  redirect(data ? `/admin/planning/${data.id}` : "/admin/planning");
}

export async function enregistrerActivite(id: string, donnees: Partial<DonneesActivite>): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier le planning." };
  const { data: actuel } = await supabase.from("activites").select("publiee, inscription_mode, compte_inscriptions")
    .eq("id", id).maybeSingle<{ publiee: boolean; inscription_mode: string; compte_inscriptions: Record<string, unknown> }>();
  if (!actuel) return { erreur: "Activité introuvable." };
  const { propre, erreur } = nettoyerActivite(donnees);
  if (!propre) return { erreur };
  // On ne passe pas du cycle entier à « séance par séance » (ou l'inverse) quand des personnes sont déjà inscrites.
  if (propre.inscription_mode !== actuel.inscription_mode && Object.keys(actuel.compte_inscriptions ?? {}).length)
    return { erreur: "Des personnes sont déjà inscrites : on ne peut plus changer entre « cycle entier » et « séance par séance »." };
  if (actuel.publiee) {
    if (languesManquantesActivite(propre).length) return { erreur: `Cette activité est publiée : les trois langues doivent rester complètes (${detailManquants(propre)}).` };
    if (photosManquantes(propre)) return { erreur: "Cette activité est publiée : chaque bloc photo doit garder sa photo." };
    if (!seances(propre).length) return { erreur: "Cette activité est publiée : elle doit garder au moins une séance." };
  }
  const { error } = await supabase.from("activites").update({ ...propre, modifiee_le: new Date().toISOString() }).eq("id", id);
  if (error) return { erreur: "L'enregistrement a échoué." };
  if (actuel.publiee) updateTag("planning");
  // Places ajoutées ? La liste d'attente avance toute seule.
  if (propre.inscription_en_ligne && propre.liste_attente) {
    const h = await headers();
    const n = await traiterEtPrevenir(id, `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`);
    if (n) { updateTag("planning"); return { ok: "Enregistré. Des places libres ont été proposées à la liste d'attente." }; }
  }
  return { ok: "Enregistré." };
}

/** Organisateur·rice de l'activité (prévenu·e par e-mail des inscriptions) et option « me prévenir ». */
export async function enregistrerOrganisation(activiteId: string, organisateurId: string | null, notifier: boolean, organisateurFiche: string | null = null): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier le planning." };
  const id = (x: string | null) => x === null || /^[0-9a-f-]{36}$/.test(x);
  if (!/^[0-9a-f-]{36}$/.test(activiteId) || !id(organisateurId) || !id(organisateurFiche) || (organisateurId && organisateurFiche)) return { erreur: "Demande invalide." };
  const { error } = await supabase.from("activites_organisation")
    .upsert({ activite_id: activiteId, organisateur_id: organisateurId, organisateur_fiche: organisateurFiche, notifier: Boolean(notifier) });
  return error ? { erreur: "L'enregistrement de l'organisateur·rice a échoué." } : { ok: "Organisateur·rice enregistré·e." };
}

export async function publierActivite(id: string, publier: boolean): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de publier." };
  const { data: a } = await supabase.from("activites").select(COLONNES).eq("id", id).maybeSingle<Activite>();
  if (!a) return { erreur: "Activité introuvable." };
  if (publier) {
    if (languesManquantesActivite(a).length) return { erreur: `Publication bloquée, à compléter : ${detailManquants(a)}.` };
    if (photosManquantes(a)) return { erreur: "Publication bloquée : un bloc photo n'a pas encore de photo." };
    if (!seances(a).length) return { erreur: "Publication bloquée : aucune séance (vérifiez la répétition et les pauses)." };
  }
  const { error } = await supabase.from("activites").update({ publiee: publier }).eq("id", id);
  if (error) return { erreur: "L'opération a échoué." };
  updateTag("planning");
  return { ok: publier ? "Publiée sur le site." : "Retirée du site (elle reste ici en brouillon)." };
}

export async function supprimerActivite(id: string) {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) redirect("/admin/planning");
  // Garde-fou : une activité publiée doit d'abord être retirée du site.
  await supabase.from("activites").delete().eq("id", id).eq("publiee", false);
  redirect("/admin/planning");
}

/** Propose une traduction du français vers `vers` pour une liste de textes (à relire avant publication). */
export async function proposerTraductionPlanning(sources: string[], vers: "nl" | "en"): Promise<{ textes?: string[]; erreur?: string }> {
  // L'éditeur envoie à la suite : champs de l'activité, texte de chaque bloc, puis descriptions des photos.
  const { refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier le planning." };
  const propres = sources.slice(0, 200).map((t) => (typeof t === "string" ? t.slice(0, TEXTE_BLOC_MAX) : ""));
  if (!propres.some((t) => t.trim())) return { erreur: "Écrivez d'abord la version française." };
  try {
    const r = await traduireDeepL(propres.map((t) => t || " "), vers);
    if (!r) return { erreur: "La traduction automatique n'est pas encore branchée (clé DeepL à saisir dans Vercel)." };
    return { textes: r.map((t, i) => (propres[i].trim() ? t : "")) };
  } catch {
    return { erreur: "Le service de traduction n'a pas répondu. Réessayez plus tard." };
  }
}

// ---------- Catégories ----------
export async function enregistrerCategorie(c: Partial<Categorie> & { id?: string }): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier les catégories." };
  const nom: Textes = nettoyerTextes(c.nom, 60);
  const manquantes = langues.filter((l) => !nom[l].trim());
  if (manquantes.length) return { erreur: `Nom à compléter en ${manquantes.map((l) => l.toUpperCase()).join(", ")}.` };
  const couleur: Couleur = c.couleur && c.couleur in couleurs ? c.couleur : "bordeaux";
  const icone = iconesCategories.some((i) => i.cle === c.icone) ? c.icone! : "etoile";
  const ligne = { nom, couleur, icone, ordre: Math.max(0, Math.min(999, Math.round(Number(c.ordre) || 0))), masquee: Boolean(c.masquee) };
  const { error } = c.id && /^[0-9a-f-]{36}$/.test(c.id)
    ? await supabase.from("categories_activites").update(ligne).eq("id", c.id)
    : await supabase.from("categories_activites").insert(ligne);
  if (error) return { erreur: "L'enregistrement a échoué." };
  updateTag("planning");
  return { ok: "Catégorie enregistrée." };
}

export async function supprimerCategorie(id: string): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier les catégories." };
  const { count } = await supabase.from("activites").select("id", { count: "exact", head: true }).eq("categorie_id", id);
  if (count) return { erreur: `Catégorie utilisée par ${count} activité${count > 1 ? "s" : ""} : masquez-la plutôt.` };
  const { error } = await supabase.from("categories_activites").delete().eq("id", id);
  if (error) return { erreur: "La suppression a échoué." };
  updateTag("planning");
  return { ok: "Catégorie supprimée." };
}
