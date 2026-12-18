"use client";
// Envoi de la newsletter par e-mail : d'abord un test dans sa propre boîte, puis l'envoi à une liste Mailjet,
// avec une confirmation qui rappelle le nombre exact de destinataires.
import Aide from "@/components/admin/Aide";
import { useState, useTransition } from "react";
import type { Locale } from "@/lib/i18n";
import type { Liste } from "@/lib/mailjet-campagnes";
import { envoyerAuxInscrits, envoyerTest, listesPourEnvoi } from "../../../newsletter-actions";

const noms: Record<Locale, string> = { fr: "Français", nl: "Nederlands", en: "English" };

export default function EnvoiEmail({ id, publie, modifie, langueDepart }: { id: string; publie: boolean; modifie: boolean; langueDepart: Locale }) {
  const [langue, setLangue] = useState<Locale>(langueDepart);
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const [listes, setListes] = useState<Liste[] | null | undefined>(undefined); // undefined = pas encore chargées
  const [configure, setConfigure] = useState(true);
  const [listeId, setListeId] = useState<number | null>(null);
  const [aConfirmer, setAConfirmer] = useState(false);
  const [enCours, demarrer] = useTransition();
  const liste = listes?.find((l) => l.id === listeId);

  const test = () => demarrer(async () => setMessage(await envoyerTest(id, langue)));
  const charger = () => demarrer(async () => {
    const r = await listesPourEnvoi();
    setConfigure(r.configure); setListes(r.listes);
    if (r.configure && !r.listes) setMessage({ erreur: "Mailjet n'a pas répondu : impossible de lire les listes. Réessayez plus tard." });
  });
  const envoyer = () => liste && demarrer(async () => {
    const r = await envoyerAuxInscrits(id, langue, liste.id, liste.inscrits);
    setMessage(r); setAConfirmer(false);
  });

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, padding: 18, border: "1px solid var(--bordure)", borderRadius: 16, background: "var(--blanc)" }}>
      <h2 style={{ margin: 0, fontFamily: "var(--titres)", fontSize: 18 }}>Envoi par e-mail <Aide cle="nl-envoi" /></h2>
      <label className="admin-petit" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        Langue de l&apos;e-mail
        <select value={langue} onChange={(e) => { setLangue(e.target.value as Locale); setAConfirmer(false); setMessage({}); }}>
          {(["fr", "nl", "en"] as Locale[]).map((l) => <option key={l} value={l}>{noms[l]}</option>)}
        </select>
      </label>

      <button type="button" className="admin-bouton-contour" disabled={enCours || modifie} onClick={test}>M&apos;envoyer un e-mail de test</button>
      <span className="admin-petit">{modifie ? "Enregistrez d'abord : le test part de la version enregistrée." : "Le test arrive dans votre propre boîte mail, marqué [TEST]."}</span>

      {message.ok && <p className="admin-message" role="status" style={{ margin: 0 }}>{message.ok}</p>}
      {message.erreur && <p className="admin-erreur" role="alert" style={{ margin: 0 }}>{message.erreur}</p>}

      <hr style={{ border: 0, borderTop: "1px solid var(--bordure)", margin: "4px 0", width: "100%" }} />
      {!publie ? (
        // Message bien visible (16/12/2026) : le bouton d'envoi n'apparaît qu'après la publication.
        <div role="note" style={{ padding: "12px 14px", borderRadius: 12, background: "#EAF5ED", borderLeft: "4px solid var(--vert)", display: "flex", flexDirection: "column", gap: 6 }}>
          <strong style={{ fontFamily: "var(--titres)", fontSize: 16 }}>Étape suivante : publier sur le site</strong>
          <span>Le bouton <strong>« Envoyer aux inscrits »</strong> apparaîtra ici dès que le numéro sera publié, car l&apos;e-mail renvoie vers sa page.</span>
          <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 2 }}>
            <li>M&apos;envoyer un e-mail de test (ci-dessus) et vérifier ;</li>
            <li><strong>Publier sur le site</strong> (bouton plus haut dans cette colonne) ;</li>
            <li>Envoyer aux inscrits : d&apos;abord la liste « Equipe », puis celle des patients.</li>
          </ol>
        </div>
      ) : listes === undefined ? (
        <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={charger}>Envoyer aux inscrits…</button>
      ) : !configure ? (
        <span className="admin-petit">L&apos;envoi aux inscrits n&apos;est pas encore branché : il manque les clés du compte principal Mailjet dans Vercel (à faire par Michaël).</span>
      ) : listes && listes.length ? (
        <>
          <label className="admin-petit" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            Liste Mailjet
            <select value={listeId ?? ""} onChange={(e) => { setListeId(e.target.value ? Number(e.target.value) : null); setAConfirmer(false); }}>
              <option value="">Choisir une liste…</option>
              {listes.map((l) => <option key={l.id} value={l.id}>{l.nom} ({l.inscrits} inscrits)</option>)}
            </select>
          </label>
          {liste && !aConfirmer && (
            <button type="button" className="admin-bouton" disabled={enCours} onClick={() => setAConfirmer(true)}>Envoyer à {liste.inscrits} inscrits</button>
          )}
          {liste && aConfirmer && (
            <div role="alertdialog" aria-label="Confirmer l'envoi" style={{ padding: 12, borderRadius: 12, background: "#F6EEEE", display: "flex", flexDirection: "column", gap: 8 }}>
              <strong>Vous allez envoyer ce numéro, en {noms[langue].toLowerCase()}, aux {liste.inscrits} inscrits de « {liste.nom} ».</strong>
              <span className="admin-petit">Un envoi ne peut pas être annulé. Avez-vous regardé l&apos;e-mail de test ?</span>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="admin-bouton" disabled={enCours} onClick={envoyer}>{enCours ? "Envoi…" : "Oui, envoyer"}</button>
                <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => setAConfirmer(false)}>Annuler</button>
              </div>
            </div>
          )}
        </>
      ) : (
        <span className="admin-petit">Aucune liste trouvée dans le compte Mailjet.</span>
      )}
    </section>
  );
}
