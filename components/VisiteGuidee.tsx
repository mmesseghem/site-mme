"use client";
// Visite guidée du site, de page en page. Deux versions : la COURTE pour les patients (content/visite-courte.ts),
// lancée par défaut, et la COMPLÈTE pour l'équipe (content/visite.ts), avec « &complete » dans l'adresse.
// L'étape en cours est dans l'adresse : « ?visite=12 ». Sans « ?visite », rien ne s'affiche.
// Lancement : lien « Visite guidée du site » en bas de chaque page, ou une adresse avec « ?visite » (réunion, bandeau…).
// Chaque étape met une zone en évidence (assombrit le reste) avec une bulle d'explication. Si la zone n'existe pas
// (ex. aucune activité « temps fort » ce mois-ci), la bulle s'affiche au centre : la visite s'adapte au contenu.
// L'inscription en ligne se montre sur une VRAIE activité avec inscriptions ouvertes (/api/visite/activite), sinon sur
// l'activité de démonstration (hors base, rien n'est enregistré).
// Rien n'est enregistré chez le visiteur. Clavier : Échap ferme, flèches gauche/droite pour naviguer.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Confettis from "@/components/Confettis";
import { boutonsVisite, chapitresVisite, etapesVisite, PAGE_ACTIVITE, PAGE_DEMONSTRATION, type EtapeVisite } from "@/content/visite";
import { etapesVisiteCourte } from "@/content/visite-courte";
import type { Locale } from "@/lib/i18n";

type Rect = { top: number; left: number; width: number; height: number };
const MARGE = 8;
/** Choisit où poser la bulle autour de la zone (coordonnées de l'écran). */
function placerBulle(r: Rect, h: number): React.CSSProperties {
  const vw = window.innerWidth, vh = window.innerHeight, marge = 16, ecart = 14;
  const w = Math.min(380, vw - 2 * marge);
  // Partie visible de la zone
  const z = { top: Math.max(0, r.top), left: Math.max(0, r.left), bas: Math.min(vh, r.top + r.height), droite: Math.min(vw, r.left + r.width) };
  const vertical = (t: number) => Math.max(marge, Math.min(t, vh - h - marge));
  const horizontal = (l: number) => Math.max(marge, Math.min(l, vw - w - marge));
  const candidats: { top: number; left: number }[] = [];
  if (vw >= 700) {
    if (vw - z.droite >= w + ecart + marge) candidats.push({ left: z.droite + ecart, top: vertical(z.top) });
    if (z.left >= w + ecart + marge) candidats.push({ left: z.left - ecart - w, top: vertical(z.top) });
  }
  if (vh - z.bas >= h + ecart + marge) candidats.push({ top: z.bas + ecart, left: horizontal(z.left) });
  if (z.top >= h + ecart + marge) candidats.push({ top: z.top - ecart - h, left: horizontal(z.left) });
  if (candidats.length) return { ...candidats[0], width: w };
  // Rien ne tient : le coin qui recouvre le moins la zone.
  const coins = [
    { top: vh - h - marge, left: vw - w - marge }, { top: marge, left: vw - w - marge },
    { top: vh - h - marge, left: marge }, { top: marge, left: marge },
  ];
  const recouvre = (c: { top: number; left: number }) =>
    Math.max(0, Math.min(c.left + w, z.droite) - Math.max(c.left, z.left)) * Math.max(0, Math.min(c.top + h, z.bas) - Math.max(c.top, z.top));
  coins.sort((a, b) => recouvre(a) - recouvre(b));
  return { ...coins[0], width: w };
}

/** Largeur d'écran à partir de laquelle la visite de l'administration range la bulle à droite (voir admin.css). */
const LARGEUR_COLONNE_DROITE = 1100;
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

/** La touche vient-elle d'un champ où l'on écrit ou choisit (formulaire mis en évidence) ? */
function dansUnChamp(cible: EventTarget | null): boolean {
  const el = cible as HTMLElement | null;
  return Boolean(el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)));
}

export default function VisiteGuidee({ lang }: { lang: Locale }) {
  const params = useSearchParams();
  const router = useRouter();
  const chemin = usePathname();
  const brut = params.get("visite");
  // « &complete » : la visite complète (équipe) ; sinon la visite courte (patients).
  const complete = params.has("complete");
  const etapes = complete ? etapesVisite : etapesVisiteCourte;
  const suffixe = complete ? "&complete" : "";
  const total = etapes.length;
  const etape = brut === null ? -1 : Math.max(0, Math.min(total - 1, Number.parseInt(brut, 10) || 0));
  const brute: EtapeVisite | undefined = etapes[etape];

  // Vraie activité à montrer pour l'inscription en ligne : undefined = pas encore demandée, null = aucune (démonstration).
  const [activite, setActivite] = useState<string | null | undefined>(undefined);
  // Seule la visite complète montre une vraie activité.
  const enVisite = brut !== null && complete;
  useEffect(() => {
    if (!enVisite || activite !== undefined) return;
    let annule = false;
    fetch("/api/visite/activite", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { id: null }))
      .then((j: { id?: string | null }) => { if (!annule) setActivite(typeof j.id === "string" ? j.id : null); })
      .catch(() => { if (!annule) setActivite(null); });
    return () => { annule = true; };
  }, [enVisite, activite]);

  /** Adresse (sans la langue) d'une étape ; null tant que la vraie activité n'est pas connue. */
  const pageDe = useCallback(
    (x: EtapeVisite): string | null =>
      x.page !== PAGE_ACTIVITE ? x.page : activite === undefined ? null : activite ? `/actions/planning/${activite}` : PAGE_DEMONSTRATION,
    [activite],
  );
  // Sur la démonstration, les étapes de l'activité prennent leurs textes « démonstration ».
  const e: EtapeVisite | undefined =
    brute && brute.page === PAGE_ACTIVITE && activite === null && brute.textesDemo ? { ...brute, textes: brute.textesDemo } : brute;

  const fermer = useCallback(() => router.replace(chemin, { scroll: false }), [router, chemin]);

  // Aller à une étape : même page → on change seulement le numéro ; autre page → on y va.
  const aller = useCallback(
    (n: number) => {
      const cible = etapes[n];
      if (!cible) return fermer();
      const adresse = `/${lang}${pageDe(cible) ?? PAGE_DEMONSTRATION}`;
      if (adresse === chemin) router.replace(`${chemin}?visite=${n}${suffixe}`, { scroll: false });
      else router.push(`${adresse}?visite=${n}${suffixe}`);
    },
    [chemin, lang, router, fermer, pageDe, etapes, suffixe],
  );

  // Bonne page ? Sinon (lien partagé, page changée à la main), on s'y rend.
  const page = e ? pageDe(e) : null;
  const attendue = page !== null ? `/${lang}${page}` : null;
  const surLaBonnePage = attendue === chemin;
  useEffect(() => {
    if (attendue && !surLaBonnePage) router.replace(`${attendue}?visite=${etape}${suffixe}`);
  }, [attendue, surLaBonnePage, etape, router, suffixe]);

  if (!e) return null;
  if (!surLaBonnePage) return <div className="visite"><div className="visite-voile" /></div>;
  return (
    <Bulle key={`${etape}-${chemin}`} etape={etape} total={total} e={e} textes={e.textes[lang]} chapitre={chapitresVisite[e.chapitre][lang]}
      boutons={boutonsVisite[lang]} onAller={aller} onFermer={fermer} />
  );
}

/** Bulle et mise en évidence d'une étape ; partagée avec la visite de l'espace d'administration (components/admin/VisiteAdmin.tsx). */
export function Bulle({ etape, total, e, textes, chapitre, boutons, onAller, onFermer, aDroite }: {
  etape: number; total: number; e: Pick<EtapeVisite, "cibles" | "fete">; textes: [string, string]; chapitre: string;
  boutons: (typeof boutonsVisite)[Locale]; onAller: (n: number) => void; onFermer: () => void;
  /** Visite de l'administration : sur grand écran, bulle dans la colonne de droite (jamais devant le texte). */
  aDroite?: boolean;
}) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [pret, setPret] = useState(e.cibles.length === 0);
  const bulleRef = useRef<HTMLDivElement>(null);
  const aUneZone = useRef(false); // une zone est mise en évidence : on peut s'en servir, la bulle ne retient plus le focus
  const b = boutons;
  const [titre, texte] = textes;
  const premier = etape === 0;
  const dernier = etape === total - 1;

  // Trouver la zone (en patientant un peu si elle s'affiche après la page), la faire défiler, puis suivre sa position.
  useLayoutEffect(() => {
    if (!e.cibles.length) return;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let el: HTMLElement | null = null;
    const minuteurs: number[] = [];
    const intervalles: number[] = [];
    let observateur: ResizeObserver | null = null;
    const mesurer = () => {
      // La page peut avoir redessiné la zone (planning calculé dans le navigateur) : on la retrouve.
      if (el && !el.isConnected) el = cibleVisible(e.cibles);
      if (!el) return;
      const r = el.getBoundingClientRect();
      aUneZone.current = true;
      // Zone plus grande que l'écran (une page entière) : on encadre seulement la partie visible.
      const haut = Math.max(r.top - MARGE, 4);
      const bas = Math.min(r.bottom + MARGE, window.innerHeight - 4);
      setRect({ top: haut, left: r.left - MARGE, width: r.width + 2 * MARGE, height: Math.max(0, bas - haut) });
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
        // La page peut encore bouger pendant quelques secondes (planning qui se construit, photos qui arrivent,
        // bandeau qui glisse) : on suit la zone en continu, et on la recentre une fois si elle est sortie de l'écran.
        const suivi = window.setInterval(mesurer, 200);
        minuteurs.push(window.setTimeout(() => window.clearInterval(suivi), 4000));
        minuteurs.push(window.setTimeout(() => {
          if (el && !el.isConnected) el = cibleVisible(e.cibles);
          if (!el) return;
          const z = el.getBoundingClientRect();
          if (z.top < 0 || z.top > window.innerHeight * 0.7) el.scrollIntoView({ block: z.height > window.innerHeight * 0.6 ? "start" : "center", behavior: comportement });
        }, 900));
        intervalles.push(suivi);
        if (typeof ResizeObserver !== "undefined") {
          observateur = new ResizeObserver(mesurer);
          observateur.observe(document.body);
          observateur.observe(el);
        }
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
      minuteurs.forEach((m) => window.clearTimeout(m));
      intervalles.forEach((m) => window.clearInterval(m));
      observateur?.disconnect();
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
      else if (dansUnChamp(ev.target)) return; // on écrit dans le formulaire mis en évidence : les flèches restent au champ
      else if (ev.key === "ArrowRight" && !dernier) onAller(etape + 1);
      else if (ev.key === "ArrowLeft" && !premier) onAller(etape - 1);
      else if (ev.key === "Tab" && bulleRef.current && !aUneZone.current) {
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

  // Hauteur réelle de la bulle (pour la placer sans déborder).
  const [hauteurBulle, setHauteurBulle] = useState(260);
  useLayoutEffect(() => {
    const h = bulleRef.current?.offsetHeight;
    if (h && Math.abs(h - hauteurBulle) > 4) setHauteurBulle(h);
  }, [pret, textes, rect, hauteurBulle]);

  // Position de la bulle (14/12/2026) : jamais devant la zone mise en évidence si on peut l'éviter.
  // On essaie, dans l'ordre : à droite de la zone, à gauche, dessous, dessus ; si rien ne tient (zone très grande),
  // le coin de l'écran qui la recouvre le moins.
  const style: React.CSSProperties = {};
  const colonneDroite = aDroite && typeof window !== "undefined" && window.innerWidth >= LARGEUR_COLONNE_DROITE;
  if (rect && colonneDroite) {
    Object.assign(style, { top: Math.max(88, Math.min(rect.top, window.innerHeight - 340)), right: 24, width: 400 });
  } else if (rect) {
    Object.assign(style, placerBulle(rect, hauteurBulle));
  }

  // La zone entourée reste utilisable (dérouler une question, ouvrir une liste…) : seul le reste de la page est bloqué,
  // par quatre panneaux transparents autour d'elle. Sans zone : un voile sur toute la page.
  const blocs = rect
    ? [
        { top: 0, left: 0, width: "100vw", height: Math.max(0, rect.top) },
        { top: rect.top + rect.height, left: 0, width: "100vw", height: `calc(100vh - ${rect.top + rect.height}px)` },
        { top: rect.top, left: 0, width: Math.max(0, rect.left), height: rect.height },
        { top: rect.top, left: rect.left + rect.width, width: `calc(100vw - ${rect.left + rect.width}px)`, height: rect.height },
      ]
    : [];
  return (
    <div className="visite" role="presentation">
      {e.fete && <Confettis />}
      {rect ? (
        <>
          <div className="visite-trou" style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }} />
          {blocs.map((x, i) => <div key={i} className="visite-bloc" style={x} />)}
        </>
      ) : <div className="visite-voile" />}
      {pret && (
        <div
          ref={bulleRef}
          className={`visite-bulle${rect ? "" : " visite-bulle--centre"}${e.fete ? " visite-bulle--fete" : ""}`}
          style={style}
          role="dialog"
          aria-modal={rect ? undefined : true}
          aria-labelledby="visite-titre"
          aria-describedby="visite-texte"
          tabIndex={-1}
        >
          <button type="button" className="visite-fermer" aria-label={b.fermer} onClick={onFermer}>×</button>
          {!premier && (
            <span className="visite-compteur">
              {chapitre} · {etape} / {total - 1}
            </span>
          )}
          {e.fete && <Image className="visite-logo" src="/images/logo-mme-symbole.png" alt="" width={570} height={350} sizes="96px" />}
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
