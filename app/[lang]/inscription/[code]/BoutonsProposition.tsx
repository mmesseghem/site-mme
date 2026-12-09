"use client";
// Place proposée depuis la liste d'attente : la confirmer ou la refuser.
import { useActionState } from "react";
import { annulerParLien, confirmerParLien, type EtatAnnulation } from "@/app/actions/inscription";
import { textesInscription } from "@/content/inscriptions";
import type { Locale } from "@/lib/i18n";

export default function BoutonsProposition({ code, lang }: { code: string; lang: Locale }) {
  const t = textesInscription[lang];
  const [confirmation, confirmer, enConfirmation] = useActionState<EtatAnnulation, FormData>(confirmerParLien, { statut: "initial" });
  const [refus, refuser, enRefus] = useActionState<EtatAnnulation, FormData>(annulerParLien, { statut: "initial" });
  if (confirmation.statut === "confirme") return <p className="form-message form-message-ok" role="status">{t.propOk}</p>;
  if (confirmation.statut === "expiree") return <p role="status">{t.propExpiree}</p>;
  if (refus.statut === "ok" || refus.statut === "deja") return <p className="form-message form-message-ok" role="status">{t.annulOk}</p>;
  const occupe = enConfirmation || enRefus;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      {(confirmation.statut === "erreur" || refus.statut === "erreur" || confirmation.statut === "inconnu") && (
        <p className="form-alerte" role="alert" style={{ width: "100%" }}>{t.erreurEnvoi}</p>
      )}
      <form action={confirmer}>
        <input type="hidden" name="code" value={code} />
        <button type="submit" className="bouton bouton-plein" disabled={occupe}>{enConfirmation ? t.propEnCours : t.propConfirmer}</button>
      </form>
      <form action={refuser}>
        <input type="hidden" name="code" value={code} />
        <button type="submit" className="bouton bouton-contour" disabled={occupe}>{enRefus ? t.propEnCours : t.propRefuser}</button>
      </form>
    </div>
  );
}
