// Affichage d'un numéro de newsletter, aux couleurs de la MME.
// Sert à la fois pour l'aperçu de l'éditeur et pour la page publique du numéro.
import type { Locale } from "@/lib/i18n";
import type { CSSProperties } from "react";
import TexteBloc from "@/components/TexteRiche";
import { urlImage, type Bloc, type PhotoBloc } from "@/lib/newsletter";

// Simple <img> : la même mise en page servira à l'e-mail, où l'optimisation d'images du site n'existe pas.
function Img({ p, langue }: { p: PhotoBloc; langue: Locale }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={urlImage(p.chemin)} alt={p.alt[langue] ?? ""} loading="lazy" decoding="async" />;
}
const taille = (b: Bloc) => ({ "--taille": `${b.taille ?? 100}%` }) as CSSProperties;


/** Blocs « photo », « photo + texte » et « galerie » (newsletter et fiches du planning). */
export const estBlocPhoto = (b: Bloc) => b.type === "photo" || b.type === "photo-texte" || b.type === "galerie";
export function BlocPhotoAffiche({ b, langue }: { b: Bloc; langue: Locale }) {
  const t = b.textes[langue];
  if (b.type === "photo") {
    const p = b.photos?.[0];
    if (!p) return <p className="numero-photo-vide">Photo à ajouter</p>;
    return (
      <figure className={`numero-photo numero-pos-${b.position ?? "centre"}`} style={taille(b)}>
        <Img p={p} langue={langue} />
        {t && <figcaption>{t}</figcaption>}
      </figure>
    );
  }
  if (b.type === "photo-texte") {
    const p = b.photos?.[0];
    return (
      <div className={`numero-photo-texte numero-pos-${b.position ?? "gauche"}`} style={taille(b)}>
        {p ? <Img p={p} langue={langue} /> : <span className="numero-photo-vide">Photo à ajouter</span>}
        <TexteBloc valeur={t} />
      </div>
    );
  }
  if (b.type === "galerie") {
    const ps = b.photos ?? [];
    return (
      <figure className="numero-galerie">
        <div style={{ gridTemplateColumns: `repeat(${Math.max(ps.length, 1)}, 1fr)` }}>
          {ps.length ? ps.map((p) => <Img key={p.chemin} p={p} langue={langue} />) : <span className="numero-photo-vide">Photos à ajouter</span>}
        </div>
        {t && <figcaption>{t}</figcaption>}
      </figure>
    );
  }
  return null;
}

/** Bloc « Séparation » : une ligne fine ou un simple espace entre deux articles. */
export function BlocSeparation({ b }: { b: Bloc }) {
  return b.separation === "espace" ? <div className="numero-espace" aria-hidden="true" /> : <hr className="numero-separateur" />;
}

const surtitres: Record<Locale, string> = { fr: "NEWSLETTER", nl: "NIEUWSBRIEF", en: "NEWSLETTER" };
const aNoter: Record<Locale, string> = { fr: "À NOTER", nl: "OM TE ONTHOUDEN", en: "PLEASE NOTE" };

export default function ApercuNumero({ titre, blocs, langue, numero, date }: {
  titre: string; blocs: Bloc[]; langue: Locale; numero: number | null; date?: string;
}) {
  return (
    <article className="numero" lang={langue}>
      <p className="numero-surtitre">
        {surtitres[langue]}
        {numero ? ` · N° ${numero}` : ""}
        {date ? ` · ${date}` : ""}
      </p>
      <h2 className="numero-titre">{titre || "…"}</h2>
      {blocs.map((b) => {
        const t = b.textes[langue];
        if (b.type === "titre") return <h3 key={b.id} className="numero-intertitre">{t}</h3>;
        if (b.type === "encadre")
          return (
            <div key={b.id} className="numero-encadre">
              <span>{aNoter[langue]}</span>
              <TexteBloc valeur={t} encadre />
            </div>
          );
        if (b.type === "bouton")
          return (
            <p key={b.id}>
              <a className="bouton bouton-plein" href={b.lien || "#"} {...(b.lien?.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {t || "…"}
              </a>
            </p>
          );
        if (estBlocPhoto(b)) return <BlocPhotoAffiche key={b.id} b={b} langue={langue} />;
        if (b.type === "separateur") return <BlocSeparation key={b.id} b={b} />;
        return <TexteBloc key={b.id} valeur={t} />;
      })}
    </article>
  );
}
