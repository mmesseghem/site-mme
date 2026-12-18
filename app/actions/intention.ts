"use server";
// « Je compte venir » (0014) : enregistre une intention de venir à une séance, sans obligation.
// Contrôles : champ piège, délai minimum, limite par appareil, séance existante et à venir, activité qui le propose.
import { headers } from "next/headers";
import { hasLocale, type Locale } from "@/lib/i18n";
import { clientService, serviceConfigure } from "@/lib/supabase/service";
import { lireActivite, maintenantBruxelles, seances, type Activite } from "@/lib/planning";
import { decrireQuand } from "@/lib/inscriptions";
import { COLONNES_ACTIVITE, notifierOrganisateur } from "@/lib/inscriptions-serveur";

export type ChampIntention = "seance" | "prenom" | "contact" | "consentement";
export type EtatIntention =
  | { statut: "initial" }
  | { statut: "ok"; quand: string }
  | { statut: "invalide"; erreurs: Partial<Record<ChampIntention, "requis" | "long" | "seance" | "consentement" | "contact">>; valeurs: Record<string, string> }
  | { statut: "refus"; raison: "trop" | "ferme" | "erreur"; valeurs?: Record<string, string> }
  | { statut: "demo" };

// Anti-spam : 8 envois par heure et par appareil (adresse IP), en mémoire seulement.
const LIMITE = 8;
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
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
};

export async function signalerVenue(_p: EtatIntention, form: FormData): Promise<EtatIntention> {
  const lang: Locale = hasLocale(texte(form, "lang")) ? (texte(form, "lang") as Locale) : "fr";
  const activiteId = texte(form, "activite");
  const valeurs = { seance: texte(form, "seance"), prenom: texte(form, "prenom"), contact: texte(form, "contact") };

  const erreurs: Extract<EtatIntention, { statut: "invalide" }>["erreurs"] = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeurs.seance)) erreurs.seance = "seance";
  if (!valeurs.prenom) erreurs.prenom = "requis";
  else if (valeurs.prenom.length > 60) erreurs.prenom = "long";
  if (valeurs.contact.length > 120) erreurs.contact = "long";
  else if (valeurs.contact) {
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeurs.contact);
    const chiffres = valeurs.contact.replace(/\D/g, "");
    const telephone = /^[0-9+\s./()-]+$/.test(valeurs.contact) && chiffres.length >= 8 && chiffres.length <= 15;
    if (!email && !telephone) erreurs.contact = "contact";
  }
  if (form.get("consentement") !== "oui") erreurs.consentement = "consentement";
  if (Object.keys(erreurs).length) return { statut: "invalide", erreurs, valeurs };
  if (!/^[0-9a-f-]{36}$/.test(activiteId)) return { statut: "refus", raison: "erreur", valeurs };

  const debut = Number(texte(form, "debut"));
  if (texte(form, "site_web") !== "" || (debut && Date.now() - debut < 3000)) return { statut: "refus", raison: "erreur", valeurs };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  if (tropDeDemandes(ip)) return { statut: "refus", raison: "trop", valeurs };

  if (!serviceConfigure()) return { statut: "demo" };
  const base = clientService();
  const { data: ligne } = await base.from("activites").select(COLONNES_ACTIVITE).eq("id", activiteId).eq("publiee", true)
    .maybeSingle<Activite>();
  if (!ligne?.intention_venue || ligne.inscription_en_ligne) return { statut: "refus", raison: "ferme", valeurs };
  const a = lireActivite(ligne);
  const maintenant = maintenantBruxelles();
  const s = seances(a).find((x) => x.dateOrigine === valeurs.seance);
  if (!s || s.annulee || s.date < maintenant.date || (s.date === maintenant.date && s.heureDebut <= maintenant.heure)) {
    return { statut: "refus", raison: "ferme", valeurs };
  }
  const { error } = await base.from("intentions_venue").insert({
    activite_id: a.id, seance: s.dateOrigine, prenom: valeurs.prenom, contact: valeurs.contact || null,
  });
  if (error) {
    console.error("Je compte venir : échec de l'enregistrement");
    return { statut: "refus", raison: "erreur", valeurs };
  }
  // Total pour cette séance, nouvelle venue comprise (18/12/2026) : rappelé dans l'e-mail à l'organisateur·rice.
  const { count } = await base.from("intentions_venue").select("id", { count: "exact", head: true })
    .eq("activite_id", a.id).eq("seance", s.dateOrigine);
  const total = count ?? 1;
  await notifierOrganisateur(a.id, `Je compte venir – ${a.titre.fr} : ${total} pour cette séance`, [
    `${a.titre.fr} – ${decrireQuand(a, s.dateOrigine, "fr")}`,
    `${valeurs.prenom} compte venir (signalé sur le site, sans obligation).`,
    `Total pour cette séance : ${total} personne${total > 1 ? "s" : ""}. Le détail (prénoms et contacts) est dans l'espace d'administration, dans l'activité.`,
  ]);
  return { statut: "ok", quand: decrireQuand(a, s.dateOrigine, lang) };
}

