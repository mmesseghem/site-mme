"use server";
// Gestion des inscriptions aux activités dans l'espace d'administration (administrateur, contenu, accueil).
// Toutes les opérations passent par la session de la personne connectée : les règles de la base décident.
import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { exigerSession, type Role } from "@/lib/admin/session";
import { envoyerEmail } from "@/lib/mailjet";
import { decrireQuand } from "@/lib/inscriptions";
import { traiterEtPrevenir } from "@/lib/inscriptions-serveur";
import { lireActivite, type Activite } from "@/lib/planning";
import { textesInscription } from "@/content/inscriptions";
import type { Locale } from "@/lib/i18n";

const rolesInscriptions: Role[] = ["administrateur", "contenu", "accueil"];
type Resultat = { ok?: string; erreur?: string };

const COLONNES = "id, titre, description, blocs, categorie_id, public_vise, publics, lieu_type, lieu, lieu_langues, gratuit, prix, heure_debut, heure_fin, repetition, pauses, exceptions, premiere_date, derniere_date, vitrine, temps_fort, annonce_des, inscription_requise, inscription_souhaitee, intention_venue, infos_inscription, inscription_avant, places, places_restantes, anime_par, publiee, inscription_en_ligne, inscription_mode, liste_attente, inscriptions_fermees, compte_inscriptions";
const estId = (x: unknown): x is string => typeof x === "string" && /^[0-9a-f-]{36}$/.test(x);
const court = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");

async function activite(supabase: Awaited<ReturnType<typeof exigerSession>>["supabase"], id: string) {
  const { data } = await supabase.from("activites").select(COLONNES).eq("id", id).maybeSingle<Activite>();
  return data ? lireActivite(data) : null;
}

/** Adresse du site, pour le lien d'annulation. */
async function origine(): Promise<string> {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host") ?? "site-mme.vercel.app"}`;
}

/** Ajouter une inscription prise à l'accueil ou par téléphone. */
export async function ajouterInscription(activiteId: string, seance: string | null, d: {
  prenom: string; nom: string; telephone: string; email: string; langue: Locale; forcer: boolean; confirmer: boolean;
}): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession(rolesInscriptions);
  if (refuse) return { erreur: "Votre rôle ne permet pas de gérer les inscriptions." };
  if (!estId(activiteId)) return { erreur: "Activité introuvable." };
  const prenom = court(d.prenom, 120), nom = court(d.nom, 120), telephone = court(d.telephone, 30), email = court(d.email, 200);
  if (!prenom || !nom) return { erreur: "Indiquez le prénom et le nom." };
  if (telephone.replace(/\D/g, "").length < 8) return { erreur: "Indiquez un numéro de téléphone valable." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erreur: "L'adresse e-mail ne semble pas correcte." };
  const langue: Locale = d.langue === "nl" || d.langue === "en" ? d.langue : "fr";
  const { data, error } = await supabase.rpc("inscrire_activite", {
    p_activite: activiteId, p_seance: seance && /^\d{4}-\d{2}-\d{2}$/.test(seance) ? seance : null,
    p_nom: nom, p_prenom: prenom, p_telephone: telephone, p_email: email || null, p_forcer: Boolean(d.forcer), p_langue: langue,
  }).maybeSingle<{ statut: "inscrit" | "attente"; code_annulation: string }>();
  if (error || !data) {
    const m = error?.message ?? "";
    if (m.includes("DOUBLON")) return { erreur: "Ce numéro de téléphone est déjà inscrit (ou en attente) pour cette séance." };
    if (m.includes("COMPLET")) return { erreur: "C'est complet. Cochez « même si c'est complet » pour l'inscrire quand même." };
    if (m.includes("SEANCE")) return { erreur: "Choisissez d'abord une séance." };
    return { erreur: "L'inscription a échoué." };
  }
  updateTag("planning");
  let envoye = false;
  if (email && d.confirmer) {
    const a = await activite(supabase, activiteId);
    if (a) {
      const t = textesInscription[langue];
      const quand = decrireQuand(a, seance, langue);
      envoye = await envoyerEmail({
        a: email,
        sujet: data.statut === "inscrit" ? t.mailSujetOk(a.titre[langue]) : t.mailSujetAttente(a.titre[langue]),
        texte: [t.mailBonjour(prenom), "", data.statut === "inscrit" ? t.mailOk(a.titre[langue], quand) : t.mailAttente(a.titre[langue], quand), "",
          t.mailAnnuler, `${await origine()}/${langue}/inscription/${data.code_annulation}`, "", t.mailFin].join("\n"),
      });
    }
  }
  return { ok: `${prenom} ${nom} : ${data.statut === "inscrit" ? "inscrit·e" : "en liste d'attente"}${envoye ? ", confirmation envoyée par e-mail" : ""}.` };
}

/**
 * Passer une inscription en « inscrit », « attente » ou « annulé ». Prévenir par e-mail si demandé (attente → inscrit).
 * « Inscrit » depuis une place proposée = confirmation prise par téléphone.
 * Après une annulation, la liste d'attente avance toute seule (place proposée à la personne suivante).
 */
export async function changerStatut(id: string, statut: "inscrit" | "attente" | "annule", prevenir = false): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession(rolesInscriptions);
  if (refuse) return { erreur: "Votre rôle ne permet pas de gérer les inscriptions." };
  if (!estId(id) || !["inscrit", "attente", "annule"].includes(statut)) return { erreur: "Demande invalide." };
  const { data: i } = await supabase.from("inscriptions").select("id, activite_id, seance, prenom, email, langue, statut")
    .eq("id", id).maybeSingle<{ id: string; activite_id: string; seance: string | null; prenom: string; email: string | null; langue: Locale; statut: string }>();
  if (!i) return { erreur: "Inscription introuvable." };
  const { error } = await supabase.from("inscriptions").update({ statut }).eq("id", id);
  if (error) {
    if (error.code === "23505") return { erreur: "Cette personne (même téléphone) est déjà inscrite ou en attente pour cette séance." };
    return { erreur: "La modification a échoué." };
  }
  updateTag("planning");
  let suite = "";
  if (statut === "annule" || statut === "attente") {
    const n = await traiterEtPrevenir(i.activite_id, await origine());
    if (n) suite = " La place libérée a été proposée à la personne suivante sur la liste d'attente.";
  }
  if (prevenir && statut === "inscrit" && i.email) {
    const a = await activite(supabase, i.activite_id);
    if (a) {
      const t = textesInscription[i.langue] ?? textesInscription.fr;
      const quand = decrireQuand(a, i.seance, i.langue);
      const ok = await envoyerEmail({
        a: i.email,
        sujet: t.mailSujetPlace(a.titre[i.langue]),
        texte: [t.mailBonjour(i.prenom), "", t.mailPlace(a.titre[i.langue], quand), "", t.mailFin].join("\n"),
      });
      return ok ? { ok: "Fait. La personne a été prévenue par e-mail." } : { erreur: "Fait, mais l'e-mail n'a pas pu partir : prévenez la personne par téléphone." };
    }
  }
  return { ok: `Fait.${suite}` };
}

/** Faire avancer la liste d'attente à la main (par exemple après avoir augmenté le nombre de places). */
export async function avancerListeAttente(activiteId: string): Promise<Resultat> {
  const { refuse } = await exigerSession(rolesInscriptions);
  if (refuse) return { erreur: "Votre rôle ne permet pas de gérer les inscriptions." };
  if (!estId(activiteId)) return { erreur: "Activité introuvable." };
  const n = await traiterEtPrevenir(activiteId, await origine());
  if (n) updateTag("planning");
  return { ok: n ? `${n} changement${n > 1 ? "s" : ""} dans la liste d'attente.` : "Rien à faire : pas de place libre à proposer." };
}

/** Effacer définitivement une inscription annulée (sinon, effacement automatique après 30 jours). */
export async function effacerInscription(id: string): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession(rolesInscriptions);
  if (refuse) return { erreur: "Votre rôle ne permet pas de gérer les inscriptions." };
  if (!estId(id)) return { erreur: "Demande invalide." };
  const { error } = await supabase.from("inscriptions").delete().eq("id", id).eq("statut", "annule");
  if (error) return { erreur: "L'effacement a échoué." };
  return { ok: "Effacée." };
}
