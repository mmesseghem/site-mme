"use server";
// Inscription en ligne à une activité du planning, et annulation avec le lien reçu par e-mail.
// Le site n'écrit jamais directement dans la table des inscriptions : il passe par la fonction de la base
// « inscrire_activite », qui verrouille l'activité le temps de compter les places (voir 0007_inscriptions_activites.sql).
import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { hasLocale, type Locale } from "@/lib/i18n";
import { clientService, serviceConfigure } from "@/lib/supabase/service";
import { envoyerEmail } from "@/lib/mailjet";
import { lireActivite, maintenantBruxelles, seances, type Activite } from "@/lib/planning";
import { decrireQuand } from "@/lib/inscriptions";
import { textesInscription } from "@/content/inscriptions";

export type ChampInscription = "prenom" | "nom" | "telephone" | "email" | "seance";
export type CodeErreurInscription = "requis" | "telephone" | "email" | "long" | "seance";
export type EtatInscription =
  | { statut: "initial" }
  | { statut: "ok"; resultat: "inscrit" | "attente"; quand: string; email: boolean }
  | { statut: "invalide"; erreurs: Partial<Record<ChampInscription, CodeErreurInscription>>; valeurs: Record<string, string> }
  | { statut: "refus"; raison: "complet" | "ferme" | "doublon" | "trop" | "erreur"; valeurs?: Record<string, string> }
  | { statut: "demo" };

// Anti-spam : 5 inscriptions par heure et par appareil (adresse IP), en mémoire seulement.
const LIMITE = 5;
const FENETRE_MS = 60 * 60 * 1000;
const compteurs = new Map<string, number[]>();
function tropDeDemandes(ip: string): boolean {
  const maintenant = Date.now();
  const recentes = (compteurs.get(ip) ?? []).filter((t) => maintenant - t < FENETRE_MS);
  if (recentes.length >= LIMITE) { compteurs.set(ip, recentes); return true; }
  recentes.push(maintenant);
  compteurs.set(ip, recentes);
  if (compteurs.size > 5000) compteurs.clear();
  return false;
}

const texte = (form: FormData, cle: string) => {
  const v = form.get(cle);
  return typeof v === "string" ? v.trim() : "";
};

const COLONNES = "id, titre, description, blocs, categorie_id, public_vise, lieu_type, lieu, gratuit, prix, heure_debut, heure_fin, repetition, pauses, exceptions, premiere_date, derniere_date, vitrine, temps_fort, annonce_des, inscription_requise, infos_inscription, inscription_avant, places, places_restantes, anime_par, publiee, inscription_en_ligne, inscription_mode, liste_attente, inscriptions_fermees, compte_inscriptions";

/** Adresse du site pour le lien d'annulation (celle sur laquelle la personne s'est inscrite). */
async function origine(): Promise<string> {
  const h = await headers();
  const hote = h.get("x-forwarded-host") ?? h.get("host") ?? "site-mme.vercel.app";
  return `${h.get("x-forwarded-proto") ?? "https"}://${hote}`;
}

export async function inscrire(_precedent: EtatInscription, form: FormData): Promise<EtatInscription> {
  const lang: Locale = hasLocale(texte(form, "lang")) ? (texte(form, "lang") as Locale) : "fr";
  const activiteId = texte(form, "activite");
  const valeurs = { prenom: texte(form, "prenom"), nom: texte(form, "nom"), telephone: texte(form, "telephone"), email: texte(form, "email"), seance: texte(form, "seance") };

  const erreurs: Partial<Record<ChampInscription, CodeErreurInscription>> = {};
  for (const c of ["prenom", "nom", "telephone"] as const) if (!valeurs[c]) erreurs[c] = "requis";
  for (const c of ["prenom", "nom"] as const) if (valeurs[c].length > 120) erreurs[c] = "long";
  if (valeurs.email.length > 200) erreurs.email = "long";
  else if (valeurs.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeurs.email)) erreurs.email = "email";
  if (valeurs.telephone && !erreurs.telephone) {
    const chiffres = valeurs.telephone.replace(/\D/g, "");
    if (!/^[0-9+\s./()-]+$/.test(valeurs.telephone) || chiffres.length < 8 || chiffres.length > 15) erreurs.telephone = "telephone";
  }
  if (form.get("mode") === "seance" && !/^\d{4}-\d{2}-\d{2}$/.test(valeurs.seance)) erreurs.seance = "seance";
  if (Object.keys(erreurs).length) return { statut: "invalide", erreurs, valeurs };
  if (!/^[0-9a-f-]{36}$/.test(activiteId)) return { statut: "refus", raison: "erreur", valeurs };

  // Anti-spam : champ piège invisible, et formulaire envoyé moins de 3 secondes après son ouverture.
  const debut = Number(texte(form, "debut"));
  if (texte(form, "site_web") !== "" || (debut && Date.now() - debut < 3000)) return { statut: "refus", raison: "erreur", valeurs };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  if (tropDeDemandes(ip)) return { statut: "refus", raison: "trop", valeurs };

  if (!serviceConfigure()) return { statut: "demo" };
  const base = clientService();
  const { data: ligne } = await base.from("activites").select(COLONNES).eq("id", activiteId).eq("publiee", true).maybeSingle<Activite>();
  if (!ligne) return { statut: "refus", raison: "ferme", valeurs };
  const a = lireActivite(ligne);

  // Séance : doit exister dans la règle, ne pas être annulée, et ne pas avoir déjà commencé.
  let seance: string | null = null;
  if (a.inscription_mode === "seance") {
    const maintenant = maintenantBruxelles();
    const s = seances(a).find((x) => x.dateOrigine === valeurs.seance);
    if (!s || s.annulee || s.date < maintenant.date || (s.date === maintenant.date && s.heureDebut <= maintenant.heure))
      return { statut: "refus", raison: "ferme", valeurs };
    seance = s.dateOrigine;
  }

  const { data, error } = await base.rpc("inscrire_activite", {
    p_activite: a.id, p_seance: seance, p_nom: valeurs.nom, p_prenom: valeurs.prenom,
    p_telephone: valeurs.telephone, p_email: valeurs.email || null, p_langue: lang,
  }).maybeSingle<{ statut: "inscrit" | "attente"; code_annulation: string }>();
  if (error || !data) {
    const m = error?.message ?? "";
    if (m.includes("COMPLET")) return { statut: "refus", raison: "complet", valeurs };
    if (m.includes("DOUBLON")) return { statut: "refus", raison: "doublon", valeurs };
    if (m.includes("FERME") || m.includes("SEANCE")) return { statut: "refus", raison: "ferme", valeurs };
    console.error("Inscription : échec de l'enregistrement");
    return { statut: "refus", raison: "erreur", valeurs };
  }
  updateTag("planning");  // le décompte change : les pages du planning se mettent à jour

  const quand = decrireQuand(a, seance, lang);
  let email = false;
  if (valeurs.email) {
    const t = textesInscription[lang];
    const titre = a.titre[lang];
    const lien = `${await origine()}/${lang}/inscription/${data.code_annulation}`;
    email = await envoyerEmail({
      a: valeurs.email,
      sujet: data.statut === "inscrit" ? t.mailSujetOk(titre) : t.mailSujetAttente(titre),
      texte: [t.mailBonjour(valeurs.prenom), "", data.statut === "inscrit" ? t.mailOk(titre, quand) : t.mailAttente(titre, quand), "", t.mailAnnuler, lien, "", t.mailFin].join("\n"),
    });
  }
  // Prévenir l'équipe, seulement si une adresse est réglée dans Vercel (INSCRIPTIONS_DESTINATAIRE).
  const equipe = process.env.INSCRIPTIONS_DESTINATAIRE;
  if (equipe) {
    await envoyerEmail({
      a: equipe,
      nomExpediteur: "Site MME – inscriptions",
      sujet: `${data.statut === "inscrit" ? "Nouvelle inscription" : "Liste d'attente"} – ${a.titre.fr}`,
      texte: `${a.titre.fr} – ${decrireQuand(a, seance, "fr")}\n${data.statut === "inscrit" ? "Inscrit·e" : "En liste d'attente"} : ${valeurs.prenom} ${valeurs.nom}\n\nListe complète : espace d'administration > Planning > l'activité > Inscriptions.`,
    });
  }
  return { statut: "ok", resultat: data.statut, quand, email };
}

// ---------- Annulation avec le lien reçu par e-mail ----------
export type EtatAnnulation = { statut: "initial" | "ok" | "deja" | "inconnu" | "erreur" };

export async function annulerParLien(_p: EtatAnnulation, form: FormData): Promise<EtatAnnulation> {
  const code = texte(form, "code");
  if (!/^[0-9a-f]{32}$/.test(code)) return { statut: "inconnu" };
  if (!serviceConfigure()) return { statut: "erreur" };
  const base = clientService();
  const { data: avant } = await base.rpc("inscription_par_code", { p_code: code }).maybeSingle<{ statut: string }>();
  if (!avant) return { statut: "inconnu" };
  if (avant.statut === "annule") return { statut: "deja" };
  const { data, error } = await base.rpc("annuler_par_code", { p_code: code }).maybeSingle<{ activite_id: string }>();
  if (error) return { statut: "erreur" };
  if (!data) return { statut: "deja" };
  updateTag("planning");
  return { statut: "ok" };
}
