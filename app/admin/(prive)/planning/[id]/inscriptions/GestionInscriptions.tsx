"use client";
// Gestion des inscriptions d'une activité : inscrits, liste d'attente, annulés ; ajout à la main ; impression.
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { formatDate, formatHeure, maintenantBruxelles, seances, type Activite } from "@/lib/planning";
import { ajouterInscription, avancerListeAttente, changerStatut, effacerInscription } from "../../../../inscriptions-actions";

export type Inscription = {
  id: string; seance: string | null; prenom: string; nom: string; telephone: string; email: string | null;
  langue: Locale; statut: "inscrit" | "attente" | "proposee" | "annule"; source: "site" | "equipe"; cree_le: string; annule_le: string | null;
  annule_par: "personne" | "equipe" | "delai" | null; propose_le: string | null; proposee_jusqua: string | null; confirme_le: string | null;
};

/** Ce qui s'est passé pour une inscription, en une ligne. */
function suivi(i: Inscription): string {
  const etapes = [`${i.source === "equipe" ? "ajoutée par l'équipe" : "sur le site"} le ${quandCourt(i.cree_le)}`];
  if (i.propose_le) etapes.push(`place proposée le ${quandCourt(i.propose_le)}`);
  if (i.confirme_le) etapes.push(`confirmée le ${quandCourt(i.confirme_le)}`);
  if (i.statut === "proposee" && i.proposee_jusqua) etapes.push(`à confirmer avant le ${quandCourt(i.proposee_jusqua)}`);
  if (i.annule_le) etapes.push(`${{ personne: "annulée par la personne", equipe: "annulée par l'équipe", delai: "délai dépassé" }[i.annule_par ?? "equipe"]} le ${quandCourt(i.annule_le)}`);
  return etapes.join(" · ");
}

const carte = { border: "1px solid var(--bordure)", borderRadius: 16, padding: 16, background: "var(--blanc)", display: "flex", flexDirection: "column" as const, gap: 12 };
const enLigne = { flexDirection: "row" as const, alignItems: "center", gap: 8, fontWeight: 400 };
const quandCourt = (iso: string) => new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" }).format(new Date(iso));
const jour = (d: string) => formatDate(d, "fr", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export default function GestionInscriptions({ activite: a, inscriptions }: { activite: Activite; inscriptions: Inscription[] }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const parSeance = a.inscription_mode === "seance";
  const aujourdhui = maintenantBruxelles().date;

  // Séances : celles de la règle, plus d'éventuelles dates qui n'y sont plus (séance retirée après des inscriptions).
  const liste = useMemo(() => {
    const regle = seances(a);
    const connues = new Set(regle.map((s) => s.dateOrigine));
    const orphelines = [...new Set(inscriptions.map((i) => i.seance).filter((d): d is string => Boolean(d) && !connues.has(d!)))];
    return [
      ...regle.map((s) => ({ cle: s.dateOrigine, date: s.date, heure: s.heureDebut, annulee: s.annulee, deplacee: s.deplacee, retiree: false })),
      ...orphelines.map((d) => ({ cle: d, date: d, heure: a.heure_debut, annulee: false, deplacee: false, retiree: true })),
    ].sort((x, y) => x.cle.localeCompare(y.cle));
  }, [a, inscriptions]);
  const prochaine = liste.find((s) => s.date >= aujourdhui) ?? liste[liste.length - 1];
  const [choix, setChoix] = useState<string | null>(parSeance ? prochaine?.cle ?? null : null);
  const seance = parSeance ? liste.find((s) => s.cle === choix) ?? null : null;

  const du = inscriptions.filter((i) => (parSeance ? i.seance === choix : i.seance === null));
  const inscrits = du.filter((i) => i.statut === "inscrit");
  const proposees = du.filter((i) => i.statut === "proposee");
  const attente = du.filter((i) => i.statut === "attente");
  const annules = du.filter((i) => i.statut === "annule");
  const libres = a.places !== null ? Math.max(0, a.places - inscrits.length - proposees.length) : null;
  const emails = [...inscrits, ...proposees, ...attente].map((i) => i.email).filter(Boolean) as string[];

  const agir = (f: () => Promise<{ ok?: string; erreur?: string }>, confirmation?: string) => {
    if (confirmation && !window.confirm(confirmation)) return;
    demarrer(async () => {
      const r = await f();
      setMessage(r);
      router.refresh();
    });
  };

  // Ajout à la main
  const vide = { prenom: "", nom: "", telephone: "", email: "", langue: "fr" as Locale, forcer: false, confirmer: true };
  const [nouveau, setNouveau] = useState(vide);
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const ajouter = () => agir(async () => {
    const r = await ajouterInscription(a.id, parSeance ? choix : null, nouveau);
    if (r.ok) setNouveau(vide);
    return r;
  });

  const titreGroupe = parSeance
    ? seance ? `${jour(seance.date)} · ${formatHeure(seance.heure, "fr")}` : "Choisissez une séance"
    : "Cycle entier (toutes les séances)";

  const tableau = (lignes: Inscription[], type: "inscrit" | "attente" | "proposee" | "annule") => (
    <table className="admin-tableau" style={{ width: "100%" }}>
      <thead>
        <tr>
          <th>#</th><th>Nom</th><th>Téléphone</th><th>E-mail</th><th className="admin-pas-imprimer">Suivi</th>
          <th className="admin-pas-imprimer">Actions</th>
          {type === "inscrit" && <th className="admin-seulement-imprimer">Présent·e</th>}
        </tr>
      </thead>
      <tbody>
        {lignes.map((i, n) => (
          <tr key={i.id}>
            <td>{n + 1}</td>
            <td><strong>{i.nom.toUpperCase()}</strong> {i.prenom}{i.source === "equipe" && <span className="admin-petit"> (accueil)</span>}</td>
            <td><a href={`tel:${i.telephone.replace(/[^\d+]/g, "")}`}>{i.telephone}</a></td>
            <td>{i.email ? <a href={`mailto:${i.email}`}>{i.email}</a> : "—"}</td>
            <td className="admin-pas-imprimer admin-petit">{suivi(i)}</td>
            <td className="admin-pas-imprimer" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {type === "proposee" && (
                <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => agir(() => changerStatut(i.id, "inscrit"))}>
                  Confirmer (par téléphone)
                </button>
              )}
              {type === "attente" && (
                <>
                  <button type="button" className="admin-bouton-contour" disabled={enCours}
                    onClick={() => agir(() => changerStatut(i.id, "inscrit", Boolean(i.email)))}>
                    Inscrire{i.email ? " et prévenir" : ""}
                  </button>
                </>
              )}
              {type === "inscrit" && a.liste_attente && (
                <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => agir(() => changerStatut(i.id, "attente"))}>
                  Mettre en attente
                </button>
              )}
              {type !== "annule" && (
                <button type="button" className="admin-bouton-contour" disabled={enCours}
                  onClick={() => agir(() => changerStatut(i.id, "annule"), `Annuler l'inscription de ${i.prenom} ${i.nom} ?`)}>
                  Annuler
                </button>
              )}
              {type === "annule" && (
                <>
                  <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => agir(() => changerStatut(i.id, "inscrit"))}>Réinscrire</button>
                  <button type="button" className="admin-bouton-contour" disabled={enCours}
                    onClick={() => agir(() => effacerInscription(i.id), `Effacer définitivement ${i.prenom} ${i.nom} ?`)}>Effacer</button>
                </>
              )}
            </td>
            {type === "inscrit" && <td className="admin-seulement-imprimer">☐</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 12 }}>
      <header style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <p className="admin-surtitre" style={{ margin: 0 }}>INSCRIPTIONS</p>
          <h1 style={{ margin: "4px 0" }}>{a.titre.fr || "Activité sans titre"}</h1>
          <p className="admin-petit" style={{ margin: 0 }}>
            {a.inscription_en_ligne ? "Inscription en ligne" : "Inscription en ligne désactivée"} ·{" "}
            {parSeance ? "séance par séance" : "cycle entier"} · {a.places ?? "?"} places{parSeance ? " par séance" : ""}
            {a.liste_attente ? " · liste d'attente" : ""}{a.inscriptions_fermees ? " · fermées à la main" : ""}
            {a.inscription_avant ? ` · jusqu'au ${jour(a.inscription_avant)}` : ""}
          </p>
        </div>
        <div className="admin-pas-imprimer" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {emails.length > 0 && (
            <a className="admin-bouton-contour" href={`mailto:?bcc=${emails.join(",")}&subject=${encodeURIComponent(a.titre.fr)}`}>
              Écrire aux {emails.length} personne{emails.length > 1 ? "s" : ""} (e-mail)
            </a>
          )}
          <button type="button" className="admin-bouton" onClick={() => window.print()}>Imprimer la liste</button>
        </div>
      </header>

      {message.ok && <p className="admin-message admin-pas-imprimer" role="status">{message.ok}</p>}
      {message.erreur && <p className="admin-erreur admin-pas-imprimer" role="alert">{message.erreur}</p>}

      {parSeance && (
        <label className="admin-pas-imprimer">Séance
          <select value={choix ?? ""} onChange={(e) => { setChoix(e.target.value); setMessage({}); }}>
            {liste.map((s) => {
              const n = inscriptions.filter((i) => i.seance === s.cle && (i.statut === "inscrit" || i.statut === "proposee")).length;
              const w = inscriptions.filter((i) => i.seance === s.cle && i.statut === "attente").length;
              return (
                <option key={s.cle} value={s.cle}>
                  {jour(s.date)} · {formatHeure(s.heure, "fr")} — {n}/{a.places ?? "?"}{w ? ` + ${w} en attente` : ""}
                  {s.annulee ? " (ANNULÉE)" : s.retiree ? " (retirée du planning)" : s.deplacee ? " (déplacée)" : ""}{s.date < aujourdhui ? " (passée)" : ""}
                </option>
              );
            })}
          </select>
        </label>
      )}

      <section style={carte} aria-labelledby="t-groupe">
        <h2 id="t-groupe" style={{ margin: 0 }}>{titreGroupe}</h2>
        <p style={{ margin: 0 }}>
          <strong>{inscrits.length}</strong> inscrit{inscrits.length > 1 ? "s" : ""}{a.places !== null ? ` sur ${a.places}` : ""}
          {libres !== null && ` · ${libres} place${libres > 1 ? "s" : ""} libre${libres > 1 ? "s" : ""}`}
          {proposees.length > 0 && ` · ${proposees.length} place${proposees.length > 1 ? "s" : ""} proposée${proposees.length > 1 ? "s" : ""} (en attente de confirmation)`}
          {attente.length > 0 && ` · ${attente.length} en attente`}
        </p>
        {seance && (seance.annulee || seance.retiree) && (inscrits.length + attente.length) > 0 && (
          <p className="admin-erreur" style={{ margin: 0 }}>
            Cette séance est {seance.annulee ? "annulée" : "retirée du planning"} : prévenez les personnes inscrites (bouton « Écrire aux personnes », ou par téléphone), puis annulez leurs inscriptions.
          </p>
        )}
        {seance?.deplacee && (inscrits.length + attente.length) > 0 && (
          <p className="admin-erreur" style={{ margin: 0 }}>Cette séance a été déplacée au {jour(seance.date)} : pensez à prévenir les personnes inscrites.</p>
        )}
        {libres !== null && libres > 0 && attente.length > 0 && (
          <p className="admin-message admin-pas-imprimer" style={{ margin: 0 }}>
            {libres} place{libres > 1 ? "s" : ""} libre{libres > 1 ? "s" : ""} et {attente.length} personne{attente.length > 1 ? "s" : ""} en attente.{" "}
            <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => agir(() => avancerListeAttente(a.id))}>
              Proposer les places maintenant
            </button>
          </p>
        )}
        {a.liste_attente && (attente.length > 0 || proposees.length > 0) && (
          <details className="admin-petit admin-pas-imprimer">
            <summary style={{ cursor: "pointer" }}>Comment fonctionne la liste d&apos;attente ?</summary>
            Liste d&apos;attente automatique : quand une place se libère, elle est proposée par e-mail à la première personne en attente,
            qui a 48 heures pour confirmer (moins si la séance a lieu avant). Sans réponse, la place passe à la suivante.
            Une personne sans e-mail : l&apos;organisateur·rice est prévenu·e pour l&apos;appeler, puis « Confirmer (par téléphone) ».
          </details>
        )}
        {libres !== null && libres < 0 && <p className="admin-erreur">Plus d&apos;inscrits que de places.</p>}
        {inscrits.length ? tableau(inscrits, "inscrit") : <p className="admin-petit" style={{ margin: 0 }}>Personne n&apos;est encore inscrit.</p>}
        {proposees.length > 0 && (
          <>
            <h3 style={{ margin: "8px 0 0" }}>Places proposées (en attente de confirmation)</h3>
            {tableau(proposees, "proposee")}
          </>
        )}
        {attente.length > 0 && (
          <>
            <h3 style={{ margin: "8px 0 0" }}>Liste d&apos;attente (dans l&apos;ordre d&apos;arrivée)</h3>
            {tableau(attente, "attente")}
          </>
        )}
        {annules.length > 0 && (
          <details className="admin-pas-imprimer">
            <summary>{annules.length} inscription{annules.length > 1 ? "s" : ""} annulée{annules.length > 1 ? "s" : ""} (effacées automatiquement après 30 jours)</summary>
            {tableau(annules, "annule")}
          </details>
        )}
      </section>

      {(!parSeance || seance) && !ajoutOuvert && (
        <button type="button" className="admin-bouton-contour admin-pas-imprimer" style={{ alignSelf: "flex-start" }} onClick={() => setAjoutOuvert(true)}>
          + Ajouter une inscription (prise à l&apos;accueil ou par téléphone)
        </button>
      )}
      {(!parSeance || seance) && ajoutOuvert && (
        <section style={carte} className="admin-pas-imprimer" aria-labelledby="t-ajouter">
          <h2 id="t-ajouter" style={{ margin: 0, fontSize: 18 }}>Ajouter une inscription (prise à l&apos;accueil ou par téléphone)</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <label>Prénom<input value={nouveau.prenom} maxLength={120} onChange={(e) => setNouveau({ ...nouveau, prenom: e.target.value })} /></label>
            <label>Nom<input value={nouveau.nom} maxLength={120} onChange={(e) => setNouveau({ ...nouveau, nom: e.target.value })} /></label>
            <label>Téléphone<input type="tel" value={nouveau.telephone} maxLength={30} onChange={(e) => setNouveau({ ...nouveau, telephone: e.target.value })} /></label>
            <label>E-mail (facultatif)<input type="email" value={nouveau.email} maxLength={200} onChange={(e) => setNouveau({ ...nouveau, email: e.target.value })} /></label>
            {nouveau.email && <label>Langue des e-mails
              <select value={nouveau.langue} onChange={(e) => setNouveau({ ...nouveau, langue: e.target.value as Locale })}>
                <option value="fr">Français</option><option value="nl">Nederlands</option><option value="en">English</option>
              </select>
            </label>}
          </div>
          <label style={enLigne}>
            <input type="checkbox" checked={nouveau.forcer} onChange={(e) => setNouveau({ ...nouveau, forcer: e.target.checked })} />
            Inscrire même si c&apos;est complet (sinon : liste d&apos;attente, ou refus s&apos;il n&apos;y en a pas)
          </label>
          {nouveau.email && (
            <label style={enLigne}>
              <input type="checkbox" checked={nouveau.confirmer} onChange={(e) => setNouveau({ ...nouveau, confirmer: e.target.checked })} />
              Envoyer la confirmation par e-mail
            </label>
          )}
          <p className="admin-petit" style={{ margin: 0 }}>
            Dites à la personne que ses coordonnées servent uniquement à organiser l&apos;activité et sont effacées 30 jours après.
          </p>
          <button type="button" className="admin-bouton" style={{ alignSelf: "flex-start" }} disabled={enCours} onClick={ajouter}>Ajouter</button>
        </section>
      )}
    </div>
  );
}
