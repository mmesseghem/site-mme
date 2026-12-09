"use client";
// Formulaire d'inscription en ligne à une activité (voir app/actions/inscription.ts pour l'enregistrement).
// Les places affichées viennent du décompte tenu par la base ; la base revérifie tout au moment de l'inscription.
import Link from "next/link";
import { useActionState, useState } from "react";
import { inscrire, type ChampInscription, type EtatInscription } from "@/app/actions/inscription";
import { textesInscription } from "@/content/inscriptions";
import { href, type Locale } from "@/lib/i18n";
import { formatDate, formatHeure, inscriptionsOuvertes, placesRestantes, seances, type Activite } from "@/lib/planning";
import { useMaintenant } from "./useMaintenant";

const initial: EtatInscription = { statut: "initial" };

// Démonstration (visite guidée) : rien n'est envoyé au serveur, un message explique ce qui se passerait en vrai.
const inscrireDemo = async (): Promise<EtatInscription> => ({ statut: "demo" });

export default function FormulaireInscription({ a, lang, demo = false }: { a: Activite; lang: Locale; demo?: boolean }) {
  const t = textesInscription[lang];
  const [etat, action, enCours] = useActionState(demo ? inscrireDemo : inscrire, initial);
  const [nouvelle, setNouvelle] = useState(0);
  // Heure d'ouverture du formulaire (anti-spam), fixée une seule fois : elle ne doit pas repartir de zéro
  // quand le formulaire se réaffiche après une erreur, sinon une correction rapide passerait pour un robot.
  // (Le formulaire ne s'affiche que dans le navigateur, une fois l'heure connue : pas d'écart avec le serveur.)
  const [debut] = useState(() => Date.now());
  const maintenant = useMaintenant();

  if (!a.inscription_en_ligne || !maintenant) return null;

  const encadre = (contenu: React.ReactNode) => (
    <section className="formulaire pl-inscrire" aria-labelledby="titre-inscription">
      <h2 id="titre-inscription">{t.titre}</h2>
      {contenu}
    </section>
  );

  if (!inscriptionsOuvertes(a, maintenant.date)) {
    const termine = a.inscription_avant && maintenant.date > a.inscription_avant;
    return encadre(<p>{termine ? t.fermeDate : t.ferme}</p>);
  }

  // Séances ouvertes : à venir, non annulées, pas encore commencées.
  const futures = seances(a).filter((s) => !s.annulee && (s.date > maintenant.date || (s.date === maintenant.date && s.heureDebut > maintenant.heure)));
  const parSeance = a.inscription_mode === "seance";
  if (!futures.length) return encadre(<p>{t.fermeDate}</p>);
  const options = parSeance
    ? futures.slice(0, 40).map((s) => {
        const n = placesRestantes(a, s.dateOrigine) ?? 0;
        return { s, n, possible: n > 0 || a.liste_attente };
      })
    : [];
  const restantCycle = parSeance ? null : placesRestantes(a);
  const completCycle = restantCycle === 0;
  if ((parSeance && !options.some((o) => o.possible)) || (completCycle && !a.liste_attente)) return encadre(<p>{t.complet}</p>);

  if (etat.statut === "ok" && nouvelle === 0) {
    return (
      <div className="form-message form-message-ok pl-inscrire" role="status">
        <h2>{etat.resultat === "inscrit" ? t.okTitre : t.attenteTitre}</h2>
        <p>{etat.resultat === "inscrit" ? t.ok(a.titre[lang], etat.quand) : t.attente(a.titre[lang], etat.quand)}</p>
        <p>{etat.email ? t.okEmail : t.okSansEmail}</p>
        <button type="button" className="bouton bouton-contour" onClick={() => setNouvelle((n) => n + 1)}>{t.autre}</button>
      </div>
    );
  }
  if (etat.statut === "demo") {
    return (
      <div className="form-message form-message-demo pl-inscrire" role="status">
        <h2>{demo ? t.demoVisiteTitre : t.demoTitre}</h2>
        <p>{demo ? t.demoVisite : t.demo}</p>
      </div>
    );
  }

  const erreurs = etat.statut === "invalide" ? etat.erreurs : {};
  const valeurs = etat.statut === "invalide" || etat.statut === "refus" ? etat.valeurs ?? {} : {};
  const msg = (c: ChampInscription) => erreurs[c] && erreurs[c] !== "consentement"
    ? <span className="form-erreur" id={`err-i-${c}`}>{t.erreurs[erreurs[c] as keyof typeof t.erreurs]}</span> : null;
  const aria = (c: ChampInscription) => erreurs[c] ? { "aria-invalid": true as const, "aria-describedby": `err-i-${c}` } : {};
  const requis = <span className="form-requis"> ({t.obligatoire})</span>;
  const refus = etat.statut === "refus" ? {
    complet: t.erreurComplet, ferme: t.erreurFerme, doublon: t.erreurDoublon, trop: t.erreurTrop, erreur: t.erreurEnvoi,
  }[etat.raison] : null;

  return (
    <form key={nouvelle} action={(f) => { setNouvelle(0); action(f); }} className="formulaire pl-inscrire" noValidate aria-labelledby="titre-inscription">
      <h2 id="titre-inscription">{t.titre}</h2>
      <p>{t.intro}</p>
      {completCycle && a.liste_attente && <p className="pl-inscrire-attente">{t.completAttente}</p>}
      {etat.statut === "invalide" && <p className="form-alerte" role="alert">{t.erreurChamps}</p>}
      {refus && nouvelle === 0 && (
        <div className="form-alerte" role="alert"><strong>{t.erreurTitre}</strong><p>{refus}</p></div>
      )}

      <div className="form-piege" aria-hidden="true">
        <label>Site web<input type="text" name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>
      <input type="hidden" name="debut" value={String(debut)} readOnly />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="activite" value={a.id} />
      <input type="hidden" name="mode" value={a.inscription_mode} />

      {parSeance && (
        <label className="form-champ">
          <span>{t.choisirSeance}{requis}</span>
          {/* « key » : la séance choisie est remise après une erreur (une liste ne reprend pas seule sa valeur) */}
          <select key={`seance-${etat.statut}-${valeurs.seance ?? ""}`} name="seance" required defaultValue={valeurs.seance ?? ""} {...aria("seance")}>
            <option value="" disabled>—</option>
            {options.map(({ s, n, possible }) => (
              <option key={s.dateOrigine} value={s.dateOrigine} disabled={!possible}>
                {formatDate(s.date, lang, { weekday: "long", day: "numeric", month: "long" })} · {formatHeure(s.heureDebut, lang)}
                {" — "}{n > 0 ? t.restantes(n) : a.liste_attente ? t.seanceAttente : t.seanceComplete}
              </option>
            ))}
          </select>
          {msg("seance")}
        </label>
      )}

      <div className="form-grille">
        <label className="form-champ">
          <span>{t.prenom}{requis}</span>
          <input name="prenom" required autoComplete="given-name" maxLength={120} defaultValue={valeurs.prenom} {...aria("prenom")} />
          {msg("prenom")}
        </label>
        <label className="form-champ">
          <span>{t.nom}{requis}</span>
          <input name="nom" required autoComplete="family-name" maxLength={120} defaultValue={valeurs.nom} {...aria("nom")} />
          {msg("nom")}
        </label>
      </div>
      <small className="form-aide">{t.aideNom}</small>
      <div className="form-grille">
        <label className="form-champ">
          <span>{t.telephone}{requis}</span>
          <small className="form-aide">{t.aideTelephone}</small>
          <input type="tel" name="telephone" required autoComplete="tel" maxLength={30} defaultValue={valeurs.telephone} {...aria("telephone")} />
          {msg("telephone")}
        </label>
        <label className="form-champ">
          <span>{t.email}</span>
          <small className="form-aide">{t.aideEmail}</small>
          <input type="email" name="email" autoComplete="email" maxLength={200} defaultValue={valeurs.email} {...aria("email")} />
          {msg("email")}
        </label>
      </div>

      <div className="form-rgpd">
        <strong>{t.rgpdTitre}</strong>
        <p>{t.rgpd}</p>
        <p><Link href={href(lang, "/confidentialite")}>{t.rgpdLien}</Link></p>
      </div>

      <label className="form-case">
        <input type="checkbox" name="consentement" value="oui" required {...aria("consentement")} />
        <span>{t.consentement}{requis}</span>
      </label>
      {erreurs.consentement && <span className="form-erreur" id="err-i-consentement">{t.erreurConsentement}</span>}

      <button type="submit" className="bouton bouton-plein" disabled={enCours}>
        {enCours ? t.envoi : completCycle ? t.envoyerAttente : t.envoyer}
      </button>
    </form>
  );
}
