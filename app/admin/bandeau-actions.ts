"use server";
// Actions du bandeau d'alerte (rôles « contenu » et « administrateur »). Revérifiées côté serveur à chaque appel.
import { updateTag } from "next/cache";
import { exigerSession } from "@/lib/admin/session";
import { traduire as traduireDeepL } from "@/lib/traduction";
import { MAX_FERMETURES, MAX_MESSAGE, estCouleurBandeau, lienValide, periodesFermeture, type Bandeau, type PeriodeFermeture } from "@/lib/bandeau";

const rolesEdition = ["administrateur", "contenu"] as const;
type Resultat = { ok?: string; erreur?: string };
const estId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f-]{36}$/.test(s);
const estInstant = (s: unknown): s is string => typeof s === "string" && !Number.isNaN(Date.parse(s));
const langues = ["fr", "nl", "en"] as const;

export async function enregistrerBandeau(b: Partial<Bandeau>, publier: boolean): Promise<Resultat & { id?: string }> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier le bandeau." };

  const m = (b.message ?? {}) as Partial<Record<(typeof langues)[number], unknown>>;
  const message = Object.fromEntries(
    langues.map((l) => [l, typeof m[l] === "string" ? (m[l] as string).replace(/\s+/g, " ").trim().slice(0, MAX_MESSAGE) : ""]),
  ) as Bandeau["message"];
  if (!message.fr) return { erreur: "Écrivez au moins le message en français." };
  if (!estInstant(b.debut) || !estInstant(b.fin)) return { erreur: "Indiquez la date et l'heure de début et de fin." };
  if (Date.parse(b.fin) <= Date.parse(b.debut)) return { erreur: "La fin doit être après le début." };
  const lien = typeof b.lien === "string" && b.lien.trim() ? b.lien.trim() : null;
  if (lien && (!lienValide(lien) || lien.length > 500)) {
    return { erreur: "Lien non valable : une page du site (ex. /fr/pratique/faq) ou une adresse commençant par https://." };
  }
  // Fermetures liées (facultatives, 10 au plus) : le cadre « Ouvert / Fermé » de l'accueil en tient compte.
  const estJour = (x: unknown): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
  const brutes = Array.isArray(b.fermetures) ? b.fermetures : periodesFermeture(b);
  if (brutes.length > MAX_FERMETURES) return { erreur: `Fermetures : ${MAX_FERMETURES} au maximum par bandeau.` };
  const fermetures: PeriodeFermeture[] = [];
  for (const p of brutes) {
    if (p && !p.du && !p.au) continue; // ligne laissée vide : ignorée
    if (!p || !estJour(p.du) || !estJour(p.au)) return { erreur: "Fermeture : indiquez le premier et le dernier jour de chaque fermeture." };
    if (p.au < p.du) return { erreur: "Fermeture : le dernier jour doit être après le premier." };
    if (Date.parse(p.au) - Date.parse(p.du) > 62 * 86_400_000) return { erreur: "Fermeture : deux mois au maximum." };
    const heure = p.heure ?? null;
    if (heure !== null && !(Number.isInteger(heure) && heure >= 9 && heure <= 18)) return { erreur: "Fermeture : heure entre 9 h et 18 h." };
    fermetures.push({ du: p.du, au: p.au, heure });
  }
  // Le site ne lit que les bandeaux encore affichés : le bandeau doit durer jusqu'au soir du dernier jour fermé.
  const dernierJour = fermetures.map((p) => p.au).sort().at(-1);
  if (dernierJour && Date.parse(b.fin) < Date.parse(`${dernierJour}T18:00:00Z`)) {
    return { erreur: "Fermeture : le bandeau doit rester affiché au moins jusqu'au dernier jour de fermeture à 19 h (champ « Jusqu'au »)." };
  }
  const fermeture = { fermetures, fermeture_du: null, fermeture_au: null, fermeture_heure: null };
  if (publier) {
    const manquantes = langues.filter((l) => !message[l]);
    if (manquantes.length) return { erreur: `Publication bloquée : message à compléter en ${manquantes.map((l) => l.toUpperCase()).join(", ")}.` };
    if (Date.parse(b.fin) <= Date.now()) return { erreur: "Publication bloquée : la date de fin est déjà passée." };
  }

  const ligne = {
    message,
    lien,
    couleur: estCouleurBandeau(b.couleur) ? b.couleur : "bordeaux",
    debut: new Date(b.debut).toISOString(),
    fin: new Date(b.fin).toISOString(),
    attirer_oeil: b.attirer_oeil !== false,
    publie: publier,
    ...fermeture,
    modifie_le: new Date().toISOString(),
  };
  const r = estId(b.id)
    ? await supabase.from("bandeaux").update(ligne).eq("id", b.id).select("id").single()
    : await supabase.from("bandeaux").insert(ligne).select("id").single();
  if (r.error) return { erreur: "L'enregistrement a échoué." };
  updateTag("bandeau");
  return { ok: publier ? "Bandeau publié : il s'affichera aux dates prévues." : "Brouillon enregistré (rien n'est affiché sur le site).", id: r.data.id };
}

export async function retirerBandeau(id: string): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier le bandeau." };
  if (!estId(id)) return { erreur: "Bandeau introuvable." };
  const { error } = await supabase.from("bandeaux").update({ publie: false, modifie_le: new Date().toISOString() }).eq("id", id);
  if (error) return { erreur: "L'opération a échoué." };
  updateTag("bandeau");
  return { ok: "Bandeau retiré du site (il reste ici en brouillon)." };
}

export async function supprimerBandeau(id: string): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier le bandeau." };
  if (!estId(id)) return { erreur: "Bandeau introuvable." };
  const { error } = await supabase.from("bandeaux").delete().eq("id", id);
  if (error) return { erreur: "La suppression a échoué." };
  updateTag("bandeau");
  return { ok: "Bandeau supprimé." };
}

/** Propose la traduction du message français (à relire avant de publier). */
export async function traduireBandeau(texte: string): Promise<{ nl?: string; en?: string; erreur?: string }> {
  const { refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier le bandeau." };
  const fr = typeof texte === "string" ? texte.trim().slice(0, MAX_MESSAGE) : "";
  if (!fr) return { erreur: "Écrivez d'abord le message en français." };
  try {
    const [nl, en] = await Promise.all([traduireDeepL([fr], "nl"), traduireDeepL([fr], "en")]);
    if (!nl || !en) return { erreur: "La traduction automatique n'est pas branchée (clé DeepL)." };
    return { nl: nl[0], en: en[0] };
  } catch {
    return { erreur: "Le service de traduction n'a pas répondu. Réessayez plus tard." };
  }
}
