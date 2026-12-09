"use client";
// Fenêtres d'annonce : liste (affichée maintenant / programmée / brouillon / terminée) et éditeur.
// Éditeur épuré : titre, texte, dates ; bouton, lien, pages et « festif » en réglages simples.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Confettis from "@/components/Confettis";
import { etatBandeau, type EtatBandeau } from "@/lib/bandeau";
import {
  MAX_BOUTON, MAX_TEXTE, MAX_TITRE, libellesBouton, libellesPages, type BoutonPopup, type PagesPopup, type Popup,
} from "@/lib/popup";
import { enregistrerPopup, retirerPopup, supprimerPopup, traduirePopup } from "../../popup-actions";

const libellesEtat: Record<EtatBandeau, { texte: string; fond: string; couleur: string }> = {
  affiche: { texte: "En cours", fond: "var(--fond-vert)", couleur: "var(--vert-texte)" },
  programme: { texte: "Programmée", fond: "#e6eef8", couleur: "#1f4e79" },
  brouillon: { texte: "Brouillon", fond: "#f1efe8", couleur: "#444441" },
  termine: { texte: "Terminée", fond: "#f1efe8", couleur: "#5e5f62" },
};
const ordreEtat: EtatBandeau[] = ["affiche", "programme", "brouillon", "termine"];

const pad = (n: number) => String(n).padStart(2, "0");
function versChamp(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const depuisChamp = (v: string) => (v ? new Date(v).toISOString() : "");
const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-BE", { timeZone: "Europe/Brussels", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const vide = () => ({ fr: "", nl: "", en: "" });

function nouvelle(): Popup {
  const debut = new Date();
  debut.setSeconds(0, 0);
  const fin = new Date(debut.getTime() + 21 * 86_400_000);
  fin.setHours(19, 0, 0, 0);
  return { id: "", titre: vide(), texte: vide(), bouton: "aucun", bouton_texte: vide(), lien: null, festif: false, pages: "accueil", debut: debut.toISOString(), fin: fin.toISOString(), publie: false };
}

/** Modèle prêt à l'emploi pour le lancement du site (textes FR/NL/EN à relire). */
function modeleLancement(): Popup {
  return {
    ...nouvelle(),
    titre: { fr: "Notre nouveau site est arrivé !", nl: "Onze nieuwe website is er!", en: "Our new website is here!" },
    texte: {
      fr: "Plus clair, en trois langues, avec des nouveautés : le planning des activités, l'inscription en ligne, la petite enfance réunie sur une page… Envie d'une visite guidée ?",
      nl: "Overzichtelijker, in drie talen, met nieuwe functies: de activiteitenplanning, online inschrijven, het aanbod voor jonge kinderen op één pagina… Zin in een rondleiding?",
      en: "Clearer, in three languages, with new features: the activity schedule, online registration, early childhood on one page… Fancy a guided tour?",
    },
    bouton: "visite", festif: true, pages: "accueil",
  };
}

export default function GestionPopups({ popups, lectureSeule }: { popups: Popup[]; lectureSeule: boolean }) {
  const [edition, setEdition] = useState<Popup | null>(null);
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const [enCours, demarrer] = useTransition();
  const [maintenant] = useState(() => Date.now());
  const router = useRouter();

  const tries = [...popups].sort((a, b) => ordreEtat.indexOf(etatBandeau(a, maintenant)) - ordreEtat.indexOf(etatBandeau(b, maintenant)));
  const retirer = (id: string) => demarrer(async () => { const r = await retirerPopup(id); setMessage(r); if (r.ok) router.refresh(); });
  const supprimer = (id: string) => demarrer(async () => {
    if (!window.confirm("Supprimer définitivement cette fenêtre ?")) return;
    const r = await supprimerPopup(id); setMessage(r); if (r.ok) router.refresh();
  });

  return (
    <>
      {message.ok && <p className="admin-message" role="status">{message.ok}</p>}
      {message.erreur && <p className="admin-erreur" role="alert">{message.erreur}</p>}

      {!edition && (
        <>
          <div className="admin-liste">
            {tries.length === 0 && <div className="admin-ligne"><span className="admin-aide">Aucune fenêtre pour l&apos;instant.</span></div>}
            {tries.map((p) => {
              const etat = etatBandeau(p, maintenant);
              const e = libellesEtat[etat];
              return (
                <div key={p.id} className="admin-ligne">
                  <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: "1 1 320px" }}>
                    <span>{p.festif ? "🎉 " : ""}{p.titre.fr || "…"}</span>
                    <span className="admin-petit">
                      <span style={{ padding: "2px 8px", borderRadius: 999, background: e.fond, color: e.couleur, fontWeight: 600, marginRight: 8 }}>{e.texte}</span>
                      du {formatDate(p.debut)} au {formatDate(p.fin)} · {p.pages === "toutes" ? "toutes les pages" : "accueil"}
                    </span>
                  </span>
                  {!lectureSeule && (
                    <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" className="admin-bouton-contour" onClick={() => { setEdition(p); setMessage({}); }}>Modifier</button>
                      {p.publie && etat !== "termine" && (
                        <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => retirer(p.id)}>Retirer du site</button>
                      )}
                      <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => supprimer(p.id)}>Supprimer</button>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {!lectureSeule && (
            <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="admin-bouton-contour" style={{ borderStyle: "dashed" }} onClick={() => { setEdition(nouvelle()); setMessage({}); }}>
                + Nouvelle fenêtre
              </button>
              <button type="button" className="admin-bouton-contour" style={{ borderStyle: "dashed" }} onClick={() => { setEdition(modeleLancement()); setMessage({}); }}>
                🎉 Modèle « lancement du site »
              </button>
            </span>
          )}
        </>
      )}

      {edition && (
        <Editeur initial={edition} onFini={(r) => { setMessage(r); if (r.ok) { setEdition(null); router.refresh(); } }} onAnnuler={() => setEdition(null)} />
      )}
    </>
  );
}

function Editeur({ initial, onFini, onAnnuler }: { initial: Popup; onFini: (r: { ok?: string; erreur?: string }) => void; onAnnuler: () => void }) {
  const [p, setP] = useState<Popup>(initial);
  const [fete, setFete] = useState(0);
  const [info, setInfo] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  const sauver = (publier: boolean) => demarrer(async () => {
    const r = await enregistrerPopup({ ...p, id: p.id || undefined }, publier);
    if (r.erreur) setInfo(r.erreur);
    else onFini(r);
  });
  const traduire = () => demarrer(async () => {
    setInfo(null);
    const r = await traduirePopup([p.titre.fr, p.texte.fr, p.bouton === "lien" ? p.bouton_texte.fr : ""]);
    if (r.erreur || !r.nl || !r.en) return setInfo(r.erreur ?? "Traduction impossible.");
    const [nl, en] = [r.nl, r.en];
    setP((x) => ({
      ...x,
      titre: { ...x.titre, nl: nl[0], en: en[0] },
      texte: { ...x.texte, nl: nl[1], en: en[1] },
      bouton_texte: { ...x.bouton_texte, nl: nl[2], en: en[2] },
    }));
  });
  const champ = (cle: "titre" | "texte" | "bouton_texte", l: "fr" | "nl" | "en", max: number, lignes = false) => (
    lignes
      ? <textarea rows={3} maxLength={max} value={p[cle][l]} onChange={(e) => setP({ ...p, [cle]: { ...p[cle], [l]: e.target.value } })} />
      : <input maxLength={max} value={p[cle][l]} onChange={(e) => setP({ ...p, [cle]: { ...p[cle], [l]: e.target.value } })} />
  );

  return (
    <div style={{ border: "1px solid var(--bordure)", borderRadius: 16, padding: 18, background: "var(--blanc)", display: "flex", flexDirection: "column", gap: 14, maxWidth: 720 }}>
      <strong style={{ fontFamily: "var(--titres)", fontSize: 18 }}>{p.id ? "Modifier la fenêtre" : "Nouvelle fenêtre"}</strong>

      <label>Titre (FR){champ("titre", "fr", MAX_TITRE)}</label>
      <label>Texte (FR, facultatif){champ("texte", "fr", MAX_TEXTE, true)}
        <span className="admin-petit">{p.texte.fr.length} / {MAX_TEXTE} caractères.</span>
      </label>

      <fieldset style={{ border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <legend style={{ fontWeight: 600, marginBottom: 6 }}>Bouton principal</legend>
        {(Object.keys(libellesBouton) as BoutonPopup[]).map((b) => (
          <label key={b} style={{ flexDirection: "row", alignItems: "center", gap: 8, fontWeight: 400 }}>
            <input type="radio" name="bouton" checked={p.bouton === b} onChange={() => setP({ ...p, bouton: b })} /> {libellesBouton[b]}
          </label>
        ))}
      </fieldset>
      {p.bouton === "lien" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          <label>Texte du bouton (FR){champ("bouton_texte", "fr", MAX_BOUTON)}</label>
          <label>Lien
            <input value={p.lien ?? ""} maxLength={500} placeholder="/fr/actions/planning ou https://…" onChange={(e) => setP({ ...p, lien: e.target.value })} />
          </label>
        </div>
      )}

      <button type="button" className="admin-lien-plus" disabled={enCours || !p.titre.fr.trim()} onClick={traduire}>
        ↻ Traduire en néerlandais et en anglais (à relire)
      </button>
      {(["nl", "en"] as const).map((l) => (
        <div key={l} style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 12, borderLeft: "3px solid var(--bordure)" }}>
          <label>Titre ({l.toUpperCase()}){champ("titre", l, MAX_TITRE)}</label>
          <label>Texte ({l.toUpperCase()}){champ("texte", l, MAX_TEXTE, true)}</label>
          {p.bouton === "lien" && <label>Texte du bouton ({l.toUpperCase()}){champ("bouton_texte", l, MAX_BOUTON)}</label>}
        </div>
      ))}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
        <label>Afficher à partir du
          <input type="datetime-local" value={versChamp(p.debut)} onChange={(e) => e.target.value && setP({ ...p, debut: depuisChamp(e.target.value) })} />
        </label>
        <label>Jusqu&apos;au
          <input type="datetime-local" value={versChamp(p.fin)} onChange={(e) => e.target.value && setP({ ...p, fin: depuisChamp(e.target.value) })} />
        </label>
      </div>

      <fieldset style={{ border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <legend style={{ fontWeight: 600, marginBottom: 6 }}>Où ?</legend>
        {(Object.keys(libellesPages) as PagesPopup[]).map((x) => (
          <label key={x} style={{ flexDirection: "row", alignItems: "center", gap: 8, fontWeight: 400 }}>
            <input type="radio" name="pages" checked={p.pages === x} onChange={() => setP({ ...p, pages: x })} /> {libellesPages[x]}
          </label>
        ))}
      </fieldset>

      <label style={{ flexDirection: "row", alignItems: "flex-start", gap: 8, fontWeight: 400 }}>
        <input type="checkbox" checked={p.festif} onChange={(e) => setP({ ...p, festif: e.target.checked })} />
        <span><strong>Festif</strong> : confettis et serpentins aux couleurs de la MME (≈ 3 secondes) à l&apos;ouverture.</span>
      </label>
      <p className="admin-petit" style={{ margin: 0 }}>
        Chaque visiteur ne voit la fenêtre qu&apos;une fois (son navigateur s&apos;en souvient). Elle ne s&apos;ouvre jamais sur le formulaire de médicaments.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontWeight: 600 }}>Aperçu {p.festif && <button type="button" className="admin-lien-plus" style={{ display: "inline", marginLeft: 8 }} onClick={() => setFete((n) => n + 1)}>🎉 voir les confettis</button>}</span>
        {fete > 0 && p.festif && <Confettis key={fete} declencheur={fete} />}
        <div style={{ background: "rgba(42,26,27,.62)", borderRadius: 12, padding: 20, display: "grid", placeItems: "center" }}>
          <div className={`annonce-boite${p.festif ? " annonce-boite--fete" : ""}`} style={{ animation: "none" }}>
            <h2>{p.titre.fr || "…"}</h2>
            {p.texte.fr && <p>{p.texte.fr}</p>}
            <div className="visite-boutons">
              <span className="visite-secondaire" style={{ padding: "10px 18px", borderRadius: 999, fontWeight: 600 }}>{p.bouton === "visite" ? "Découvrir le site" : "Fermer"}</span>
              {p.bouton === "visite" && <span className="visite-principal" style={{ padding: "10px 18px", borderRadius: 999, fontWeight: 600 }}>Faire la visite guidée</span>}
              {p.bouton === "lien" && <span className="visite-principal" style={{ padding: "10px 18px", borderRadius: 999, fontWeight: 600 }}>{p.bouton_texte.fr || "…"}</span>}
            </div>
          </div>
        </div>
      </div>

      {info && <p className="admin-erreur" role="alert" style={{ margin: 0 }}>{info}</p>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="admin-bouton" disabled={enCours} onClick={() => sauver(true)}>{initial.publie ? "Enregistrer (reste publiée)" : "Publier"}</button>
        <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => sauver(false)}>{initial.publie ? "Repasser en brouillon" : "Enregistrer comme brouillon"}</button>
        <button type="button" className="admin-bouton-contour" onClick={onAnnuler}>Annuler</button>
      </div>
    </div>
  );
}
