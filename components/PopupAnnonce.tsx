"use client";
// Fenêtre d'annonce (« pop-up ») : lancement du site, campagne… Gérée dans l'espace d'administration (/admin/popup).
// - S'affiche pendant sa période, une seule fois par visiteur : le navigateur retient « déjà vu »
//   (une simple préférence, aucune donnée personnelle ; voir la politique de confidentialité).
// - Jamais pendant la visite guidée, jamais sur le formulaire de médicaments.
// - Option « festif » : confettis et serpentins. Bouton « visite » : enchaîne sur la visite guidée.
// - Se ferme avec la croix, « Fermer », la touche Échap ou un clic à côté.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Confettis from "@/components/Confettis";
import { boutonsVisite } from "@/content/visite";
import type { Locale } from "@/lib/i18n";
import type { PopupPublic } from "@/lib/popup";

const cleVu = (id: string) => `mme-popup-vu-${id}`;
function dejaVu(id: string): boolean {
  try {
    return window.localStorage.getItem(cleVu(id)) === "1";
  } catch {
    return true; // stockage indisponible : on ne risque pas de l'afficher à chaque page
  }
}
function noterVu(id: string) {
  try {
    window.localStorage.setItem(cleVu(id), "1");
  } catch {
    /* rien à faire */
  }
}

const abonner = () => () => {};
const DELAI = 900; // ms : laisser la page apparaître avant la fenêtre

type Textes = { fermer: string; fermerCroix: string };

export default function PopupAnnonce({ popups, lang, t }: { popups: PopupPublic[]; lang: Locale; t: Textes }) {
  const navigateur = useSyncExternalStore(abonner, () => true, () => false);
  const chemin = usePathname();
  const enVisite = useSearchParams().has("visite");
  if (!navigateur || enVisite || !popups.length) return null;
  if (chemin.includes("/pratique/demande-medicaments")) return null;
  return <Choix key={chemin} popups={popups} lang={lang} t={t} chemin={chemin} />;
}

/** Choisit, une fois par page, la fenêtre à montrer : en cours, adaptée à la page, pas encore vue. */
function Choix({ popups, lang, t, chemin }: { popups: PopupPublic[]; lang: Locale; t: Textes; chemin: string }) {
  const [choisie] = useState(() => {
    const maintenant = Date.now();
    return popups.find(
      (p) =>
        Date.parse(p.debut) <= maintenant && Date.parse(p.fin) > maintenant &&
        (p.pages === "toutes" || chemin === `/${lang}`) && !dejaVu(p.id),
    ) ?? null;
  });
  const [ferme, setFerme] = useState(false);
  if (!choisie || ferme) return null;
  return <Fenetre p={choisie} lang={lang} t={t} onFermer={() => setFerme(true)} />;
}

function Fenetre({ p, lang, t, onFermer }: { p: PopupPublic; lang: Locale; t: Textes; onFermer: () => void }) {
  const [visible, setVisible] = useState(false);
  const boite = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const id = window.setTimeout(() => {
      noterVu(p.id); // vue une fois affichée, même si la personne quitte la page sans fermer
      setVisible(true);
    }, DELAI);
    return () => window.clearTimeout(id);
  }, [p.id]);

  useEffect(() => {
    if (!visible) return;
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
    return () => {
      window.removeEventListener("keydown", touche);
      avant?.focus?.();
    };
  }, [visible, onFermer]);

  if (!visible) return null;
  const externe = p.lien?.startsWith("https://");
  return (
    <div className="annonce" role="presentation" onClick={(e) => e.target === e.currentTarget && onFermer()}>
      {p.festif && <Confettis />}
      <div ref={boite} className={`annonce-boite${p.festif ? " annonce-boite--fete" : ""}`} role="dialog" aria-modal="true"
        aria-labelledby="annonce-titre" aria-describedby="annonce-texte" tabIndex={-1}>
        <button type="button" className="visite-fermer" aria-label={t.fermerCroix} onClick={onFermer}>×</button>
        {p.festif && <Image className="visite-logo" src="/images/logo-mme-symbole.png" alt="" width={570} height={350} sizes="96px" />}
        <h2 id="annonce-titre">{p.titre}</h2>
        {p.texte && <p id="annonce-texte">{p.texte}</p>}
        <div className="visite-boutons">
          <button type="button" className="visite-secondaire" onClick={onFermer}>
            {p.bouton === "visite" ? boutonsVisite[lang].nonMerci : t.fermer}
          </button>
          {p.bouton === "visite" && (
            <button type="button" className="visite-principal" onClick={() => { onFermer(); router.push(`/${lang}?visite=1`); }}>
              {boutonsVisite[lang].commencer}
            </button>
          )}
          {p.bouton === "lien" && p.lien && (
            externe
              ? <a className="visite-principal annonce-lien" href={p.lien} rel="noopener noreferrer" onClick={onFermer}>{p.boutonTexte}</a>
              : <Link className="visite-principal annonce-lien" href={p.lien} onClick={onFermer}>{p.boutonTexte}</Link>
          )}
        </div>
      </div>
    </div>
  );
}
