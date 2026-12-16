// Nettoyage des données envoyées par l'éditeur (newsletter, planning) avant de les écrire dans la base.
// On ne fait jamais confiance au navigateur : longueurs limitées, types vérifiés, liens filtrés.
import { nettoyerRiche } from "@/lib/texte-riche";
import { estCheminImage, langues, TEXTE_BLOC_MAX, type Bloc, type Textes, type TypeBloc } from "@/lib/newsletter";

const types: TypeBloc[] = ["titre", "texte", "encadre", "bouton", "photo", "photo-texte", "galerie", "separateur"];

export function nettoyerTextes(t: unknown, max: number): Textes {
  const src = (t ?? {}) as Record<string, unknown>;
  const r = { fr: "", nl: "", en: "" } as Textes;
  for (const l of langues) r[l] = typeof src[l] === "string" ? (src[l] as string).slice(0, max) : "";
  return r;
}

export function nettoyerBlocs(blocs: unknown): Bloc[] {
  if (!Array.isArray(blocs)) return [];
  return blocs.slice(0, 40).flatMap((b) => {
    const x = b as Partial<Bloc>;
    if (!x || !types.includes(x.type as TypeBloc)) return [];
    const bloc: Bloc = { id: String(x.id ?? crypto.randomUUID()).slice(0, 40), type: x.type as TypeBloc, textes: nettoyerTextes(x.textes, TEXTE_BLOC_MAX) };
    // Liens : uniquement vers une page du site (/…) ou une adresse https sûre.
    if (x.type === "bouton" && typeof x.lien === "string" && /^(\/[^\s]*|https:\/\/[^\s]+)$/.test(x.lien)) bloc.lien = x.lien.slice(0, 300);
    // Texte mis en forme : on ne garde que la mise en forme autorisée (voir lib/texte-riche.ts).
    if (x.type === "texte" || x.type === "photo-texte" || x.type === "encadre")
      for (const l of langues) bloc.textes[l] = nettoyerRiche(bloc.textes[l]);
    if (x.type === "separateur") { bloc.textes = { fr: "", nl: "", en: "" }; bloc.separation = x.separation === "espace" ? "espace" : "ligne"; }
    // Photos : seulement des fichiers de notre rangement (nom tiré au hasard), avec leur description.
    if (x.type === "photo" || x.type === "photo-texte" || x.type === "galerie") {
      const max = x.type === "galerie" ? 3 : 1;
      bloc.photos = (Array.isArray(x.photos) ? x.photos : [])
        .filter((p) => estCheminImage(p?.chemin))
        .slice(0, max)
        .map((p) => ({ chemin: p.chemin, alt: nettoyerTextes(p.alt, 300) }));
      const mini = 25, maxi = x.type === "photo-texte" ? 50 : 100;
      const t = Math.round(Number(x.taille));
      bloc.taille = Number.isFinite(t) ? Math.min(maxi, Math.max(mini, t)) : x.type === "photo-texte" ? 40 : 100;
      const positions = x.type === "photo-texte" ? ["gauche", "droite"] : ["gauche", "centre", "droite"];
      bloc.position = positions.includes(x.position as string) ? x.position : x.type === "photo-texte" ? "gauche" : "centre";
    }
    return [bloc];
  });
}
