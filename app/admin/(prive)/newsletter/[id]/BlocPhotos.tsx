"use client";
// Partie « photos » d'un bloc de newsletter : choix des photos (réduites dans le navigateur), accord des personnes,
// curseur de taille, position, description de chaque photo dans la langue affichée.
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { textesVides, urlImage, type Bloc, type PhotoBloc } from "@/lib/newsletter";
import { televerserImage } from "../../../newsletter-actions";

const LARGEUR_MAX = 1600; // pixels : bien assez pour une newsletter, même sur grand écran

/** Redessine la photo (sans ses informations cachées), réduite à 1600 px de large au plus, en JPEG de moins de 2 Mo. */
async function reduire(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier, { imageOrientation: "from-image" });
  const echelle = Math.min(1, LARGEUR_MAX / image.width);
  const c = document.createElement("canvas");
  c.width = Math.round(image.width * echelle);
  c.height = Math.round(image.height * echelle);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(image, 0, 0, c.width, c.height);
  for (const qualite of [0.85, 0.75, 0.65, 0.55]) {
    const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", qualite));
    if (b && b.size <= 1.9 * 1024 * 1024) return b;
  }
  throw new Error("trop lourde");
}

const libellesPosition = { gauche: "À gauche", centre: "Au centre", droite: "À droite" } as const;

export default function BlocPhotos({ bloc, langue, lectureSeule, onChange }: {
  bloc: Bloc; langue: Locale; lectureSeule: boolean; onChange: (m: Partial<Bloc>) => void;
}) {
  const [accord, setAccord] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const photos = bloc.photos ?? [];
  const max = bloc.type === "galerie" ? 3 : 1;
  const tailleMax = bloc.type === "photo-texte" ? 50 : 100;

  async function ajouter(fichier: File | undefined, remplace?: number) {
    if (!fichier) return;
    setErreur(null);
    if (!accord) return setErreur("Cochez d'abord la case sur l'accord des personnes reconnaissables.");
    setEnvoi(true);
    try {
      const form = new FormData();
      form.append("photo", await reduire(fichier), "photo.jpg");
      form.append("accord", "oui");
      const r = await televerserImage(form);
      if (!r.chemin) return setErreur(r.erreur ?? "La photo n'a pas pu être enregistrée.");
      const nouvelle: PhotoBloc = { chemin: r.chemin, alt: remplace !== undefined ? photos[remplace].alt : textesVides() };
      onChange({ photos: remplace !== undefined ? photos.map((p, i) => (i === remplace ? nouvelle : p)) : [...photos, nouvelle] });
    } catch {
      setErreur("Cette photo n'a pas pu être lue. Essayez une photo JPEG ou PNG.");
    } finally {
      setEnvoi(false);
    }
  }

  const majAlt = (i: number, v: string) => onChange({ photos: photos.map((p, j) => (j === i ? { ...p, alt: { ...p.alt, [langue]: v } } : p)) });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {photos.map((p, i) => (
        <div key={p.chemin} style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlImage(p.chemin)} alt="" style={{ width: 120, height: 90, objectFit: "cover", borderRadius: 8 }} />
          <div style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 6 }}>
            <label className="admin-petit">
              Description de la photo ({langue.toUpperCase()}), pour les personnes malvoyantes : ce qu&apos;on y voit, sans nommer personne
              <input value={p.alt[langue]} maxLength={300} disabled={lectureSeule} onChange={(e) => majAlt(i, e.target.value)} />
            </label>
            {!lectureSeule && (
              <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <label className="admin-bouton-contour" style={{ cursor: "pointer" }}>
                  Changer
                  <input type="file" accept="image/*" hidden disabled={envoi} onChange={(e) => { ajouter(e.target.files?.[0], i); e.target.value = ""; }} />
                </label>
                <button type="button" className="admin-bouton-contour" disabled={envoi}
                  onClick={() => onChange({ photos: photos.filter((_, j) => j !== i) })}>Retirer la photo</button>
              </span>
            )}
          </div>
        </div>
      ))}

      {!lectureSeule && photos.length < max && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: 10, border: "1px dashed var(--bordure)", borderRadius: 10 }}>
          <label className="admin-petit" style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} style={{ marginTop: 3 }} />
            Les personnes reconnaissables sur cette photo ont donné leur accord pour sa publication (pour un enfant : ses parents).
          </label>
          <label className="admin-bouton-contour" style={{ alignSelf: "flex-start", cursor: accord && !envoi ? "pointer" : "not-allowed", opacity: accord ? 1 : 0.5 }}>
            {envoi ? "Envoi de la photo…" : photos.length ? "+ Ajouter une autre photo" : "+ Choisir une photo"}
            <input type="file" accept="image/*" hidden disabled={!accord || envoi} onChange={(e) => { ajouter(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {bloc.type === "galerie" && <span className="admin-petit">2 ou 3 photos, côte à côte.</span>}
        </div>
      )}
      {erreur && <p className="admin-erreur" role="alert" style={{ margin: 0 }}>{erreur}</p>}

      {bloc.type !== "galerie" && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
          <label className="admin-petit" style={{ display: "flex", gap: 8, alignItems: "center" }}>
            Taille de la photo
            <input type="range" min={25} max={tailleMax} step={5} value={bloc.taille ?? tailleMax} disabled={lectureSeule}
              onChange={(e) => onChange({ taille: Number(e.target.value) })} style={{ width: 180 }} />
            <strong>{bloc.taille ?? tailleMax} %</strong>
          </label>
          <span style={{ display: "flex", gap: 6 }} role="group" aria-label="Position de la photo">
            {(bloc.type === "photo-texte" ? (["gauche", "droite"] as const) : (["gauche", "centre", "droite"] as const)).map((pos) => (
              <button key={pos} type="button" className="admin-bouton-contour" disabled={lectureSeule}
                aria-pressed={bloc.position === pos} onClick={() => onChange({ position: pos })}
                style={bloc.position === pos ? { background: "var(--bordeaux)", color: "var(--blanc)", borderColor: "var(--bordeaux)" } : undefined}>
                {libellesPosition[pos]}
              </button>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}
