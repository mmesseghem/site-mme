"use client";
// Petit diaporama de photos : défilement automatique (sauf si le visiteur préfère moins d'animations),
// pause au survol ou au clavier, boutons précédent / suivant, points, et vignettes en version « grande ».
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export type PhotoDiapo = { src: string; largeur: number; hauteur: number; alt: string };
export type TextesDiapo = { precedente: string; suivante: string; pause: string; lecture: string; photoN: string };

export default function Diaporama({
  photos,
  t,
  grand = false,
  intervalle = 4500,
}: {
  photos: PhotoDiapo[];
  t: TextesDiapo;
  grand?: boolean;
  intervalle?: number;
}) {
  const [index, setIndex] = useState(0);
  const [enPause, setEnPause] = useState(false); // choix du visiteur (bouton)
  const [survol, setSurvol] = useState(false); // souris ou clavier dans le diaporama
  const [moinsAnimations, setMoinsAnimations] = useState(false);
  const total = photos.length;

  useEffect(() => {
    const requete = window.matchMedia("(prefers-reduced-motion: reduce)");
    const maj = () => setMoinsAnimations(requete.matches);
    maj();
    requete.addEventListener("change", maj);
    return () => requete.removeEventListener("change", maj);
  }, []);

  const aller = useCallback((i: number) => setIndex(((i % total) + total) % total), [total]);
  const defile = total > 1 && !enPause && !survol && !moinsAnimations;

  useEffect(() => {
    if (!defile) return;
    const minuterie = window.setTimeout(() => aller(index + 1), intervalle);
    return () => window.clearTimeout(minuterie);
  }, [defile, index, intervalle, aller]);

  if (total === 0) return null;
  const libelle = (i: number) => t.photoN.replace("{n}", String(i + 1)).replace("{t}", String(total));

  return (
    <div
      className={"diapo" + (grand ? " diapo-grand" : "")}
      role="region"
      aria-roledescription="carrousel"
      aria-label={libelle(index)}
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocus={() => setSurvol(true)}
      onBlur={() => setSurvol(false)}
    >
      <div className="diapo-cadre">
        {photos.map((p, i) => (
          <Image
            key={p.src}
            src={p.src}
            alt={p.alt}
            width={p.largeur}
            height={p.hauteur}
            sizes={grand ? "(max-width: 960px) 100vw, 760px" : "(max-width: 960px) 100vw, 460px"}
            className={"diapo-photo" + (i === index ? " visible" : "")}
            aria-hidden={i !== index}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
        {total > 1 && (
          <>
            <button type="button" className="diapo-fleche precedente" onClick={() => aller(index - 1)} aria-label={t.precedente}>
              ‹
            </button>
            <button type="button" className="diapo-fleche suivante" onClick={() => aller(index + 1)} aria-label={t.suivante}>
              ›
            </button>
            {!moinsAnimations && (
              <button
                type="button"
                className="diapo-pause"
                onClick={() => setEnPause(!enPause)}
                aria-label={enPause ? t.lecture : t.pause}
              >
                {enPause ? "▶" : "❚❚"}
              </button>
            )}
          </>
        )}
      </div>
      {total > 1 && !grand && (
        <div className="diapo-points">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              className={i === index ? "actif" : ""}
              aria-label={libelle(i)}
              aria-current={i === index}
              onClick={() => aller(i)}
            />
          ))}
        </div>
      )}
      {total > 1 && grand && (
        <div className="diapo-vignettes">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              className={i === index ? "actif" : ""}
              aria-label={libelle(i)}
              aria-current={i === index}
              onClick={() => aller(i)}
            >
              <Image src={p.src} alt="" width={p.largeur} height={p.hauteur} sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
