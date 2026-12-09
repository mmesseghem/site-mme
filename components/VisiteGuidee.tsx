"use client";
// Visite guidée complète du site, de page en page (étapes dans content/visite.ts).
// L'étape en cours est dans l'adresse : « ?visite=12 ». Sans « ?visite », rien ne s'affiche.
// Lancement : lien « Visite guidée du site » en bas de chaque page, ou une adresse avec « ?visite » (réunion, bandeau…).
// Chaque étape met une zone en évidence (assombrit le reste) avec une bulle d'explication. Si la zone n'existe pas
// (ex. aucune activité « temps fort » ce mois-ci), la bulle s'affiche au centre : la visite s'adapte au contenu.
// Rien n'est enregistré chez le visiteur. Clavier : Échap ferme, flèches gauche/droite pour naviguer.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { boutonsVisite, chapitresVisite, etapesVisite, type EtapeVisite } from "@/content/visite";
import type { Locale } from "@/lib/i18n";

type Rect = { top: number; left: number; width: number; height: number };
const MARGE = 8;
const ATTENTE_MAX = 2500; // ms : le planning se calcule dans le navigateur, ses zones arrivent un peu après la page

function cibleVisible(selecteurs: string[]): HTMLElement | null {
  for (const s of selecteurs) {
    let liste: NodeListOf<HTMLElement>;
    try {
      liste = document.querySelectorAll<HTMLElement>(s);
    } catch {
      continue; // sélecteur non compris par un vieux navigateur
    }
    for (const el of liste) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden") return el;
    }
  }
  return null;
}

const estFicheActivite = (chemin: string, lang: Locale) => new RegExp(`^/${lang}/actions/planning/[^/]+$`).test(chemin);

/** Lien vers une activité, pris sur la page du planning : de préférence une activité avec inscription en ligne. */
function lienActivite(): string | null {
  const a =
    document.querySelector<HTMLAnchorElement>('[data-visite="en-ligne"] a.pl-ligne-titre') ??
    document.querySelector<HTMLAnchorElement>("a.pl-ligne-titre");
  return a ? a.getAttribute("href") : null;
}

export default function VisiteGuidee({ lang }: { lang: Locale }) {
  const params = useSearchParams();
  const router = useRouter();
  const chemin = usePathname();
  const brut = params.get("visite");
  const total = etapesVisite.length;
  const etape = brut === null ? -1 : Math.max(0, Math.min(total - 1, Number.parseInt(brut, 10) || 0));
  const e: EtapeVisite | undefined = etapesVisite[etape];

  const fermer = useCallback(() => router.replace(chemin, { scroll: false }), [router, chemin]);

  // Aller à une étape : même page → on change seulement le numéro ; autre page → on y va.
  const aller = useCallback(
    (n: number) => {
      const cible = etapesVisite[n];
      if (!cible) return fermer();
      if (cible.page === "@activite") {
        if (estFicheActivite(chemin, lang)) return router.replace(`${chemin}?visite=${n}`, { scroll: false });
        return router.push(`/${lang}/actions/planning?visite=${n}`); // le lien de l'activité sera trouvé sur le planning
      }
      const adresse = `/${lang}${cible.page}`;
      if (adresse === chemin) router.replace(`${chemin}?visite=${n}`, { scroll: false });
      else router.push(`${adresse}?visite=${n}`);
    },
    [chemin, lang, router, fermer],
  );

  // Bonne page ? Sinon, on s'y rend (lien partagé, page changée à la main, étape « fiche d'activité »).
  const attendue = !e || e.page === "@activite" ? null : `/${lang}${e.page}`;
  const surLaBonnePage = !e ? false : e.page === "@activite" ? estFicheActivite(chemin, lang) : attendue === chemin;

  useEffect(() => {
    if (!e || surLaBonnePage) return;
    if (attendue) {
      router.replace(`${attendue}?visite=${etape}`);
      return;
    }
    if (chemin !== `/${lang}/actions/planning`) {
      router.replace(`/${lang}/actions/planning?visite=${etape}`);
      return;
    }
    // Sur le planning : attendre que la liste soit affichée, puis ouvrir une activité ; s'il n'y en a aucune, sauter ces étapes.
    const debut = Date.now();
    const id = window.setInterval(() => {
      const lien = lienActivite();
      if (lien || Date.now() - debut > ATTENTE_MAX) {
        window.clearInterval(id);
        if (lien) router.push(`${lien}?visite=${etape}`);
        else {
          const suite = etapesVisite.findIndex((x, i) => i > etape && x.page !== "@activite");
          aller(suite === -1 ? total - 1 : suite);
        }
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [e, surLaBonnePage, attendue, etape, chemin, lang, router, total, aller]);

  if (!e) return null;
  if (!surLaBonnePage) return <div className="visite"><div className="visite-voile" /></div>;
  return <Bulle key={`${etape}-${chemin}`} etape={etape} total={total} e={e} lang={lang} onAller={aller} onFermer={fermer} />;
}

function Bulle({ etape, total, e, lang, onAller, onFermer }: {
  etape: number; total: number; e: EtapeVisite; lang: Locale; onAller: (n: number) => void; onFermer: () => void;
}) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [pret, setPret] = useState(e.cibles.length === 0);
  const bulleRef = useRef<HTMLDivElement>(null);
  const b = boutonsVisite[lang];
  const [titre, texte] = e.textes[lang];
  const premier = etape === 0;
  const dernier = etape === total - 1;

  // Trouver la zone (en patientant un peu si elle s'affiche après la page), la faire défiler, puis suivre sa position.
  useLayoutEffect(() => {
    if (!e.cibles.length) return;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let el: HTMLElement | null = null;
    const mesurer = () => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      setRect({ top: r.top - MARGE, left: r.left - MARGE, width: r.width + 2 * MARGE, height: r.height + 2 * MARGE });
    };
    const montrer = () => {
      if (el) {
        const r = el.getBoundingClientRect();
        const comportement: ScrollBehavior = reduit ? "auto" : "smooth";
        if (window.innerWidth < 700) {
          // Téléphone : la zone en haut de l'écran, la bulle en dessous (ou en bas de l'écran).
          window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 24), behavior: comportement });
        } else {
          el.scrollIntoView({ block: r.height > window.innerHeight * 0.6 ? "start" : "center", behavior: comportement });
        }
        mesurer();
      }
      setPret(true);
    };
    const debut = Date.now();
    const id = window.setInterval(() => {
      el = cibleVisible(e.cibles);
      if (el || Date.now() - debut > ATTENTE_MAX) {
        window.clearInterval(id);
        montrer();
      }
    }, 100);
    window.addEventListener("scroll", mesurer, { passive: true });
    window.addEventListener("resize", mesurer);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("scroll", mesurer);
      window.removeEventListener("resize", mesurer);
    };
  }, [e]);

  // Clavier et focus : la bulle reçoit le focus à chaque étape (lecteurs d'écran), et le garde.
  useEffect(() => {
    if (!pret) return;
    bulleRef.current?.focus({ preventScroll: true });
    const touche = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onFermer();
      else if (ev.key === "ArrowRight" && !dernier) onAller(etape + 1);
      else if (ev.key === "ArrowLeft" && !premier) onAller(etape - 1);
      else if (ev.key === "Tab" && bulleRef.current) {
        const f = bulleRef.current.querySelectorAll<HTMLElement>("button");
        if (!f.length) return;
        const a = document.activeElement;
        if (ev.shiftKey && (a === f[0] || a === bulleRef.current)) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && a === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [pret, etape, premier, dernier, onAller, onFermer]);

  // Position de la bulle : sous la zone s'il y a la place, sinon au-dessus, sinon en bas de l'écran.
  const style: React.CSSProperties = {};
  if (rect) {
    const largeur = Math.min(400, window.innerWidth - 32);
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - largeur - 16));
    const dessous = window.innerHeight - (rect.top + rect.height);
    if (dessous > 250) Object.assign(style, { top: rect.top + rect.height + 12, left, width: largeur });
    else if (rect.top > 250) Object.assign(style, { bottom: window.innerHeight - rect.top + 12, left, width: largeur });
    else Object.assign(style, { bottom: 16, left, width: largeur });
  }

  return (
    <div className="visite" role="presentation">
      {rect ? <div className="visite-trou" style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }} /> : <div className="visite-voile" />}
      {pret && (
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
          <button type="button" className="visite-fermer" aria-label={b.fermer} onClick={onFermer}>×</button>
          {!premier && (
            <span className="visite-compteur">
              {chapitresVisite[e.chapitre][lang]} · {etape} / {total - 1}
            </span>
          )}
          <h2 id="visite-titre">{titre}</h2>
          <p id="visite-texte">{texte}</p>
          <div className="visite-progression" aria-hidden="true">
            <span style={{ width: `${(etape / (total - 1)) * 100}%` }} />
          </div>
          <div className="visite-boutons">
            {premier ? (
              <>
                <button type="button" className="visite-secondaire" onClick={onFermer}>{b.nonMerci}</button>
                <button type="button" className="visite-principal" onClick={() => onAller(1)}>{b.commencer}</button>
              </>
            ) : (
              <>
                <button type="button" className="visite-secondaire" onClick={() => onAller(etape - 1)}>{b.precedent}</button>
                {dernier ? (
                  <button type="button" className="visite-principal" onClick={onFermer}>{b.terminer}</button>
                ) : (
                  <button type="button" className="visite-principal" onClick={() => onAller(etape + 1)}>{b.suivant}</button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
