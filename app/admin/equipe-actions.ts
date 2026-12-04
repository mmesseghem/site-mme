"use server";
// Fiches de l'équipe : réservé à l'administrateur et aux comptes qui ont la case « Gère l'équipe ».
// Chaque action revérifie la personne côté serveur ; la base revérifie encore (règles de 0004_equipe.sql).
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { exigerSession, gereEquipe } from "@/lib/admin/session";
import { nettoyerTextes } from "@/lib/admin/nettoyage";
import { maintenantBruxelles } from "@/lib/planning";
import { traduire as traduireDeepL } from "@/lib/traduction";
import { langues, type Textes } from "@/lib/newsletter";
import {
  estCheminPhoto, estPresente, pagesPossibles, RANGEMENT_PHOTOS, type Fiche, type FicheInterne, type LienPole,
} from "@/lib/equipe";

export type Resultat = { ok?: string; erreur?: string; id?: string };

async function exigerGestion() {
  const s = await exigerSession();
  return { ...s, refuse: !gereEquipe(s.profil) };
}

const estDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const date = (s: unknown) => (estDate(s) ? s : null);
const texte = (s: unknown, max: number) => (typeof s === "string" ? s.trim().slice(0, max) : "");

export type DonneesFiche = Omit<Fiche, "id" | "modifiee_le"> & FicheInterne & { poles: { pole: string; principal: boolean }[] };

// ---------- Enregistrer une fiche ----------
export async function enregistrerFiche(id: string | null, d: DonneesFiche): Promise<Resultat> {
  const { supabase, refuse } = await exigerGestion();
  if (refuse) return { erreur: "Votre compte n'a pas la case « Gère l'équipe »." };
  if (id !== null && !/^[0-9a-f-]{36}$/.test(id)) return { erreur: "Fiche introuvable." };

  const nom_affiche = texte(d.nom_affiche, 60);
  if (!nom_affiche) return { erreur: "Indiquez le nom affiché (prénom, « Dr Nom »…)." };
  const fonction: Textes = nettoyerTextes(d.fonction, 80);
  for (const l of langues) fonction[l] = fonction[l].trim();
  const remplies = langues.filter((l) => fonction[l]);
  if (remplies.length && remplies.length < 3) {
    const manquantes = langues.filter((l) => !fonction[l]).map((l) => l.toUpperCase()).join(", ");
    return { erreur: `Fonction à compléter en ${manquantes} (les trois langues, ou aucune).` };
  }
  const page = typeof d.page === "string" && pagesPossibles.includes(d.page) ? d.page : null;

  // Pôles : au moins un, parmi les pôles de la base ; un seul principal.
  const { data: polesBase } = await supabase.from("poles_equipe").select("slug").returns<{ slug: string }[]>();
  const connus = new Set((polesBase ?? []).map((p) => p.slug));
  const poles = [...new Map((Array.isArray(d.poles) ? d.poles : []).filter((p) => connus.has(p?.pole)).map((p) => [p.pole, Boolean(p.principal)])).entries()];
  if (!poles.length) return { erreur: "Cochez au moins un pôle." };
  const principal = poles.find(([, pr]) => pr)?.[0] ?? poles[0][0];

  const photo_chemin = estCheminPhoto(d.photo_chemin) ? d.photo_chemin : null;
  const accord_photo_le = photo_chemin ? date(d.accord_photo_le) : null;
  if (accord_photo_le && accord_photo_le > maintenantBruxelles().date) return { erreur: "La date de l'accord ne peut pas être dans le futur." };
  const arrivee_le = date(d.arrivee_le);
  const depart_le = date(d.depart_le);
  if (arrivee_le && depart_le && depart_le < arrivee_le) return { erreur: "Le départ ne peut pas précéder l'arrivée." };

  const nom_complet = texte(d.nom_complet, 120) || null;
  const email = texte(d.email, 200).toLowerCase() || null;
  if (email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) return { erreur: "L'adresse e-mail interne ne semble pas valide." };

  const ligne = { nom_affiche, fonction, page, photo_chemin, accord_photo_le, arrivee_le, depart_le };
  let ficheId = id;
  let anciennePhoto: string | null = null;
  if (id) {
    const { data: actuelle } = await supabase.from("fiches_equipe").select("photo_chemin").eq("id", id).maybeSingle<{ photo_chemin: string | null }>();
    if (!actuelle) return { erreur: "Fiche introuvable." };
    anciennePhoto = actuelle.photo_chemin;
    // Nouvelle photo : la base efface d'abord l'accord (il valait pour l'ancienne photo), puis on note l'accord confirmé.
    const nouvellePhoto = photo_chemin !== anciennePhoto;
    const { error } = await supabase.from("fiches_equipe").update(nouvellePhoto ? { ...ligne, accord_photo_le: null } : ligne).eq("id", id);
    if (error) return { erreur: "L'enregistrement a échoué." };
    if (nouvellePhoto && accord_photo_le) {
      const { error: eAccord } = await supabase.from("fiches_equipe").update({ accord_photo_le }).eq("id", id);
      if (eAccord) return { erreur: "La fiche est enregistrée, mais pas l'accord. Réessayez.", id };
    }
  } else {
    const { data, error } = await supabase.from("fiches_equipe").insert(ligne).select("id").single<{ id: string }>();
    if (error || !data) return { erreur: "L'enregistrement a échoué." };
    ficheId = data.id;
  }

  const { error: eInterne } = await supabase.from("fiches_equipe_interne").upsert({ id: ficheId, nom_complet, email });
  if (eInterne) return { erreur: "La fiche est enregistrée, mais pas le nom complet ni l'e-mail. Réessayez.", id: ficheId! };

  // Pôles : on retire ceux décochés, on garde la place des autres, on ajoute les nouveaux en fin de pôle.
  const { data: liens } = await supabase.from("fiches_poles").select("pole, principal, ordre").eq("fiche_id", ficheId!).returns<LienPole[]>();
  const gardes = new Set(poles.map(([p]) => p));
  const aRetirer = (liens ?? []).filter((l) => !gardes.has(l.pole)).map((l) => l.pole);
  if (aRetirer.length) await supabase.from("fiches_poles").delete().eq("fiche_id", ficheId!).in("pole", aRetirer);
  // Le principal passe d'abord à « non » partout (un seul principal autorisé par la base).
  await supabase.from("fiches_poles").update({ principal: false }).eq("fiche_id", ficheId!).neq("pole", principal);
  for (const [pole] of poles) {
    if ((liens ?? []).some((l) => l.pole === pole)) continue;
    const { data: dernier } = await supabase.from("fiches_poles").select("ordre").eq("pole", pole).order("ordre", { ascending: false }).limit(1).maybeSingle<{ ordre: number }>();
    await supabase.from("fiches_poles").insert({ fiche_id: ficheId, pole, principal: false, ordre: (dernier?.ordre ?? -1) + 1 });
  }
  const { error: ePrincipal } = await supabase.from("fiches_poles").update({ principal: true }).eq("fiche_id", ficheId!).eq("pole", principal);
  if (ePrincipal) return { erreur: "La fiche est enregistrée, mais pas le pôle principal. Réessayez.", id: ficheId! };

  // L'ancienne photo, remplacée ou retirée, est effacée du rangement.
  if (anciennePhoto && anciennePhoto !== photo_chemin) await supabase.storage.from(RANGEMENT_PHOTOS).remove([anciennePhoto]);

  updateTag("equipe");
  return { ok: "Enregistré.", id: ficheId! };
}

// ---------- Photo ----------
/** Retire d'un JPEG tout ce qui n'est pas l'image : informations de l'appareil, lieu, date, commentaires.
 *  Le navigateur en retire déjà l'essentiel en redessinant la photo ; ceci le garantit côté serveur. */
function retirerMetadonnees(octets: Uint8Array): Uint8Array | null {
  if (octets[0] !== 0xff || octets[1] !== 0xd8) return null;
  const morceaux: Uint8Array[] = [octets.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= octets.length) {
    if (octets[i] !== 0xff) return null;
    const marqueur = octets[i + 1];
    if (marqueur === 0xda) { morceaux.push(octets.subarray(i)); break; } // début de l'image elle-même : on garde tout le reste
    const longueur = (octets[i + 2] << 8) | octets[i + 3];
    if (longueur < 2 || i + 2 + longueur > octets.length) return null;
    const metadonnee = (marqueur >= 0xe1 && marqueur <= 0xef) || marqueur === 0xfe; // APP1–APP15 (EXIF, XMP…), commentaires
    if (!metadonnee) morceaux.push(octets.subarray(i, i + 2 + longueur));
    i += 2 + longueur;
  }
  if (morceaux.length < 2) return null;
  const total = morceaux.reduce((n, m) => n + m.length, 0);
  const sortie = new Uint8Array(total);
  let p = 0;
  for (const m of morceaux) { sortie.set(m, p); p += m.length; }
  return sortie;
}

/** Reçoit la photo déjà recadrée (600 × 600, JPEG) et la range sous un nom tiré au hasard. */
export async function televerserPhoto(form: FormData): Promise<{ chemin?: string; erreur?: string }> {
  const { supabase, refuse } = await exigerGestion();
  if (refuse) return { erreur: "Votre compte n'a pas la case « Gère l'équipe »." };
  const fichier = form.get("photo");
  if (!(fichier instanceof Blob) || fichier.size === 0) return { erreur: "Aucune photo reçue." };
  if (fichier.size > 1024 * 1024) return { erreur: "Photo trop lourde (1 Mo au plus)." };
  const propre = retirerMetadonnees(new Uint8Array(await fichier.arrayBuffer()));
  if (!propre) return { erreur: "Ce fichier n'est pas une photo JPEG valide." };
  const chemin = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(RANGEMENT_PHOTOS).upload(chemin, propre, { contentType: "image/jpeg", upsert: false });
  if (error) return { erreur: "La photo n'a pas pu être enregistrée. Réessayez." };
  return { chemin };
}

/** Une photo envoyée puis abandonnée (fiche non enregistrée) est effacée tout de suite. */
export async function abandonnerPhoto(chemin: string): Promise<void> {
  const { supabase, refuse } = await exigerGestion();
  if (refuse || !estCheminPhoto(chemin)) return;
  const { count } = await supabase.from("fiches_equipe").select("id", { count: "exact", head: true }).eq("photo_chemin", chemin);
  if (!count) await supabase.storage.from(RANGEMENT_PHOTOS).remove([chemin]);
}

// ---------- Fonction : proposition de traduction ----------
export async function traduireFonction(fr: string): Promise<{ nl?: string; en?: string; erreur?: string }> {
  const { refuse } = await exigerGestion();
  if (refuse) return { erreur: "Votre compte n'a pas la case « Gère l'équipe »." };
  const source = texte(fr, 80);
  if (!source) return { erreur: "Écrivez d'abord la fonction en français." };
  try {
    const [nl, en] = await Promise.all([traduireDeepL([source], "nl"), traduireDeepL([source], "en")]);
    if (!nl || !en) return { erreur: "La traduction automatique n'est pas encore branchée : écrivez NL et EN vous-même, ou choisissez un intitulé proposé." };
    return { nl: nl[0], en: en[0] };
  } catch {
    return { erreur: "Le service de traduction n'a pas répondu. Réessayez plus tard." };
  }
}

// ---------- Ordre dans un pôle ----------
export async function deplacerDansPole(form: FormData) {
  const { supabase, refuse } = await exigerGestion();
  if (refuse) return;
  const fiche = String(form.get("fiche") ?? "");
  const pole = String(form.get("pole") ?? "");
  const sens = form.get("sens") === "haut" ? -1 : 1;
  const { data: liens } = await supabase.from("fiches_poles").select("id, fiche_id, ordre").eq("pole", pole).order("ordre").order("id")
    .returns<{ id: number; fiche_id: string; ordre: number }[]>();
  const liste = liens ?? [];
  // Seules les personnes présentes sont visibles : on échange avec la voisine présente la plus proche.
  const { data: dates } = await supabase.from("fiches_equipe").select("id, arrivee_le, depart_le").in("id", liste.map((l) => l.fiche_id))
    .returns<{ id: string; arrivee_le: string | null; depart_le: string | null }[]>();
  const aujourdhui = maintenantBruxelles().date;
  const presentes = new Set((dates ?? []).filter((d) => estPresente(d, aujourdhui)).map((d) => d.id));
  const visibles = liste.filter((l) => presentes.has(l.fiche_id));
  const a = visibles.findIndex((l) => l.fiche_id === fiche);
  const b = a + sens;
  if (a < 0 || b < 0 || b >= visibles.length) return;
  const i = liste.indexOf(visibles[a]);
  const j = liste.indexOf(visibles[b]);
  [liste[i], liste[j]] = [liste[j], liste[i]];
  // On renumérote tout le pôle (quelques personnes seulement).
  for (const [n, l] of liste.entries()) if (l.ordre !== n) await supabase.from("fiches_poles").update({ ordre: n }).eq("id", l.id);
  updateTag("equipe");
  redirect(`/admin/equipe?pole=${encodeURIComponent(pole)}`);
}

// ---------- Supprimer (administrateur seulement) ----------
export async function supprimerFiche(id: string): Promise<Resultat> {
  const { supabase, profil } = await exigerSession();
  if (profil.role !== "administrateur") return { erreur: "Seul l'administrateur supprime une fiche. Notez plutôt un départ." };
  const { data: f } = await supabase.from("fiches_equipe").select("photo_chemin").eq("id", id).maybeSingle<{ photo_chemin: string | null }>();
  if (!f) return { erreur: "Fiche introuvable." };
  const { error } = await supabase.from("fiches_equipe").delete().eq("id", id);
  if (error) return { erreur: "La suppression a échoué." };
  if (f.photo_chemin) await supabase.storage.from(RANGEMENT_PHOTOS).remove([f.photo_chemin]);
  updateTag("equipe");
  redirect("/admin/equipe");
}
