"use server";
// Actions des fenêtres d'annonce (rôles « contenu » et « administrateur »). Revérifiées côté serveur à chaque appel.
import { updateTag } from "next/cache";
import { exigerSession } from "@/lib/admin/session";
import { traduire as traduireDeepL } from "@/lib/traduction";
import { lienValide } from "@/lib/bandeau";
import { MAX_BOUTON, MAX_TEXTE, MAX_TITRE, type Popup, type TextesPopup } from "@/lib/popup";

const rolesEdition = ["administrateur", "contenu"] as const;
type Resultat = { ok?: string; erreur?: string };
const estId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f-]{36}$/.test(s);
const estInstant = (s: unknown): s is string => typeof s === "string" && !Number.isNaN(Date.parse(s));
const langues = ["fr", "nl", "en"] as const;

function textes(x: unknown, max: number, lignes = false): TextesPopup {
  const m = (x ?? {}) as Partial<Record<(typeof langues)[number], unknown>>;
  return Object.fromEntries(
    langues.map((l) => {
      const v = typeof m[l] === "string" ? (m[l] as string) : "";
      const propre = lignes ? v.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim() : v.replace(/\s+/g, " ").trim();
      return [l, propre.slice(0, max)];
    }),
  ) as TextesPopup;
}

export async function enregistrerPopup(p: Partial<Popup>, publier: boolean): Promise<Resultat & { id?: string }> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier les fenêtres d'annonce." };

  const titre = textes(p.titre, MAX_TITRE);
  const texte = textes(p.texte, MAX_TEXTE, true);
  const bouton = p.bouton === "visite" || p.bouton === "lien" ? p.bouton : "aucun";
  const bouton_texte = bouton === "lien" ? textes(p.bouton_texte, MAX_BOUTON) : textes({}, 0);
  const lien = bouton === "lien" && typeof p.lien === "string" && p.lien.trim() ? p.lien.trim() : null;
  if (!titre.fr) return { erreur: "Écrivez au moins le titre en français." };
  if (!estInstant(p.debut) || !estInstant(p.fin)) return { erreur: "Indiquez la date et l'heure de début et de fin." };
  if (Date.parse(p.fin) <= Date.parse(p.debut)) return { erreur: "La fin doit être après le début." };
  if (bouton === "lien" && (!lien || !lienValide(lien) || lien.length > 500)) {
    return { erreur: "Lien non valable : une page du site (ex. /fr/actions/planning) ou une adresse commençant par https://." };
  }
  if (publier) {
    const manque = langues.filter((l) => !titre[l] || (texte.fr && !texte[l]) || (bouton === "lien" && !bouton_texte[l]));
    if (manque.length) return { erreur: `Publication bloquée : textes à compléter en ${manque.map((l) => l.toUpperCase()).join(", ")}.` };
    if (Date.parse(p.fin) <= Date.now()) return { erreur: "Publication bloquée : la date de fin est déjà passée." };
  }

  const ligne = {
    titre, texte, bouton, bouton_texte, lien,
    festif: Boolean(p.festif),
    pages: p.pages === "toutes" ? "toutes" : "accueil",
    debut: new Date(p.debut).toISOString(),
    fin: new Date(p.fin).toISOString(),
    publie: publier,
    modifie_le: new Date().toISOString(),
  };
  const r = estId(p.id)
    ? await supabase.from("popups").update(ligne).eq("id", p.id).select("id").single()
    : await supabase.from("popups").insert(ligne).select("id").single();
  if (r.error) return { erreur: "L'enregistrement a échoué." };
  updateTag("popup");
  return { ok: publier ? "Fenêtre publiée : elle s'affichera aux dates prévues, une fois par visiteur." : "Brouillon enregistré (rien n'est affiché sur le site).", id: r.data.id };
}

export async function retirerPopup(id: string): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier les fenêtres d'annonce." };
  if (!estId(id)) return { erreur: "Fenêtre introuvable." };
  const { error } = await supabase.from("popups").update({ publie: false, modifie_le: new Date().toISOString() }).eq("id", id);
  if (error) return { erreur: "L'opération a échoué." };
  updateTag("popup");
  return { ok: "Fenêtre retirée du site (elle reste ici en brouillon)." };
}

export async function supprimerPopup(id: string): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier les fenêtres d'annonce." };
  if (!estId(id)) return { erreur: "Fenêtre introuvable." };
  const { error } = await supabase.from("popups").delete().eq("id", id);
  if (error) return { erreur: "La suppression a échoué." };
  updateTag("popup");
  return { ok: "Fenêtre supprimée." };
}

/** Propose la traduction des textes français (titre, texte, libellé du bouton), à relire avant de publier. */
export async function traduirePopup(fr: string[]): Promise<{ nl?: string[]; en?: string[]; erreur?: string }> {
  const { refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier les fenêtres d'annonce." };
  const propres = fr.slice(0, 3).map((t) => (typeof t === "string" ? t.slice(0, MAX_TEXTE) : ""));
  if (!propres[0]?.trim()) return { erreur: "Écrivez d'abord le titre en français." };
  try {
    const envoi = propres.map((t) => t || " ");
    const [nl, en] = await Promise.all([traduireDeepL(envoi, "nl"), traduireDeepL(envoi, "en")]);
    if (!nl || !en) return { erreur: "La traduction automatique n'est pas branchée (clé DeepL)." };
    const garder = (r: string[]) => r.map((t, i) => (propres[i].trim() ? t : ""));
    return { nl: garder(nl), en: garder(en) };
  } catch {
    return { erreur: "Le service de traduction n'a pas répondu. Réessayez plus tard." };
  }
}
