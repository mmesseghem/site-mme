// Affichage d'un texte de bloc (newsletter, annonces, activités) : texte simple comme avant,
// ou texte mis en forme (gras, italique, souligné, listes, tailles, couleurs).
// Les éléments sont construits un par un à partir de `analyser` : aucun HTML n'est inséré tel quel.
import type { ReactNode } from "react";
import { analyser, COULEURS, estRiche, insecables, morceauxInsecables, type Morceau } from "@/lib/texte-riche";

function Enligne({ morceaux, sansCouleur }: { morceaux: Morceau[]; sansCouleur?: boolean }) {
  return (
    <>
      {morceauxInsecables(morceaux).map((m, i) => {
        if (m.texte === "\n") return <br key={i} />;
        let x: ReactNode = m.texte;
        if (m.f.s) x = <u>{x}</u>;
        if (m.f.i) x = <em>{x}</em>;
        if (m.f.g) x = <strong>{x}</strong>;
        const couleur = m.f.c && !sansCouleur ? COULEURS[m.f.c].hex : undefined;
        if (m.f.t || couleur) x = <span className={m.f.t ? `tr-${m.f.t}` : undefined} style={couleur ? { color: couleur } : undefined}>{x}</span>;
        return <span key={i}>{x}</span>;
      })}
    </>
  );
}

/** `encadre` : texte blanc sur fond bordeaux, donc sans couleurs (elles ne seraient pas lisibles). */
export default function TexteBloc({ valeur, encadre }: { valeur: string; encadre?: boolean }) {
  if (!estRiche(valeur)) return <p className={encadre ? undefined : "numero-texte"}>{insecables(valeur)}</p>;
  return (
    <div className={`texte-riche${encadre ? " texte-riche-encadre" : " numero-texte"}`}>
      {analyser(valeur).map((b, i) =>
        b.type === "p" ? (
          // Ligne vide (souvent dans un texte collé) : petit espace en plus, pas une ligne entière.
          b.morceaux.some((m) => m.texte.trim()) ? <p key={i}><Enligne morceaux={b.morceaux} sansCouleur={encadre} /></p> : <span key={i} className="tr-vide" aria-hidden="true" />
        ) : b.type === "ul" ? (
          <ul key={i}>{b.items.map((it, k) => <li key={k}><Enligne morceaux={it} sansCouleur={encadre} /></li>)}</ul>
        ) : (
          <ol key={i}>{b.items.map((it, k) => <li key={k}><Enligne morceaux={it} sansCouleur={encadre} /></li>)}</ol>
        ),
      )}
    </div>
  );
}
