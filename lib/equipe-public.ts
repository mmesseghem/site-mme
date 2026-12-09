// Lecture des fiches de l'équipe pour les pages publiques (trombinoscope, pages des pôles). Côté serveur uniquement.
// Mis en cache, rafraîchi à chaque enregistrement dans l'espace d'administration (étiquette « equipe »).
// La base ne donne l'adresse d'une photo qu'avec l'accord de la personne (colonne « photo_publique ») :
// sans accord, le site montre les initiales.
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Bloc } from "@/content/pages/types";
import { groupesTrombi, membresTrombi } from "@/content/trombinoscope";
import { initiales, urlPhoto } from "@/lib/equipe";
import type { Locale } from "@/lib/i18n";
import type { Textes } from "@/lib/newsletter";

export type PolePublic = { slug: string; nom: Textes; couleur: string; page: string | null; ordre: number };
export type MembrePublic = {
  id: string;
  nom: string;
  fonction: Textes;
  page: string | null;
  photo: string | null;
  // Le premier pôle est le pôle principal (place sur la sphère) ; « ordre » range la personne dans le pôle.
  poles: { slug: string; ordre: number }[];
};
export type EquipePublique = { poles: PolePublic[]; membres: MembrePublic[]; exemple: boolean };

const configure = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

// TRANSITOIRE (jusqu'à la reprise des fiches dans Supabase) : sur les liens de prévisualisation et en local,
// tant que la base n'a encore aucune fiche, on montre l'ancienne liste écrite dans le code.
// Jamais sur le site en ligne. À retirer avec content/trombinoscope.ts (membres) et les portraits du dépôt.
const exemplesPermis = () => process.env.VERCEL_ENV !== "production";
const slugsPoles = ["accueil", "medecine-generale", "kinesitherapie", "pole-infirmier", "psychosocial", "actrices-en-sante", "pole-administratif"];
function exemple(): EquipePublique {
  const poles = groupesTrombi.map((g, i) => ({ slug: slugsPoles[i], nom: g.nom, couleur: g.couleur, page: g.page ?? null, ordre: i + 1 }));
  const membres = membresTrombi.map((m, i) => ({
    id: `exemple-${i}`,
    nom: m.nom,
    fonction: m.role,
    page: m.page ?? null,
    photo: m.photo ?? null,
    poles: m.groupes.map((g) => ({ slug: slugsPoles[g], ordre: i })),
  }));
  return { poles, membres, exemple: true };
}
const vide = (): EquipePublique => (exemplesPermis() ? exemple() : { poles: [], membres: [], exemple: false });

type LigneFiche = { id: string; nom_affiche: string; fonction: Textes; page: string | null; photo_publique: string | null };
type LignePole = { fiche_id: string; pole: string; principal: boolean; ordre: number };

export async function equipePublique(): Promise<EquipePublique> {
  "use cache";
  cacheTag("equipe");
  cacheLife("hours");
  if (!configure()) return vide();
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // La base ne renvoie que les personnes présentes (arrivée passée, pas encore parties).
  const [p, f, l] = await Promise.all([
    client.from("poles_equipe").select("slug, nom, couleur, page, ordre").order("ordre").returns<PolePublic[]>(),
    client.from("fiches_equipe").select("id, nom_affiche, fonction, page, photo_publique").order("nom_affiche").returns<LigneFiche[]>(),
    client.from("fiches_poles").select("fiche_id, pole, principal, ordre").returns<LignePole[]>(),
  ]);
  if (p.error || f.error || l.error) return vide();
  if (!f.data?.length) return vide();

  const ordrePole = new Map((p.data ?? []).map((x) => [x.slug, x.ordre]));
  const membres: MembrePublic[] = f.data.map((x) => {
    const liens = (l.data ?? [])
      .filter((y) => y.fiche_id === x.id && ordrePole.has(y.pole))
      .sort((a, b) => Number(b.principal) - Number(a.principal) || ordrePole.get(a.pole)! - ordrePole.get(b.pole)!);
    return {
      id: x.id,
      nom: x.nom_affiche,
      fonction: x.fonction,
      page: x.page,
      photo: x.photo_publique ? urlPhoto(x.photo_publique) : null,
      poles: liens.map((y) => ({ slug: y.pole, ordre: y.ordre })),
    };
  });
  return { poles: p.data ?? [], membres: membres.filter((m) => m.poles.length), exemple: false };
}

/** Membres d'un pôle, dans l'ordre choisi dans l'espace d'administration. */
export function membresDuPole(e: EquipePublique, slug: string): MembrePublic[] {
  const ordre = (m: MembrePublic) => m.poles.find((x) => x.slug === slug)?.ordre ?? 0;
  return e.membres.filter((m) => m.poles.some((x) => x.slug === slug)).sort((a, b) => ordre(a) - ordre(b));
}

// Description des portraits : la fonction, jamais le nom de la personne (règle des photos du site).
const altPortrait: Record<Locale, (f: string) => string> = {
  fr: (f) => `Portrait : ${f.toLocaleLowerCase("fr")}`,
  nl: (f) => `Portret: ${f.toLocaleLowerCase("nl")}`,
  en: (f) => `Portrait: ${f.toLocaleLowerCase("en")}`,
};

/**
 * Remplit les blocs qui renvoient aux fiches de l'équipe :
 * - « portraits » avec `pole` : les personnes du pôle (photo si accord, sinon initiales) ;
 * - « photo » avec `fiche` (nom de page, ex. « logopedie ») : la photo de la personne de cette page, sinon rien ;
 * - « personne » avec `fiche` (fonction en français) : nom, fonction et photo de cette personne, sinon ses initiales.
 */
export async function remplirBlocsEquipe(blocs: Bloc[], lang: Locale): Promise<Bloc[]> {
  if (!blocs.some((b) => (b.t === "portraits" && b.pole) || (b.t === "photo" && b.fiche) || (b.t === "personne" && b.fiche))) return blocs;
  const e = await equipePublique();
  const res: Bloc[] = [];
  for (const b of blocs) {
    if (b.t === "portraits" && b.pole) {
      const items = membresDuPole(e, b.pole).map((m) => ({
        src: m.photo ?? undefined,
        alt: m.photo ? altPortrait[lang](m.fonction[lang] ?? "") : undefined,
        initiales: initiales(m.nom),
        nom: m.nom,
        role: m.fonction[lang] ?? "",
      }));
      if (items.length) res.push({ ...b, items });
    } else if (b.t === "photo" && b.fiche) {
      const m = e.membres.find((x) => x.page === b.fiche && x.photo);
      if (m) res.push({ ...b, src: m.photo! });
    } else if (b.t === "personne" && b.fiche) {
      const m = e.membres.find((x) => x.fonction.fr === b.fiche);
      res.push(m
        ? { ...b, nom: m.nom, role: m.fonction[lang] ?? b.role, src: m.photo ?? undefined, initiales: initiales(m.nom) }
        : { ...b, src: undefined, initiales: initiales(b.nom) });
    } else res.push(b);
  }
  return res;
}
