"use client";
// Champ de texte d'un bloc, commun aux trois éditeurs (newsletter, annonces, activités).
// Textes, « photo + texte » et encadrés : éditeur avec mise en forme (EditeurTexteRiche).
// Pour un bloc « Séparation », il n'y a pas de texte : on choisit seulement une ligne ou un espace.
import type { Locale } from "@/lib/i18n";
import EditeurTexteRiche from "@/components/admin/EditeurTexteRiche";
import { libellesBlocs, TEXTE_BLOC_MAX, texteFacultatif, type Bloc } from "@/lib/newsletter";

export default function ChampTexteBloc({ bloc: b, langue, desactive, lignes, onChange }: {
  bloc: Bloc; langue: Locale; desactive: boolean; lignes: number; onChange: (m: Partial<Bloc>) => void;
}) {
  if (b.type === "separateur") {
    const choix = [["ligne", "Une ligne fine"], ["espace", "Un simple espace"]] as const;
    return (
      <div role="radiogroup" aria-label="Type de séparation" style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        {choix.map(([v, libelle]) => (
          <label key={v} className="admin-petit" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="radio" name={`separation-${b.id}`} checked={(b.separation ?? "ligne") === v} disabled={desactive}
              onChange={() => onChange({ separation: v })} />
            {libelle}
          </label>
        ))}
        <span className="admin-petit">Rien à traduire.</span>
      </div>
    );
  }
  // Textes, « photo + texte » et encadrés : mise en forme possible (gras, listes, tailles ; couleurs sauf dans l'encadré).
  if (b.type === "texte" || b.type === "photo-texte" || b.type === "encadre") {
    return (
      <EditeurTexteRiche key={`${b.id}-${langue}`} valeur={b.textes[langue]} desactive={desactive} lignes={lignes}
        sansCouleur={b.type === "encadre"} libelle={`${libellesBlocs[b.type]} (${langue.toUpperCase()})`}
        onChange={(v) => onChange({ textes: { ...b.textes, [langue]: v } })} />
    );
  }
  const facultatif = texteFacultatif(b.type);
  return (
    <>
      {facultatif && <span className="admin-petit">Légende ({langue.toUpperCase()}, facultative)</span>}
      <textarea rows={lignes} value={b.textes[langue]} disabled={desactive} maxLength={TEXTE_BLOC_MAX}
        aria-label={`${facultatif ? "Légende" : libellesBlocs[b.type]} (${langue.toUpperCase()})`}
        onChange={(e) => onChange({ textes: { ...b.textes, [langue]: e.target.value } })} />
    </>
  );
}
