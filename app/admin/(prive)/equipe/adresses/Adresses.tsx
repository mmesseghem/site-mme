"use client";
// Saisie groupée des noms complets et adresses e-mail, avec rangement automatique d'une liste collée depuis Outlook.
import { useState } from "react";
import { enregistrerAdresses } from "../../../equipe-accord-actions";

export type LigneAdresse = { id: string; nom_affiche: string; nom_complet: string; email: string };

// « Dr Élodie » → ["elodie"] ; sans accents, en minuscules.
const mots = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^\s*(dr|docteur|dre)\.?\s+/, "").split(/[^a-z]+/).filter(Boolean);

/** Lit « Prénom Nom <adresse> ; … », « Prénom Nom (adresse) » ou des adresses seules. */
function lire(texte: string): { nom: string; email: string }[] {
  const res: { nom: string; email: string }[] = [];
  for (const morceau of texte.split(/[;\n]+/)) {
    const email = morceau.match(/[^\s<>()"';,]+@[^\s<>()"';,]+\.[a-z]{2,}/i)?.[0];
    if (!email) continue;
    let nom = morceau.replace(email, "").replace(/[<>()"']/g, " ").replace(/\s+/g, " ").trim();
    if (!nom) nom = email.split("@")[0].replace(/[._-]+/g, " ");
    res.push({ nom, email: email.toLowerCase() });
  }
  return res;
}

export default function Adresses({ lignes: depart }: { lignes: LigneAdresse[] }) {
  const [lignes, setLignes] = useState(depart);
  const [colle, setColle] = useState("");
  const [nonRanges, setNonRanges] = useState<string[]>([]);
  const [envoi, setEnvoi] = useState(false);
  const [resultat, setResultat] = useState<{ ok?: string; erreur?: string } | null>(null);

  function ranger() {
    const restes: string[] = [];
    const copie = [...lignes];
    for (const e of lire(colle)) {
      const m = mots(e.nom);
      // Même prénom (premier mot) ou tous les mots du nom affiché présents dans le nom collé.
      const candidates = copie.filter((l) => {
        const a = mots(l.nom_affiche);
        return a.length > 0 && (a.every((x) => m.includes(x)) || (a.length === 1 && m[0] === a[0]));
      });
      if (candidates.length === 1) {
        const i = copie.indexOf(candidates[0]);
        copie[i] = { ...copie[i], email: e.email, nom_complet: copie[i].nom_complet || e.nom };
      } else restes.push(`${e.nom} <${e.email}>${candidates.length > 1 ? " (plusieurs fiches possibles)" : ""}`);
    }
    setLignes(copie);
    setNonRanges(restes);
  }

  const modifier = (id: string, champ: "nom_complet" | "email", valeur: string) =>
    setLignes((ls) => ls.map((l) => (l.id === id ? { ...l, [champ]: valeur } : l)));

  async function enregistrer() {
    setEnvoi(true);
    setResultat(await enregistrerAdresses(lignes.map(({ id, nom_complet, email }) => ({ id, nom_complet, email }))));
    setEnvoi(false);
  }

  return (
    <>
      <label style={{ display: "block", margin: "12px 0" }}>
        Liste copiée depuis Outlook (facultatif)
        <textarea value={colle} onChange={(e) => setColle(e.target.value)} rows={4} style={{ display: "block", width: "100%", marginTop: 6 }}
          placeholder="Bruno Sarrand <bruno.sarrand@mmesseghem.be>; Marta … <…>" />
      </label>
      <button type="button" className="admin-bouton-contour" onClick={ranger} disabled={!colle.trim()}>Ranger dans les fiches</button>
      {nonRanges.length > 0 && (
        <div className="admin-erreur" style={{ marginTop: 12 }}>
          <p style={{ margin: 0 }}>Pas rangé automatiquement (à copier à la main dans la bonne ligne) :</p>
          <ul>{nonRanges.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}
      <table className="admin-tableau" style={{ marginTop: 16 }}>
        <thead><tr><th>Nom affiché</th><th>Nom complet (interne)</th><th>Adresse e-mail (interne)</th></tr></thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.id}>
              <td>{l.nom_affiche}</td>
              <td><input type="text" value={l.nom_complet} maxLength={120} onChange={(e) => modifier(l.id, "nom_complet", e.target.value)} aria-label={`Nom complet de ${l.nom_affiche}`} /></td>
              <td><input type="email" value={l.email} maxLength={200} onChange={(e) => modifier(l.id, "email", e.target.value)} aria-label={`Adresse e-mail de ${l.nom_affiche}`} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop: 16 }}>
        <button type="button" className="admin-bouton" onClick={enregistrer} disabled={envoi}>{envoi ? "Enregistrement…" : "Enregistrer"}</button>
      </p>
      {resultat?.ok && <p role="status">{resultat.ok}</p>}
      {resultat?.erreur && <p className="admin-erreur" role="alert">{resultat.erreur}</p>}
    </>
  );
}
