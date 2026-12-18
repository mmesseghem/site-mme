"use client";
// Fiche de l'équipe : demander par e-mail le nom affiché et l'accord pour la photo (partie 2).
import Aide from "@/components/admin/Aide";
import { useState } from "react";
import { demanderAccord } from "../../../equipe-accord-actions";

export type DerniereDemande = {
  envoyee_le: string;
  expire_le: string;
  remplacee: boolean;
  repondu_le: string | null;
  nom_choisi: string | null;
  photo_reponse: "acceptee" | "refusee" | null;
  retire_le: string | null;
  langue: string;
};

const quand = (iso: string) =>
  new Intl.DateTimeFormat("fr-BE", { timeZone: "Europe/Brussels", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

function etat(d: DerniereDemande): string {
  if (d.retire_le) return `Accord pour la photo retiré le ${quand(d.retire_le)}.`;
  if (d.repondu_le) {
    const photo = d.photo_reponse === "acceptee" ? "photo acceptée" : d.photo_reponse === "refusee" ? "photo refusée (initiales)" : "pas de photo";
    return `Réponse le ${quand(d.repondu_le)} : « ${d.nom_choisi} », ${photo}.`;
  }
  if (d.remplacee) return `Dernière demande (${quand(d.envoyee_le)}) annulée : l'e-mail n'est pas parti.`;
  // Depuis 0016 (17/12/2026), les liens n'expirent plus (« infinity » dans la base) ; les anciennes dates restent comprises.
  const fin = Date.parse(d.expire_le);
  const sansLimite = !Number.isFinite(fin);
  if (!sansLimite && fin < Date.now()) return `Demande envoyée le ${quand(d.envoyee_le)}, sans réponse ; le lien a expiré.`;
  return `Demande envoyée le ${quand(d.envoyee_le)}, en attente de réponse${sansLimite ? "" : ` (lien valable jusqu'au ${quand(d.expire_le)})`}.`;
}

export default function AccordEmail({ ficheId, email, derniere }: { ficheId: string; email: string | null; derniere: DerniereDemande | null }) {
  const [langue, setLangue] = useState(derniere?.langue ?? "fr");
  const [envoi, setEnvoi] = useState(false);
  const [resultat, setResultat] = useState<{ ok?: string; erreur?: string } | null>(null);

  async function envoyer() {
    if (derniere && !window.confirm("Envoyer un nouveau lien ? L'ancien ne permettra plus de répondre (il permettra encore de retirer l'accord).")) return;
    setEnvoi(true);
    setResultat(await demanderAccord(ficheId, langue));
    setEnvoi(false);
  }

  return (
    <section style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--bordure)" }}>
      <h2>Accord par e-mail <Aide cle="equipe-accord" /></h2>
      <p className="admin-aide">
        La personne reçoit un lien personnel, valable sans limite de durée : elle choisit son nom affiché et accepte ou refuse la photo
        actuelle de la fiche. Sa réponse met la fiche à jour toute seule. Elle peut retirer son accord plus tard avec le même lien.
      </p>
      {derniere && <p>{etat(derniere)}</p>}
      {!email ? (
        <p className="admin-erreur">Ajoutez d&apos;abord son adresse e-mail (partie interne de la fiche), puis enregistrez.</p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <label>
            Langue de l&apos;e-mail{" "}
            <select value={langue} onChange={(e) => setLangue(e.target.value)} disabled={envoi}>
              <option value="fr">Français</option>
              <option value="nl">Nederlands</option>
              <option value="en">English</option>
            </select>
          </label>
          <button type="button" className="admin-bouton" disabled={envoi} onClick={envoyer}>
            {envoi ? "Envoi…" : derniere ? "Renvoyer une demande" : "Demander l'accord"} à {email}
          </button>
        </div>
      )}
      {resultat?.ok && <p role="status">{resultat.ok}</p>}
      {resultat?.erreur && <p className="admin-erreur" role="alert">{resultat.erreur}</p>}
    </section>
  );
}
