"use client";
// Formulaire de la page du lien : (1) nom affiché, avec aperçu immédiat ; (2) photo : case « J'ai lu » puis J'accepte / Je refuse.
// Les deux réponses sont indépendantes : refuser la photo enregistre quand même le nom.
import Image from "next/image";
import { useState } from "react";
import { repondreAccord, retirerAccord, type ReponseAccord } from "@/app/actions/accord";
import { initiales } from "@/lib/equipe";
import { textesAccord } from "@/lib/equipe-accord";
import type { Locale } from "@/lib/i18n";

export type DemandeLue = {
  nom: string;
  photo: string | null;
  photoAChange: boolean;
  expiree: boolean;
  remplacee: boolean;
  reponse: { nom: string; photo: "acceptee" | "refusee" | null } | null;
  retire: boolean;
};

export default function FormulaireAccord({ lang, jeton, demande }: { lang: Locale; jeton: string; demande: DemandeLue }) {
  const t = textesAccord[lang];
  const [nom, setNom] = useState(demande.nom);
  const [lu, setLu] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [reponse, setReponse] = useState(demande.reponse);
  const [retire, setRetire] = useState(demande.retire);
  const peutRepondre = !demande.expiree && !demande.remplacee;
  const photo = demande.photo && !demande.photoAChange ? demande.photo : null;
  const nomPropre = nom.trim();
  const accepte = reponse?.photo === "acceptee" && !retire;

  const messages: Record<ReponseAccord["etat"], string> = {
    ok: t.merci,
    introuvable: t.introuvable,
    remplacee: t.remplacee,
    expiree: t.expiree,
    nom: t.nomInvalide,
    photo_changee: t.photoChangee,
    erreur: t.erreur,
  };

  async function repondre(photoAcceptee: boolean) {
    if (!nomPropre || nomPropre.length > 60) return setMessage(t.nomInvalide);
    setEnvoi(true);
    const r = await repondreAccord(jeton, nomPropre, photoAcceptee);
    setEnvoi(false);
    setMessage(messages[r.etat]);
    if (r.etat === "ok") {
      setReponse({ nom: nomPropre, photo: photo ? (photoAcceptee ? "acceptee" : "refusee") : null });
      setRetire(false);
    }
  }

  async function retirer() {
    setEnvoi(true);
    const r = await retirerAccord(jeton);
    setEnvoi(false);
    if (r.etat === "ok") {
      setRetire(true);
      setReponse((x) => (x ? { ...x, photo: "refusee" } : x));
      setMessage(t.retire);
    } else setMessage(messages[r.etat]);
  }

  return (
    <div className="accord-bloc">
      <h1 className="titre-page">{t.titre}</h1>
      {!peutRepondre ? (
        <div className="encadre"><p>{demande.remplacee ? t.remplacee : t.expiree}</p></div>
      ) : (
        <p className="page-soustitre">{t.intro}</p>
      )}
      {reponse && peutRepondre && <p className="accord-etat">{t.reponseActuelle(reponse.photo === null ? null : accepte, reponse.nom)}</p>}
      {message && <p className="accord-message" role="status">{message}</p>}

      {peutRepondre && (
        <>
          <h2>{t.questionNom}</h2>
          <div className="accord-nom">
            <label>
              
              <input type="text" aria-label={t.questionNom} value={nom} maxLength={60} onChange={(e) => setNom(e.target.value)} disabled={envoi} autoComplete="off" />
            </label>
            <p className="accord-aide">{t.aideNom}</p>
          </div>
          <div className="accord-apercu" aria-label={t.apercu}>
            <span className="accord-apercu-titre">{t.apercu}</span>
            {photo ? (
              <Image src={photo} alt="" width={240} height={240} className="accord-photo" />
            ) : (
              <span className="accord-photo accord-initiales" aria-hidden="true">{initiales(nomPropre || "?")}</span>
            )}
            <span className="portrait-nom">{nomPropre || "…"}</span>
          </div>

          <h2>{t.questionPhoto}</h2>
          {photo ? (
            <>
              <p className="accord-texte">{t.texteAccord}</p>
              <label className="accord-case">
                <input type="checkbox" checked={lu} onChange={(e) => setLu(e.target.checked)} disabled={envoi} /> {t.caseLue}
              </label>
              <div className="accord-boutons">
                <button type="button" className="bouton bouton-plein" disabled={envoi || !lu || !nomPropre} onClick={() => repondre(true)}>{t.accepter}</button>
                <button type="button" className="bouton bouton-contour" disabled={envoi || !nomPropre} onClick={() => repondre(false)}>{t.refuser}</button>
              </div>
            </>
          ) : (
            <>
              <p>{demande.photoAChange ? t.photoChangee : t.sansPhoto}</p>
              <div className="accord-boutons">
                <button type="button" className="bouton bouton-plein" disabled={envoi || !nomPropre} onClick={() => repondre(false)}>{t.enregistrer}</button>
              </div>
            </>
          )}
        </>
      )}

      <p className="accord-donnees">{t.donnees}</p>

      {(accepte || !peutRepondre) && !retire && (
        <p className="accord-retrait">
          <button type="button" className="bouton bouton-contour" disabled={envoi} onClick={retirer}>{t.retirer}</button>
        </p>
      )}
    </div>
  );
}
