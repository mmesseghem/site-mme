"use client";
// Annonce (fenêtre « pop-up ») : un petit article qui s'ouvre au-dessus du site. Géré dans /admin/popup.
// - S'affiche pendant sa période, sur les pages choisies, une seule fois par visiteur : le navigateur retient
//   « déjà vu » (une simple préférence, aucune donnée personnelle ; voir la politique de confidentialité).
//   Après une modification importante, l'équipe peut la « remontrer à tout le monde » (nouvelle version).
// - Jamais pendant la visite guidée (ni après, si elle propose la visite), jamais sur le formulaire de médicaments, une seule annonce à la fois.
// - Option « festif » : confettis et serpentins. Bouton principal : visite guidée, activité, lien, ou aucun.
// - Se ferme avec la croix, « Fermer », la touche Échap ou un clic à côté.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import BlocsContenu from "@/components/BlocsContenu";
import Confettis from "@/components/Confettis";
import { boutonsVisite } from "@/content/visite";
import type { Locale } from "@/lib/i18n";
import { pageConcernee, type PopupPublic } from "@/lib/popup";

const cleVu = (p: Pick<PopupPublic, "id" | "version">) => `mme-popup-vu-${p.id}-v${p.version}`;
function dejaVu(p: PopupPublic): boolean {
  try {
    return window.localStorage.getItem(cleVu(p)) === "1";
  } catch {
    return true; // stockage indisponible : on ne risque pas de l'afficher à chaque page
  }
}
function noterVu(p: PopupPublic) {
  try {
    window.localStorage.setItem(cleVu(p), "1");
  } catch {
    /* rien à faire */
  }
}

const abonner = () => () => {};
const DELAI = 900; // ms : laisser la page apparaître avant la fenêtre

export type TextesAnnonce = { fermer: string; fermerCroix: string };

export default function PopupAnnonce({ popups, lang, t }: { popups: PopupPublic[]; lang: Locale; t: TextesAnnonce }) {
  const navigateur = useSyncExternalStore(abonner, () => true, () => false);
  const chemin = usePathname();
  const enVisite = useSearchParams().has("visite");
  // Pendant la visite guidée, les annonces qui la proposent sont notées « déjà vues » : elles ne s'ouvrent pas
  // à la fin de la visite (la personne vient de la faire).
  useEffect(() => {
    if (enVisite) popups.filter((p) => p.bouton === "visite").forEach(noterVu);
  }, [enVisite, popups]);
  if (!navigateur || enVisite || !popups.length) return null;
  return <Choix key={chemin} popups={popups} lang={lang} t={t} chemin={chemin} />;
}

/** Choisit, une fois par page, l'annonce à montrer : en cours, prévue pour cette page, pas encore vue. */
function Choix({ popups, lang, t, chemin }: { popups: PopupPublic[]; lang: Locale; t: TextesAnnonce; chemin: string }) {
  const [choisie] = useState(() => {
    const maintenant = Date.now();
    return popups.find((p) =>
      Date.parse(p.debut) <= maintenant && Date.parse(p.fin) > maintenant && pageConcernee(p.pages, chemin, lang) && !dejaVu(p),
    ) ?? null;
  });
  const [ferme, setFerme] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!choisie) return;
    const id = window.setTimeout(() => {
      noterVu(choisie); // vue une fois affichée, même si la personne quitte la page sans fermer
      setVisible(true);
    }, DELAI);
    return () => window.clearTimeout(id);
  }, [choisie]);
  if (!choisie || ferme || !visible) return null;
  return <FenetreAnnonce p={choisie} lang={lang} t={t} onFermer={() => setFerme(true)} />;
}

/** La fenêtre elle-même (aussi utilisée pour l'aperçu dans l'espace d'administration). */
export function FenetreAnnonce({ p, lang, t, onFermer, apercu = false }: {
  p: PopupPublic; lang: Locale; t: TextesAnnonce; onFermer: () => void; apercu?: boolean;
}) {
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (apercu) return;
    const avant = document.activeElement as HTMLElement | null;
    boite.current?.focus();
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFermer();
      else if (e.key === "Tab" && boite.current) {
        const f = boite.current.querySelectorAll<HTMLElement>("a, button");
        if (!f.length) return;
        const a = document.activeElement;
        if (e.shiftKey && (a === f[0] || a === boite.current)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    window.addEventListener("keydown", touche);
    // Empêche la page de défiler derrière la fenêtre.
    const ancien = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", touche);
      document.body.style.overflow = ancien;
      avant?.focus?.();
    };
  }, [onFermer, apercu]);

  const adresse = p.bouton !== "aucun" ? p.adresse : null;
  const externe = Boolean(adresse && (adresse.startsWith("https://") || adresse.startsWith("mailto:")));
  const secondaire = p.bouton === "visite" ? boutonsVisite[lang].nonMerci : t.fermer;
  return (
    <div className={`annonce${apercu ? " annonce--apercu" : ""}`} role="presentation" onClick={(e) => e.target === e.currentTarget && onFermer()}>
      {p.festif && !apercu && <Confettis />}
      <div ref={boite} className={`annonce-boite${p.festif ? " annonce-boite--fete" : ""}`} role={apercu ? undefined : "dialog"}
        aria-modal={apercu ? undefined : true} aria-labelledby={`annonce-titre-${p.id}`} tabIndex={-1} lang={lang}>
        <button type="button" className="visite-fermer" aria-label={t.fermerCroix} onClick={onFermer}>×</button>
        {p.festif && <Image className="visite-logo" src="/images/logo-mme-symbole.png" alt="" width={570} height={350} sizes="96px" />}
        <h2 id={`annonce-titre-${p.id}`}>{p.titre || "…"}</h2>
        {p.blocs.length > 0 && (
          <div className="annonce-contenu">
            <BlocsContenu blocs={p.blocs} lang={lang} />
          </div>
        )}
        <div className="visite-boutons annonce-boutons">
          <button type="button" className="visite-secondaire" onClick={onFermer}>{secondaire}</button>
          {adresse && (
            externe
              ? <a className="visite-principal annonce-lien" href={adresse} {...(adresse.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})} onClick={onFermer}>{p.boutonTexte}</a>
              : <Link className="visite-principal annonce-lien" href={adresse} onClick={onFermer}>{p.boutonTexte}</Link>
          )}
        </div>
      </div>
    </div>
  );
}
