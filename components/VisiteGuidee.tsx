"use client";
// Visite guidée de la page d'accueil : met une zone en évidence, avec une bulle d'explication, étape par étape.
// Se lance uniquement à la demande, par une adresse avec « ?visite » (lien en bas de l'accueil, bandeau, réunion…).
// Rien n'est enregistré chez le visiteur. Clavier : Échap ferme, flèches gauche/droite pour naviguer.
// Les zones visées portent l'attribut data-visite="…" (voir content/visite.ts).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { textesVisite } from "@/content/visite";
import type { Locale } from "@/lib/i18n";

type Rect = { top: number; left: number; width: number; height: number };
const MARGE = 8;

function cibleVisible(cles: string[]): HTMLElement | null {
  for (const c of cles) {
    for (const el of document.querySelectorAll<HTMLElement>(`[data-visite="${c}"]`)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden") return el;
    }
  }
  return null;
}

export default function VisiteGuidee({ lang }: { lang: Locale }) {
  const params = useSearchParams();
  const router = useRouter();
  const chemin = usePathname();
  const demandee = params.has("visite");
  const [etape, setEtape] = useState(0);
  const t = textesVisite[lang];
  const total = t.etapes.length;

  const fermer = useCallback(() => {
    setEtape(0);
    router.replace(chemin, { scroll: false }); // retire « ?visite » de l'adresse
  }, [router, chemin]);

  if (!demandee) return null;
  return <Visite key={etape} etape={etape} total={total} t={t} onAller={setEtape} onFermer={fermer} />;
}

function Visite({ etape, total, t, onAller, onFermer }: {
  etape: number; total: number; t: (typeof textesVisite)[Locale]; onAller: (n: number) => void; onFermer: () => void;
}) {
  const e = t.etapes[etape];
  const [rect, setRect] = useState<Rect | null>(null);
  const bulleRef = useRef<HTMLDivElement>(null);
  const premier = etape === 0;
  const dernier = etape === total - 1;

  // Trouver la zone, la faire défiler au milieu de l'écran, puis suivre sa position (défilement, rotation de l'écran).
  useLayoutEffect(() => {
    const el = e.cibles.length ? cibleVisible(e.cibles) : null;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mesurer = () => {
      if (!el) return setRect(null);
      const r = el.getBoundingClientRect();
      setRect({ top: r.top - MARGE, left: r.left - MARGE, width: r.width + 2 * MARGE, height: r.height + 2 * MARGE });
    };
    if (el) {
      const r = el.getBoundingClientRect();
      const comportement: ScrollBehavior = reduit ? "auto" : "smooth";
      if (window.innerWidth < 700) {
        // Téléphone : la zone en haut de l'écran, la bulle en dessous (ou en bas de l'écran).
        window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 24), behavior: comportement });
      } else {
        // Une zone plus haute que l'écran : on montre son début.
        el.scrollIntoView({ block: r.height > window.innerHeight * 0.6 ? "start" : "center", behavior: comportement });
      }
    }
    const image = requestAnimationFrame(mesurer);
    window.addEventListener("scroll", mesurer, { passive: true });
    window.addEventListener("resize", mesurer);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", mesurer);
      window.removeEventListener("resize", mesurer);
    };
  }, [e]);

  // Clavier et focus : la bulle reçoit le focus à chaque étape (lecteurs d'écran).
  useEffect(() => {
    bulleRef.current?.focus();
    const touche = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onFermer();
      else if (ev.key === "ArrowRight" && !dernier) onAller(etape + 1);
      else if (ev.key === "ArrowLeft" && !premier) onAller(etape - 1);
      else if (ev.key === "Tab" && bulleRef.current) {
        // Le focus reste dans la bulle tant que la visite est ouverte.
        const f = bulleRef.current.querySelectorAll<HTMLElement>("button");
        if (!f.length) return;
        const a = document.activeElement;
        if (ev.shiftKey && (a === f[0] || a === bulleRef.current)) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && a === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [etape, premier, dernier, onAller, onFermer]);

  // Position de la bulle : sous la zone s'il y a la place, sinon au-dessus, sinon au centre.
  const style: React.CSSProperties = {};
  if (rect) {
    const largeur = Math.min(380, window.innerWidth - 32);
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - largeur - 16));
    const dessous = window.innerHeight - (rect.top + rect.height);
    if (dessous > 230) Object.assign(style, { top: rect.top + rect.height + 12, left, width: largeur });
    else if (rect.top > 230) Object.assign(style, { bottom: window.innerHeight - rect.top + 12, left, width: largeur });
    else Object.assign(style, { bottom: 16, left, width: largeur });
  }

  return (
    <div className="visite" role="presentation">
      {rect ? (
        <div className="visite-trou" style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }} />
      ) : (
        <div className="visite-voile" />
      )}
      <div
        ref={bulleRef}
        className={`visite-bulle${rect ? "" : " visite-bulle--centre"}`}
        style={style}
        role="dialog"
        aria-modal="true"
        aria-labelledby="visite-titre"
        aria-describedby="visite-texte"
        tabIndex={-1}
      >
        <button type="button" className="visite-fermer" aria-label={t.fermer} onClick={onFermer}>×</button>
        {!premier && <span className="visite-compteur">{t.compteur(etape, total - 1)}</span>}
        <h2 id="visite-titre">{e.titre}</h2>
        <p id="visite-texte">{e.texte}</p>
        <div className="visite-boutons">
          {premier ? (
            <>
              <button type="button" className="visite-secondaire" onClick={onFermer}>{t.nonMerci}</button>
              <button type="button" className="visite-principal" onClick={() => onAller(1)}>{t.commencer}</button>
            </>
          ) : (
            <>
              <button type="button" className="visite-secondaire" onClick={() => onAller(etape - 1)}>{t.precedent}</button>
              {dernier ? (
                <button type="button" className="visite-principal" onClick={onFermer}>{t.terminer}</button>
              ) : (
                <button type="button" className="visite-principal" onClick={() => onAller(etape + 1)}>{t.suivant}</button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
