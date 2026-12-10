"use client";
// Envoi de la newsletter par e-mail : d'abord un test dans sa propre boîte, puis l'envoi à une liste Mailjet,
// avec une confirmation qui rappelle le nombre exact de destinataires.
// Par défaut, « chacun dans sa langue » : NL et EN à ceux qui ont choisi ces langues, FR à tous les autres.
import { useState, useTransition } from "react";
import type { Locale } from "@/lib/i18n";
import type { Liste, Repartition } from "@/lib/mailjet-campagnes";
import { envoyerAuxInscrits, envoyerAuxInscritsParLangue, envoyerTest, listesPourEnvoi, preparerEnvoiParLangue } from "../../../newsletter-actions";

const noms: Record<Locale, string> = { fr: "Français", nl: "Nederlands", en: "English" };
const nomsMinuscules: Record<Locale, string> = { fr: "français", nl: "néerlandais", en: "anglais" };
type Mode = "par-langue" | "une-langue";

export default function EnvoiEmail({ id, publie, modifie, langueDepart }: { id: string; publie: boolean; modifie: boolean; langueDepart: Locale }) {
  const [langue, setLangue] = useState<Locale>(langueDepart);
  const [mode, setMode] = useState<Mode>("par-langue");
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const [listes, setListes] = useState<Liste[] | null | undefined>(undefined); // undefined = pas encore chargées
  const [configure, setConfigure] = useState(true);
  const [listeId, setListeId] = useState<number | null>(null);
  const [aConfirmer, setAConfirmer] = useState(false);
  const [repartition, setRepartition] = useState<Repartition | null>(null);
  const [enCours, demarrer] = useTransition();
  const liste = listes?.find((l) => l.id === listeId);

  const toutFermer = () => { setAConfirmer(false); setRepartition(null); };
  const test = () => demarrer(async () => setMessage(await envoyerTest(id, langue)));
  const charger = () => demarrer(async () => {
    const r = await listesPourEnvoi();
    setConfigure(r.configure); setListes(r.listes);
    if (r.configure && !r.listes) setMessage({ erreur: "Mailjet n'a pas répondu : impossible de lire les listes. Réessayez plus tard." });
  });
  const preparer = () => liste && demarrer(async () => {
    setMessage({});
    if (mode === "par-langue") {
      const r = await preparerEnvoiParLangue(liste.id);
      if (r.erreur) { setMessage({ erreur: r.erreur }); return; }
      setRepartition(r.repartition);
    }
    setAConfirmer(true);
  });
  const envoyer = () => liste && demarrer(async () => {
    const r = mode === "par-langue"
      ? await envoyerAuxInscritsParLangue(id, liste.id, liste.inscrits)
      : await envoyerAuxInscrits(id, langue, liste.id, liste.inscrits);
    setMessage(r); toutFermer();
  });

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, padding: 18, border: "1px solid var(--bordure)", borderRadius: 16, background: "var(--blanc)" }}>
      <h2 style={{ margin: 0, fontFamily: "var(--titres)", fontSize: 18 }}>Envoi par e-mail</h2>
      <label className="admin-petit" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        Langue {mode === "par-langue" ? "du test" : "de l'e-mail"}
        <select value={langue} onChange={(e) => { setLangue(e.target.value as Locale); toutFermer(); setMessage({}); }}>
          {(["fr", "nl", "en"] as Locale[]).map((l) => <option key={l} value={l}>{noms[l]}</option>)}
        </select>
      </label>

      <button type="button" className="admin-bouton-contour" disabled={enCours || modifie} onClick={test}>M&apos;envoyer un e-mail de test</button>
      <span className="admin-petit">{modifie ? "Enregistrez d'abord : le test part de la version enregistrée." : "Le test arrive dans votre propre boîte mail, marqué [TEST]."}</span>

      {message.ok && <p className="admin-message" role="status" style={{ margin: 0 }}>{message.ok}</p>}
      {message.erreur && <p className="admin-erreur" role="alert" style={{ margin: 0 }}>{message.erreur}</p>}

      <hr style={{ border: 0, borderTop: "1px solid var(--bordure)", margin: "4px 0", width: "100%" }} />
      {!publie ? (
        <span className="admin-petit">Envoi aux inscrits : publiez d&apos;abord le numéro sur le site (l&apos;e-mail renvoie vers sa page).</span>
      ) : listes === undefined ? (
        <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={charger}>Envoyer aux inscrits…</button>
      ) : !configure ? (
        <span className="admin-petit">L&apos;envoi aux inscrits n&apos;est pas encore branché : il manque les clés du compte principal Mailjet dans Vercel (à faire par Michaël).</span>
      ) : listes && listes.length ? (
        <>
          <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }} className="admin-petit">
            <legend style={{ padding: 0, marginBottom: 4 }}>Langue des e-mails</legend>
            <label style={{ display: "flex", gap: 6, alignItems: "baseline" }}>
              <input type="radio" name="mode-envoi" checked={mode === "par-langue"} onChange={() => { setMode("par-langue"); toutFermer(); }} />
              <span><strong>Chacun dans sa langue</strong> (conseillé) : néerlandais et anglais à ceux qui ont choisi ces langues, français à tous les autres.</span>
            </label>
            <label style={{ display: "flex", gap: 6, alignItems: "baseline" }}>
              <input type="radio" name="mode-envoi" checked={mode === "une-langue"} onChange={() => { setMode("une-langue"); toutFermer(); }} />
              <span>Tout le monde en {nomsMinuscules[langue]} (langue choisie plus haut).</span>
            </label>
          </fieldset>
          <label className="admin-petit" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            Liste Mailjet
            <select value={listeId ?? ""} onChange={(e) => { setListeId(e.target.value ? Number(e.target.value) : null); toutFermer(); }}>
              <option value="">Choisir une liste…</option>
              {listes.map((l) => <option key={l.id} value={l.id}>{l.nom} ({l.inscrits} inscrits)</option>)}
            </select>
          </label>
          {liste && !aConfirmer && (
            <button type="button" className="admin-bouton" disabled={enCours} onClick={preparer}>{enCours ? "Préparation…" : `Envoyer à ${liste.inscrits} inscrits`}</button>
          )}
          {liste && aConfirmer && (
            <div role="alertdialog" aria-label="Confirmer l'envoi" style={{ padding: 12, borderRadius: 12, background: "#F6EEEE", display: "flex", flexDirection: "column", gap: 8 }}>
              {mode === "par-langue" ? (
                <>
                  <strong>Vous allez envoyer ce numéro aux {liste.inscrits} inscrits de « {liste.nom} », chacun dans sa langue.</strong>
                  {repartition ? (
                    <span>Français : {repartition.fr} · néerlandais : {repartition.nl} · anglais : {repartition.en}</span>
                  ) : (
                    <span className="admin-petit">La répartition par langue n&apos;a pas pu être comptée à l&apos;avance. L&apos;envoi reste possible : chacun reçoit sa langue, le français par défaut.</span>
                  )}
                </>
              ) : (
                <strong>Vous allez envoyer ce numéro, en {nomsMinuscules[langue]}, aux {liste.inscrits} inscrits de « {liste.nom} ».</strong>
              )}
              <span className="admin-petit">Un envoi ne peut pas être annulé. Avez-vous regardé l&apos;e-mail de test{mode === "par-langue" ? " dans chaque langue" : ""} ?</span>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="admin-bouton" disabled={enCours} onClick={envoyer}>{enCours ? "Envoi…" : "Oui, envoyer"}</button>
                <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={toutFermer}>Annuler</button>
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
