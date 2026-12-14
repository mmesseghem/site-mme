"use client";
import { useActionState } from "react";
import { confirmerInscription, type EtatConfirmation } from "@/app/actions/newsletter-inscription";
import { textesInscription } from "@/content/newsletter-inscription";
import type { Locale } from "@/lib/i18n";

const initial: EtatConfirmation = { statut: "initial" };

export default function BoutonConfirmer({ jeton, lang }: { jeton: string; lang: Locale }) {
  const t = textesInscription[lang];
  const [etat, action, enCours] = useActionState(confirmerInscription, initial);
  if (etat.statut === "ok") return <p className="form-message form-message-ok" role="status">{t.confOk}</p>;
  return (
    <form action={action}>
      <input type="hidden" name="j" value={jeton} />
      {etat.statut !== "initial" && (
        <p className="form-alerte" role="alert">
          {etat.statut === "expire" ? t.confExpire : etat.statut === "invalide" ? t.confInvalide : t.confErreur}
        </p>
      )}
      <button type="submit" className="bouton bouton-plein" disabled={enCours}>{t.confBouton}</button>
    </form>
  );
}
