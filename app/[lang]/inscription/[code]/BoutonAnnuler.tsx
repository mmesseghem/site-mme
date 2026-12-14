"use client";
import { useActionState } from "react";
import { annulerParLien, type EtatAnnulation } from "@/app/actions/inscription";
import { textesInscription } from "@/content/inscriptions";
import type { Locale } from "@/lib/i18n";

export default function BoutonAnnuler({ code, lang }: { code: string; lang: Locale }) {
  const t = textesInscription[lang];
  const [etat, action, enCours] = useActionState<EtatAnnulation, FormData>(annulerParLien, { statut: "initial" });
  if (etat.statut === "ok") return <p className="form-message form-message-ok" role="status">{t.annulOk}</p>;
  if (etat.statut === "deja") return <p role="status">{t.annulDeja}</p>;
  if (etat.statut === "inconnu") return <p role="status">{t.annulInconnu}</p>;
  return (
    <form action={action}>
      <input type="hidden" name="code" value={code} />
      {etat.statut === "erreur" && <p className="form-alerte" role="alert">{t.erreurEnvoi}</p>}
      <button type="submit" className="bouton bouton-plein" disabled={enCours}>{enCours ? t.annulEnCours : t.annulBouton}</button>
    </form>
  );
}
