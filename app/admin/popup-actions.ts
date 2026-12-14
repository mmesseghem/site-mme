"use server";
// Actions des annonces (rôles « contenu » et « administrateur »). Revérifiées côté serveur à chaque appel.
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { exigerSession } from "@/lib/admin/session";
import { nettoyerBlocs, nettoyerTextes } from "@/lib/admin/nettoyage";
import { languesManquantes, photosManquantes, textesVides } from "@/lib/newsletter";
import { MAX_BOUTON, MAX_TITRE, lienPopupValide, pagesPopup, type BoutonPopup, type PagePopup, type Popup } from "@/lib/popup";
import { modelesAnnonce, type CleModele, type ModeleAnnonce } from "@/content/modeles-annonces";

const rolesEdition = ["administrateur", "contenu"] as const;
type Resultat = { ok?: string; erreur?: string };
const estId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f-]{36}$/.test(s);
const estInstant = (s: unknown): s is string => typeof s === "string" && !Number.isNaN(Date.parse(s));
const langues = ["fr", "nl", "en"] as const;
const refusTexte = "Votre rôle ne permet pas de modifier les annonces.";

/** Crée une annonce en brouillon (vide ou à partir d'un modèle) et ouvre son éditeur. */
export async function creerAnnonce(modele?: CleModele) {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) redirect("/admin/popup");
  const m: ModeleAnnonce | null = modele && modele in modelesAnnonce ? modelesAnnonce[modele] : null;
  const debut = new Date();
  debut.setSeconds(0, 0);
  const fin = new Date(debut.getTime() + (m?.jours ?? 21) * 86_400_000);
  const ligne = {
    titre: m?.titre ?? textesVides(),
    blocs: (m?.blocs ?? []).map((b) => ({ ...b, id: crypto.randomUUID() })),
    bouton: m?.bouton ?? "aucun",
    bouton_texte: textesVides(),
    lien: m?.lien ?? null,
    festif: m?.festif ?? false,
    pages: m?.pages ?? ["accueil"],
    debut: debut.toISOString(),
    fin: fin.toISOString(),
    publie: false,
  };
  const { data, error } = await supabase.from("popups").insert(ligne).select("id").single();
  if (error || !data) redirect("/admin/popup?erreur=creation");
  redirect(`/admin/popup/${data.id}`);
}

type Donnees = Pick<Popup, "titre" | "blocs" | "bouton" | "bouton_texte" | "lien" | "activite_id" | "festif" | "pages" | "debut" | "fin">;

function nettoyer(p: Partial<Donnees>): { propre?: Donnees; erreur?: string } {
  const bouton: BoutonPopup = p.bouton === "visite" || p.bouton === "activite" || p.bouton === "lien" ? p.bouton : "aucun";
  const lien = bouton === "lien" && typeof p.lien === "string" && p.lien.trim() ? p.lien.trim() : null;
  if (bouton === "lien" && lien && (!lienPopupValide(lien) || lien.length > 500)) {
    return { erreur: "Lien non valable : une page du site (ex. /fr/actions/planning), une adresse https://… ou un e-mail mailto:…" };
  }
  if (!estInstant(p.debut) || !estInstant(p.fin)) return { erreur: "Indiquez la date et l'heure de début et de fin." };
  if (Date.parse(p.fin) <= Date.parse(p.debut)) return { erreur: "La fin doit être après le début." };
  const pages = [...new Set((Array.isArray(p.pages) ? p.pages : []).filter((x): x is PagePopup => pagesPopup.includes(x as PagePopup)))];
  return {
    propre: {
      titre: nettoyerTextes(p.titre, MAX_TITRE),
      blocs: nettoyerBlocs(p.blocs),
      bouton,
      bouton_texte: bouton === "aucun" ? textesVides() : nettoyerTextes(p.bouton_texte, MAX_BOUTON),
      lien,
      activite_id: bouton === "activite" && estId(p.activite_id) ? p.activite_id : null,
      festif: Boolean(p.festif),
      pages: pages.includes("toutes") ? ["toutes"] : pages.length ? pages : ["accueil"],
      debut: new Date(p.debut).toISOString(),
      fin: new Date(p.fin).toISOString(),
    },
  };
}

/** Ce qui empêche la publication (null si tout est prêt). */
function blocage(d: Donnees): string | null {
  const manque = languesManquantes({ titre: d.titre, blocs: d.blocs });
  if (manque.length) return `à compléter en ${manque.map((l) => l.toUpperCase()).join(", ")} (titre, textes ou descriptions des photos)`;
  if (photosManquantes({ blocs: d.blocs })) return "un bloc photo n'a pas encore sa photo";
  if (d.bouton === "lien" && !d.lien) return "le lien du bouton est vide";
  if (d.bouton === "activite" && !d.activite_id) return "choisissez l'activité du bouton";
  const libelles = langues.filter((l) => d.bouton_texte[l]?.trim());
  if (libelles.length && libelles.length < 3) return "le texte du bouton est à écrire dans les trois langues (ou à laisser vide partout)";
  if (Date.parse(d.fin) <= Date.now()) return "la date de fin est déjà passée";
  return null;
}

export async function enregistrerAnnonce(id: string, p: Partial<Donnees>, publier?: boolean): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: refusTexte };
  if (!estId(id)) return { erreur: "Annonce introuvable." };
  const { propre, erreur } = nettoyer(p);
  if (!propre) return { erreur };
  if (publier) {
    const b = blocage(propre);
    if (b) return { erreur: `Publication bloquée : ${b}.` };
  }
  const { error } = await supabase.from("popups")
    .update({ ...propre, ...(publier === undefined ? {} : { publie: publier }), modifie_le: new Date().toISOString() })
    .eq("id", id);
  if (error) return { erreur: "L'enregistrement a échoué." };
  updateTag("popup");
  return {
    ok: publier === true ? "Annonce publiée : elle s'ouvrira aux dates et sur les pages prévues, une fois par visiteur."
      : publier === false ? "Annonce retirée du site (elle reste ici en brouillon)."
      : "Enregistré.",
  };
}

/** Après une modification importante : l'annonce se rouvrira aussi chez les visiteurs qui l'ont déjà vue. */
export async function remontrerAnnonce(id: string): Promise<Resultat & { version?: number }> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: refusTexte };
  if (!estId(id)) return { erreur: "Annonce introuvable." };
  const { data } = await supabase.from("popups").select("version").eq("id", id).maybeSingle<{ version: number }>();
  if (!data) return { erreur: "Annonce introuvable." };
  const version = Math.min(1000, data.version + 1);
  const { error } = await supabase.from("popups").update({ version, modifie_le: new Date().toISOString() }).eq("id", id);
  if (error) return { erreur: "L'opération a échoué." };
  updateTag("popup");
  return { ok: "C'est fait : l'annonce se rouvrira aussi chez ceux qui l'avaient déjà vue.", version };
}

export async function supprimerAnnonce(id: string) {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse || !estId(id)) redirect("/admin/popup");
  // Garde-fou : une annonce publiée doit d'abord être retirée du site.
  await supabase.from("popups").delete().eq("id", id).eq("publie", false);
  updateTag("popup");
  redirect("/admin/popup");
}

