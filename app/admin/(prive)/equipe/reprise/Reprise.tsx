"use client";
// Reprise des fiches (transitoire) : pour chaque personne, le navigateur reprend le portrait du site,
// l'envoie comme une photo ajoutée à la main (nettoyage et nom tiré au hasard), puis enregistre la fiche.
import { useState } from "react";
import { enregistrerFiche, televerserPhoto } from "../../../equipe-actions";
import type { Textes } from "@/lib/newsletter";

export type APrendre = { nom: string; fonction: Textes; page: string | null; photo: string | null; poles: string[]; dejaLa: boolean };

export default function Reprise({ personnes }: { personnes: APrendre[] }) {
  const [accords, setAccords] = useState<Record<string, boolean>>(
    Object.fromEntries(personnes.filter((p) => p.photo).map((p) => [p.nom, true])),
  );
  const [dateAccord, setDateAccord] = useState("");
  const [etats, setEtats] = useState<Record<string, string>>({});
  const [enCours, setEnCours] = useState(false);
  const aFaire = personnes.filter((p) => !p.dejaLa);
  const avecAccord = aFaire.some((p) => p.photo && accords[p.nom]);

  async function lancer() {
    if (avecAccord && !dateAccord) return;
    setEnCours(true);
    for (const p of aFaire) {
      if (etats[p.nom] === "Fait") continue;
      setEtats((e) => ({ ...e, [p.nom]: "En cours…" }));
      let photo_chemin: string | null = null;
      if (p.photo) {
        const r = await fetch(p.photo);
        if (!r.ok) {
          setEtats((e) => ({ ...e, [p.nom]: "Portrait introuvable" }));
          continue;
        }
        const form = new FormData();
        form.append("photo", await r.blob(), "portrait.jpg");
        const envoi = await televerserPhoto(form);
        if (!envoi.chemin) {
          setEtats((e) => ({ ...e, [p.nom]: envoi.erreur ?? "Photo refusée" }));
          continue;
        }
        photo_chemin = envoi.chemin;
      }
      const res = await enregistrerFiche(null, {
        nom_affiche: p.nom,
        fonction: p.fonction,
        page: p.page,
        photo_chemin,
        accord_photo_le: photo_chemin && accords[p.nom] ? dateAccord : null,
        arrivee_le: null,
        depart_le: null,
        nom_complet: null,
        email: null,
        poles: p.poles.map((pole, i) => ({ pole, principal: i === 0 })),
      });
      setEtats((e) => ({ ...e, [p.nom]: res.ok ? "Fait" : (res.erreur ?? "Échec") }));
    }
    setEnCours(false);
  }

  const faits = aFaire.filter((p) => etats[p.nom] === "Fait").length;
  return (
    <>
      <label style={{ display: "block", margin: "16px 0" }}>
        Date de l&apos;accord des portraits (séance photo 2025){" "}
        <input type="date" value={dateAccord} onChange={(e) => setDateAccord(e.target.value)} required={avecAccord} />
      </label>
      <table className="admin-tableau">
        <thead>
          <tr><th>Nom affiché</th><th>Fonction</th><th>Portrait</th><th>Accord</th><th>État</th></tr>
        </thead>
        <tbody>
          {personnes.map((p) => (
            <tr key={p.nom}>
              <td>{p.nom}</td>
              <td>{p.fonction.fr}</td>
              <td>{p.photo ? "Oui" : "Initiales"}</td>
              <td>
                {p.photo && !p.dejaLa ? (
                  <input
                    type="checkbox"
                    aria-label={`Accord de ${p.nom}`}
                    checked={Boolean(accords[p.nom])}
                    disabled={enCours}
                    onChange={(e) => setAccords((a) => ({ ...a, [p.nom]: e.target.checked }))}
                  />
                ) : "—"}
              </td>
              <td>{p.dejaLa ? "Déjà une fiche" : (etats[p.nom] ?? "")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop: 16 }}>
        <button type="button" className="admin-bouton" disabled={enCours || !aFaire.length || (avecAccord && !dateAccord)} onClick={lancer}>
          {enCours ? "Reprise en cours…" : `Créer les ${aFaire.length} fiches`}
        </button>
      </p>
      {avecAccord && !dateAccord && <p className="admin-aide">Indiquez d&apos;abord la date de l&apos;accord.</p>}
      {!enCours && faits > 0 && <p className="admin-aide">{faits} fiche(s) créée(s). Vérifiez-les dans la liste Équipe.</p>}
    </>
  );
}
