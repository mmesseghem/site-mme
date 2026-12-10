"use client";
// Formulaire d'inscription à la newsletter (page Newsletter). Envoi et double confirmation : app/actions/newsletter-inscription.ts.
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { demanderInscription, type EtatInscription } from "@/app/actions/newsletter-inscription";
import { nomsLanguesInscription, textesInscription } from "@/content/newsletter-inscription";
import { href, type Locale } from "@/lib/i18n";

const initial: EtatInscription = { statut: "initial" };

export default function FormulaireNewsletter({ lang }: { lang: Locale }) {
  const t = textesInscription[lang];
  const [etat, action, enCours] = useActionState(demanderInscription, initial);
  const debut = useRef<HTMLInputElement>(null);
  const ouverture = useRef(0);
  useEffect(() => {
    if (!ouverture.current) ouverture.current = Date.now();
    if (debut.current && !debut.current.value) debut.current.value = String(ouverture.current);
  });

  if (etat.statut === "envoye" || etat.statut === "demo") {
    const demo = etat.statut === "demo";
    return (
      <div className={`form-message ${demo ? "form-message-demo" : "form-message-ok"}`} role="status">
        <h2>{demo ? t.titre : t.merciTitre}</h2>
        <p>{demo ? t.demo : t.merci}</p>
      </div>
    );
  }

  const erreurs = etat.statut === "invalide" ? etat.erreurs : {};
  const requis = <span className="form-requis"> ({t.obligatoire})</span>;

  return (
    <form action={action} className="formulaire" id="inscription" noValidate>
      <h2>{t.titre}</h2>
      <p style={{ margin: 0 }}>{t.intro}</p>
      <p className="form-aide" style={{ margin: 0 }}>{t.changerLangue}</p>
      {(etat.statut === "erreur" || etat.statut === "trop") && (
        <p className="form-alerte" role="alert">{etat.statut === "trop" ? t.erreurTrop : t.erreurEnvoi}</p>
      )}

      <div className="form-piege" aria-hidden="true">
        <label>
          Site web
          <input type="text" name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input type="hidden" name="debut" ref={debut} defaultValue="" />
      <input type="hidden" name="lang" value={lang} />

      <div className="form-grille">
        <label className="form-champ">
          <span>{t.email}{requis}</span>
          <input type="email" name="email" required autoComplete="email" maxLength={120}
            defaultValue={etat.statut === "invalide" ? etat.email : ""}
            {...(erreurs.email ? { "aria-invalid": true, "aria-describedby": "err-nl-email" } : {})} />
          {erreurs.email && <span className="form-erreur" id="err-nl-email">{t.erreurEmail}</span>}
        </label>
        <label className="form-champ">
          <span>{t.langue}</span>
          <select name="langue" defaultValue={lang}>
            {(["fr", "nl", "en"] as Locale[]).map((l) => <option key={l} value={l}>{nomsLanguesInscription[l]}</option>)}
          </select>
        </label>
      </div>

      <label className="form-case">
        <input type="checkbox" name="consentement" value="oui" required
          {...(erreurs.consentement ? { "aria-invalid": true, "aria-describedby": "err-nl-accord" } : {})} />
        <span>{t.consentement}{requis} <Link href={href(lang, "/confidentialite")}>{t.politique}</Link></span>
      </label>
      {erreurs.consentement && <span className="form-erreur" id="err-nl-accord">{t.erreurConsentement}</span>}

      <button type="submit" className="bouton bouton-plein" disabled={enCours}>{enCours ? t.envoi : t.envoyer}</button>
    </form>
  );
}
