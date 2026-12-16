// Newsletter : forme des données (partagée entre l'éditeur et le site). La lecture des numéros publiés est dans newsletter-publique.ts.
import type { Locale } from "@/lib/i18n";

export type Textes = Record<Locale, string>;
export type TypeBloc = "titre" | "texte" | "encadre" | "bouton" | "photo" | "photo-texte" | "galerie" | "separateur";
/** Photo d'un bloc : nom du fichier dans le rangement « images-newsletter », description pour les personnes malvoyantes. */
export type PhotoBloc = { chemin: string; alt: Textes };
export type Bloc = {
  id: string;
  type: TypeBloc;
  textes: Textes; // texte du bloc ; pour « photo » et « galerie » : légende facultative
  lien?: string;
  photos?: PhotoBloc[]; // 1 photo (« photo », « photo-texte ») ou 2 à 3 (« galerie »)
  taille?: number; // largeur de la photo en % : 25 à 100 (« photo »), 25 à 50 (« photo-texte »)
  position?: "gauche" | "centre" | "droite"; // « photo » : les trois ; « photo-texte » : gauche ou droite
  separation?: "ligne" | "espace"; // « separateur » : une ligne fine ou un simple espace (pas de texte)
};
export type Numero = {
  id: string; numero: number | null; titre: Textes; blocs: Bloc[];
  statut: "brouillon" | "programmee" | "publiee"; publiee_le: string | null; modifiee_le: string;
};

export const langues: Locale[] = ["fr", "nl", "en"];
export const libellesBlocs: Record<TypeBloc, string> = {
  titre: "Intertitre", texte: "Texte", encadre: "Encadré (à noter)", bouton: "Bouton (lien)",
  photo: "Photo", "photo-texte": "Photo + texte", galerie: "Galerie (2 ou 3 photos)", separateur: "Séparation (ligne ou espace)",
};

/** Longueur maximale du texte d'un bloc, par langue (environ 5 pages A4). Avant le 16/12/2026 : 4 000. */
export const TEXTE_BLOC_MAX = 20000;

export const RANGEMENT_IMAGES = "images-newsletter";
export const estCheminImage = (c: unknown): c is string => typeof c === "string" && /^[0-9a-f-]{36}\.jpg$/.test(c);
export const urlImage = (chemin: string) =>
  `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")}/storage/v1/object/public/${RANGEMENT_IMAGES}/${chemin}`;
/** Blocs dont le texte est facultatif (légende). */
export const texteFacultatif = (t: TypeBloc) => t === "photo" || t === "galerie" || t === "separateur";
export const textesVides = (): Textes => ({ fr: "", nl: "", en: "" });

/** Nouveau bloc vide, avec ses réglages par défaut (commun aux trois éditeurs). */
export const nouveauBloc = (type: TypeBloc): Bloc => ({
  id: crypto.randomUUID(), type, textes: textesVides(),
  ...(type === "bouton" ? { lien: "/fr" } : {}),
  ...(type === "photo" ? { photos: [], taille: 100, position: "centre" as const } : {}),
  ...(type === "photo-texte" ? { photos: [], taille: 40, position: "gauche" as const } : {}),
  ...(type === "galerie" ? { photos: [] } : {}),
  ...(type === "separateur" ? { separation: "ligne" as const } : {}),
});

/** Liste des langues encore incomplètes d'un numéro (titre ou bloc vide). */
export function languesManquantes(n: Pick<Numero, "titre" | "blocs">): Locale[] {
  return langues.filter((l) => !n.titre[l]?.trim() || n.blocs.some((b) =>
    (!texteFacultatif(b.type) && !b.textes[l]?.trim()) || (b.photos ?? []).some((p) => !p.alt[l]?.trim())));
}

/** Blocs photo sans photo (à compléter avant publication). */
export function photosManquantes(n: Pick<Numero, "blocs">): number {
  return n.blocs.filter((b) => {
    const nb = (b.photos ?? []).length;
    return b.type === "galerie" ? nb < 2 : (b.type === "photo" || b.type === "photo-texte") ? nb < 1 : false;
  }).length;
}

