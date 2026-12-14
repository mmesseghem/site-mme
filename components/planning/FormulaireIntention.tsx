"use client";
// « Je compte venir » (0014) : le public signale, sans obligation, qu'il compte venir à une séance.
// Enregistrement : app/actions/intention.ts. Prénom + contact facultatif, case d'accord, anti-spam.
import Link from "next/link";
import { useActionState, useState } from "react";
import { signalerVenue, type ChampIntention, type EtatIntention } from "@/app/actions/intention";
import { textesIntention } from "@/content/intentions";
import { href, type Locale } from "@/lib/i18n";
import { formatDate, formatHeure, seances, type Activite } from "@/lib/planning";
import { useMaintenant } from "./useMaintenant";

const initial: EtatIntention = { statut: "initial" };

export default function FormulaireIntention({ a, lang }: { a: Activite; lang: Locale }) {
  const t = textesIntention[lang];
  const [etat, action, enCours] = useActionState(signalerVenue, initial);
  const [nouvelle, setNouvelle] = useState(0);
  const [debut] = useState(() => Date.now());
  const maintenant = useMaintenant();
  if (!a.intention_venue || a.inscription_en_ligne || !maintenant) return null;

  const futures = seances(a).filter((s) => !s.annulee && (s.date > maintenant.date || (s.date === maintenant.date && s.heureDebut > maintenant.heure))).slice(0, 20);
  if (!futures.length) return null;

  if (etat.statut === "ok" && nouvelle === 0) {
    return (
      <div className="form-message form-message-ok pl-inscrire" role="status">
        <h2>{t.okTitre}</h2>
        <p>{t.ok(etat.quand)}</p>
        <button type="button" className="bouton bouton-contour" onClick={() => setNouvelle((n) => n + 1)}>{t.autre}</button>
      </div>
    );
  }
  if (etat.statut === "demo") {
    return <div className="form-message form-message-demo pl-inscrire" role="status"><p>{t.demo}</p></div>;
  }

  const erreurs = etat.statut === "invalide" ? etat.erreurs : {};
  const valeurs = etat.statut === "invalide" || etat.statut === "refus" ? etat.valeurs ?? {} : {};
  const msg = (c: ChampIntention) => erreurs[c] && c !== "consentement"
    ? <span className="form-erreur" id={`err-v-${c}`}>{t.erreurs[erreurs[c]!]}</span> : null;
  const aria = (c: ChampIntention) => erreurs[c] ? { "aria-invalid": true as const, "aria-describedby": `err-v-${c}` } : {};
  const requis = <span className="form-requis"> ({t.obligatoire})</span>;
  const refus = etat.statut === "refus" ? { trop: t.erreurTrop, ferme: t.erreurFerme, erreur: t.erreurEnvoi }[etat.raison] : null;

  return (
    <form key={nouvelle} action={(f) => { setNouvelle(0); action(f); }} className="formulaire pl-inscrire" noValidate aria-labelledby="titre-intention">
      <h2 id="titre-intention">{t.titre}</h2>
      <p>{t.intro}</p>
      {refus && nouvelle === 0 && <div className="form-alerte" role="alert"><p>{refus}</p></div>}

      <div className="form-piege" aria-hidden="true">
        <label>Site web<input type="text" name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>
      <input type="hidden" name="debut" value={String(debut)} readOnly />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="activite" value={a.id} />

      <label className="form-champ">
        <span>{t.seance}{requis}</span>
        <select key={`s-${etat.statut}-${valeurs.seance ?? ""}`} name="seance" required defaultValue={valeurs.seance ?? futures[0].dateOrigine} {...aria("seance")}>
          {futures.map((s) => (
            <option key={s.dateOrigine} value={s.dateOrigine}>
              {formatDate(s.date, lang, { weekday: "long", day: "numeric", month: "long" })} · {formatHeure(s.heureDebut, lang)}
            </option>
          ))}
        </select>
        {msg("seance")}
      </label>
      <div className="form-grille">
        <label className="form-champ">
          <span>{t.prenom}{requis}</span>
          <input name="prenom" required autoComplete="given-name" maxLength={60} defaultValue={valeurs.prenom} {...aria("prenom")} />
          {msg("prenom")}
        </label>
        <label className="form-champ">
          <span>{t.contact}</span>
          <small className="form-aide">{t.aideContact}</small>
          <input name="contact" autoComplete="tel" maxLength={120} defaultValue={valeurs.contact} {...aria("contact")} />
          {msg("contact")}
        </label>
      </div>
      <div className="form-rgpd">
        <p>{t.rgpd} <Link href={href(lang, "/confidentialite")}>{t.rgpdLien}</Link></p>
      </div>
      <label className="form-case">
        <input type="checkbox" name="consentement" value="oui" required {...aria("consentement")} />
        <span>{t.consentement}{requis}</span>
      </label>
      {erreurs.consentement && <span className="form-erreur" id="err-v-consentement">{t.erreurs.consentement}</span>}
      <button type="submit" className="bouton bouton-plein" disabled={enCours}>{enCours ? t.envoi : t.envoyer}</button>
    </form>
  );
}
