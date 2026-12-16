"use client";
// Zone de texte avec mise en forme (16/12/2026), sans bibliothèque extérieure : le navigateur gère la frappe,
// et tout ce qui sort de la zone repasse par le filtre de lib/texte-riche.ts (seule la mise en forme autorisée est gardée).
// Coller un texte venu d'ailleurs (Word, site web…) n'importe que le texte, sans sa mise en forme.
import { useCallback, useEffect, useRef, useState } from "react";
import { TEXTE_BLOC_MAX } from "@/lib/newsletter";
import { COULEURS, depuisHtml, ENCRE, TAILLES, versHtmlEditeur, type Couleur, type Taille } from "@/lib/texte-riche";

type Etat = { gras: boolean; italique: boolean; souligne: boolean; puces: boolean; numeros: boolean };
const ETAT_VIDE: Etat = { gras: false, italique: false, souligne: false, puces: false, numeros: false };

/* execCommand est ancien mais reste reconnu par tous les navigateurs pour ces commandes simples. */
const commande = (nom: string, valeur?: string) => document.execCommand(nom, false, valeur);

// onMouseDown + preventDefault : cliquer un bouton ne fait pas perdre la sélection du texte.
function Bouton({ titre, actif = false, desactive, onAction, children }: {
  titre: string; actif?: boolean; desactive: boolean; onAction: () => void; children: React.ReactNode;
}) {
  return (
    <button type="button" title={titre} aria-label={titre} aria-pressed={actif} disabled={desactive} className="ed-bouton"
      style={actif ? { background: "var(--bordeaux)", color: "var(--blanc)", borderColor: "var(--bordeaux)" } : undefined}
      onMouseDown={(e) => { e.preventDefault(); onAction(); }}>{children}</button>
  );
}

export default function EditeurTexteRiche({ valeur, onChange, desactive, sansCouleur, lignes, libelle }: {
  valeur: string; onChange: (v: string) => void; desactive: boolean; sansCouleur?: boolean; lignes: number; libelle: string;
}) {
  const zone = useRef<HTMLDivElement>(null);
  const dernier = useRef<string | null>(null);
  const [etat, setEtat] = useState<Etat>(ETAT_VIDE);
  const [palette, setPalette] = useState(false);
  const [tropLong, setTropLong] = useState(false);

  // Contenu affiché : on ne le remplace que s'il change de l'extérieur (changement de langue, traduction DeepL),
  // jamais pendant la frappe (sinon le curseur sauterait).
  useEffect(() => {
    if (!zone.current || valeur === dernier.current) return;
    zone.current.innerHTML = versHtmlEditeur(valeur);
    dernier.current = valeur;
  }, [valeur]);

  const signaler = () => {
    if (!zone.current) return;
    const v = depuisHtml(zone.current.innerHTML);
    if (v === dernier.current) return;
    dernier.current = v;
    setTropLong(v.length > TEXTE_BLOC_MAX);
    onChange(v);
  };
  const lireEtat = useCallback(() => {
    if (!zone.current || !zone.current.contains(document.getSelection()?.anchorNode ?? null)) return;
    setEtat({
      gras: document.queryCommandState("bold"), italique: document.queryCommandState("italic"), souligne: document.queryCommandState("underline"),
      puces: document.queryCommandState("insertUnorderedList"), numeros: document.queryCommandState("insertOrderedList"),
    });
  }, []);
  useEffect(() => {
    document.addEventListener("selectionchange", lireEtat);
    return () => document.removeEventListener("selectionchange", lireEtat);
  }, [lireEtat]);

  const agir = (nom: string, val?: string) => {
    if (desactive) return;
    zone.current?.focus();
    commande("styleWithCSS", "false");
    commande(nom, val);
    signaler(); lireEtat();
  };
  const couleur = (c: Couleur | null) => { agir("foreColor", c ? COULEURS[c].hex : ENCRE); setPalette(false); };
  const taille = (t: Taille | null) => agir("fontSize", t ? TAILLES[t].commande : "3");
  return (
    <div className="ed-riche">
      <div className="ed-barre" role="toolbar" aria-label="Mise en forme du texte">
        <Bouton titre="Gras (Ctrl+B)" actif={etat.gras} desactive={desactive} onAction={() => agir("bold")}><b>G</b></Bouton>
        <Bouton titre="Italique (Ctrl+I)" actif={etat.italique} desactive={desactive} onAction={() => agir("italic")}><i>I</i></Bouton>
        <Bouton titre="Souligné (Ctrl+U) — à éviter : sur le web, un texte souligné ressemble à un lien" actif={etat.souligne} desactive={desactive} onAction={() => agir("underline")}><u>S</u></Bouton>
        <span className="ed-sep" aria-hidden="true" />
        <Bouton titre="Liste à puces" actif={etat.puces} desactive={desactive} onAction={() => agir("insertUnorderedList")}>• Liste</Bouton>
        <Bouton titre="Liste numérotée" actif={etat.numeros} desactive={desactive} onAction={() => agir("insertOrderedList")}>1. Liste</Bouton>
        <span className="ed-sep" aria-hidden="true" />
        <Bouton titre="Petit texte" desactive={desactive} onAction={() => taille("petit")}><span style={{ fontSize: 12 }}>A</span></Bouton>
        <Bouton titre="Taille normale" desactive={desactive} onAction={() => taille(null)}><span style={{ fontSize: 15 }}>A</span></Bouton>
        <Bouton titre="Grand texte" desactive={desactive} onAction={() => taille("grand")}><span style={{ fontSize: 19 }}>A</span></Bouton>
        <Bouton titre="Très grand texte" desactive={desactive} onAction={() => taille("tres-grand")}><span style={{ fontSize: 23, lineHeight: 1 }}>A</span></Bouton>
        {!sansCouleur && (
          <>
            <span className="ed-sep" aria-hidden="true" />
            <span style={{ position: "relative" }}>
              <Bouton titre="Couleur du texte" actif={palette} desactive={desactive} onAction={() => setPalette((p) => !p)}><span>Couleur <span aria-hidden="true">▾</span></span></Bouton>
              {palette && (
                <div className="ed-palette" role="group" aria-label="Choisir une couleur">
                  {(Object.keys(COULEURS) as Couleur[]).map((c) => (
                    <button key={c} type="button" title={COULEURS[c].libelle} aria-label={COULEURS[c].libelle} className="ed-pastille"
                      style={{ background: COULEURS[c].hex }} onMouseDown={(e) => { e.preventDefault(); couleur(c); }} />
                  ))}
                  <button type="button" className="ed-bouton" style={{ gridColumn: "1 / -1" }}
                    onMouseDown={(e) => { e.preventDefault(); couleur(null); }}>Couleur normale</button>
                </div>
              )}
            </span>
          </>
        )}
        <span className="ed-sep" aria-hidden="true" />
        <Bouton titre="Retirer la mise en forme du texte sélectionné" desactive={desactive} onAction={() => agir("removeFormat")}>Effacer</Bouton>
      </div>
      <div ref={zone} className="ed-zone" contentEditable={!desactive} suppressContentEditableWarning role="textbox" aria-multiline="true"
        aria-label={libelle} style={{ minHeight: `${Math.max(lignes, 2) * 1.6 + 1}em` }}
        onFocus={() => commande("defaultParagraphSeparator", "p")}
        onInput={signaler} onBlur={signaler} onKeyUp={lireEtat} onMouseUp={lireEtat}
        onPaste={(e) => { e.preventDefault(); commande("insertText", e.clipboardData.getData("text/plain")); signaler(); }}
        onDrop={(e) => e.preventDefault()} />
      {tropLong && <p className="admin-erreur" style={{ margin: 0 }}>Ce texte est trop long pour un seul bloc : la fin sera coupée. Répartissez-le sur deux blocs.</p>}
    </div>
  );
}
