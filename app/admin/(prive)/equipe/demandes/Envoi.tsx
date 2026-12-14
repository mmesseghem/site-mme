"use client";
// Envoi groupé : une demande après l'autre, avec le résultat de chacune.
import Link from "next/link";
import { useState } from "react";
import { demanderAccord } from "../../../equipe-accord-actions";

export type LigneEnvoi = {
  id: string;
  nom: string;
  email: string | null;
  photo: boolean;
  etat: "jamais" | "attente" | "expire" | "accepte" | "refuse" | "repondu" | "retire";
  langue: string;
};

const libelles: Record<LigneEnvoi["etat"], string> = {
  jamais: "Jamais demandé",
  attente: "Demande en cours",
  expire: "Lien expiré sans réponse",
  accepte: "Photo acceptée",
  refuse: "Photo refusée",
  repondu: "Nom choisi (pas de photo)",
  retire: "Accord retiré",
};

export default function Envoi({ lignes }: { lignes: LigneEnvoi[] }) {
  const [choix, setChoix] = useState<Record<string, boolean>>(
    Object.fromEntries(lignes.map((l) => [l.id, Boolean(l.email) && (l.etat === "jamais" || l.etat === "expire")])),
  );
  const [langues, setLangues] = useState<Record<string, string>>(Object.fromEntries(lignes.map((l) => [l.id, l.langue])));
  const [resultats, setResultats] = useState<Record<string, string>>({});
  const [envoi, setEnvoi] = useState(false);
  const aEnvoyer = lignes.filter((l) => choix[l.id] && l.email);
  const sansAdresse = lignes.filter((l) => !l.email).length;

  async function envoyer() {
    if (!window.confirm(`Envoyer ${aEnvoyer.length} demande(s) d'accord par e-mail ?`)) return;
    setEnvoi(true);
    for (const l of aEnvoyer) {
      setResultats((r) => ({ ...r, [l.id]: "Envoi…" }));
      const res = await demanderAccord(l.id, langues[l.id] ?? "fr");
      setResultats((r) => ({ ...r, [l.id]: res.ok ? "Envoyée" : (res.erreur ?? "Échec") }));
      if (res.ok) setChoix((c) => ({ ...c, [l.id]: false }));
    }
    setEnvoi(false);
  }

  return (
    <>
      {sansAdresse > 0 && (
        <p className="admin-erreur">
          {sansAdresse} personne(s) sans adresse e-mail : <Link href="/admin/equipe/adresses">compléter les adresses</Link>.
        </p>
      )}
      <table className="admin-tableau">
        <thead><tr><th>Envoyer</th><th>Nom affiché</th><th>Adresse</th><th>Photo</th><th>État</th><th>Langue</th><th>Résultat</th></tr></thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.id}>
              <td>
                <input type="checkbox" aria-label={`Envoyer à ${l.nom}`} checked={Boolean(choix[l.id])} disabled={!l.email || envoi}
                  onChange={(e) => setChoix((c) => ({ ...c, [l.id]: e.target.checked }))} />
              </td>
              <td>{l.nom}</td>
              <td>{l.email ?? "—"}</td>
              <td>{l.photo ? "Oui" : "Initiales"}</td>
              <td>{libelles[l.etat]}</td>
              <td>
                <select value={langues[l.id]} disabled={envoi} onChange={(e) => setLangues((x) => ({ ...x, [l.id]: e.target.value }))} aria-label={`Langue pour ${l.nom}`}>
                  <option value="fr">FR</option>
                  <option value="nl">NL</option>
                  <option value="en">EN</option>
                </select>
              </td>
              <td>{resultats[l.id] ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop: 16 }}>
        <button type="button" className="admin-bouton" onClick={envoyer} disabled={envoi || !aEnvoyer.length}>
          {envoi ? "Envoi en cours…" : `Envoyer ${aEnvoyer.length} demande(s)`}
        </button>
      </p>
    </>
  );
}
