"use client";
// Petit bouton « ? » qui ouvre une bulle d'aide (aide contextuelle de l'admin, 18/12/2026).
// Textes : content/aide-admin.ts. S'ouvre au clic ou au toucher ; se ferme au second clic, avec Échap ou en cliquant ailleurs.
// La bulle prend place sous le bouton, dans le flux de la page : elle ne cache jamais le champ qu'elle explique.
import { useEffect, useId, useRef, useState } from "react";
import { aides, type CleAide } from "@/content/aide-admin";
import { guide } from "@/content/guide-admin";

export default function Aide({ cle }: { cle: CleAide }) {
  const aide = aides[cle];
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  const racine = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const clavier = (e: KeyboardEvent) => { if (e.key === "Escape") setOuvert(false); };
    const clic = (e: PointerEvent) => { if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(false); };
    document.addEventListener("keydown", clavier);
    document.addEventListener("pointerdown", clic);
    return () => { document.removeEventListener("keydown", clavier); document.removeEventListener("pointerdown", clic); };
  }, [ouvert]);

  return (
    <span ref={racine} className="aide-admin">
      <button type="button" className="aide-admin-bouton" aria-expanded={ouvert} aria-controls={id}
        aria-label={`Aide : ${aide.titre}`} title={`Aide : ${aide.titre}`} onClick={() => setOuvert((o) => !o)}>?</button>
      {ouvert && (
        <span id={id} className="aide-admin-bulle" role="note">
          <strong>{aide.titre}</strong>
          <span>{aide.texte}</span>
          {/* Nouvel onglet : on ne quitte pas l'éditeur (rien de ce qui est en cours n'est perdu). */}
          <a href={`/admin/guide#${aide.section}`} target="_blank" rel="noopener">Voir le guide : « {guide.find((s) => s.id === aide.section)?.titre} » →</a>
        </span>
      )}
    </span>
  );
}
