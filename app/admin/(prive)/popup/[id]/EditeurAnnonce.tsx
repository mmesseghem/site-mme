"use client";
// Éditeur d'une annonce : un petit article en blocs (comme la newsletter), en trois langues,
// avec à droite les réglages de publication (quand, où, bouton principal, festif).
// Principe de l'espace d'administration : n'afficher que l'utile ; les réglages facultatifs se déplient.
import { useState, useTransition } from "react";
import Confettis from "@/components/Confettis";
import { FenetreAnnonce } from "@/components/PopupAnnonce";
import type { Locale } from "@/lib/i18n";
import { etatBandeau } from "@/lib/bandeau";
import {
  langues, languesManquantes, TEXTE_BLOC_MAX, libellesBlocs, photosManquantes, texteFacultatif, textesVides, type Bloc, type Textes, type TypeBloc,
} from "@/lib/newsletter";
import {
  MAX_BOUTON, MAX_TITRE, boutonParDefaut, libellesBouton, libellesPages, pagesPopup, versPublic, type BoutonPopup, type PagePopup, type Popup,
} from "@/lib/popup";
import { proposerTraduction } from "../../../newsletter-actions";
import { enregistrerAnnonce, remontrerAnnonce, supprimerAnnonce } from "../../../popup-actions";
import BlocPhotos from "../../newsletter/[id]/BlocPhotos";

const nomsLangues: Record<Locale, string> = { fr: "Français", nl: "Nederlands", en: "English" };
const pad = (n: number) => String(n).padStart(2, "0");
function versChamp(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const depuisChamp = (v: string) => (v ? new Date(v).toISOString() : "");
const textesApercu = { fermer: "Fermer", fermerCroix: "Fermer la fenêtre" };
const libellesEtat = { affiche: "En cours sur le site", programme: "Publiée, programmée", brouillon: "Brouillon", termine: "Terminée" } as const;

type Activite = { id: string; titre: string; dates: string };

export default function EditeurAnnonce({ annonce, activites, lectureSeule }: { annonce: Popup; activites: Activite[]; lectureSeule: boolean }) {
  const [a, setA] = useState<Popup>(annonce);
  const [langue, setLangue] = useState<Locale>("fr");
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const [aRelire, setARelire] = useState<Locale[]>([]);
  const [modifie, setModifie] = useState(false);
  const [libelleOuvert, setLibelleOuvert] = useState(langues.some((l) => annonce.bouton_texte?.[l]?.trim()));
  const [fete, setFete] = useState(0);
  const [enCours, demarrer] = useTransition();
  const [maintenant] = useState(() => Date.now());

  const changer = (m: Partial<Popup>) => { setA((x) => ({ ...x, ...m })); setModifie(true); setMessage({}); };
  const majBloc = (i: number, b: Partial<Bloc>) => changer({ blocs: a.blocs.map((x, j) => (j === i ? { ...x, ...b } : x)) });
  const deplacer = (i: number, d: number) => {
    const ys = [...a.blocs]; const j = i + d; if (j < 0 || j >= ys.length) return;
    [ys[i], ys[j]] = [ys[j], ys[i]]; changer({ blocs: ys });
  };
  const ajouter = (type: TypeBloc) => changer({ blocs: [...a.blocs, {
    id: crypto.randomUUID(), type, textes: textesVides(),
    ...(type === "bouton" ? { lien: "/fr" } : {}),
    ...(type === "photo" ? { photos: [], taille: 100, position: "centre" as const } : {}),
    ...(type === "photo-texte" ? { photos: [], taille: 40, position: "gauche" as const } : {}),
    ...(type === "galerie" ? { photos: [] } : {}),
  }] });
  const basculerPage = (p: PagePopup) => {
    if (p === "toutes") return changer({ pages: a.pages.includes("toutes") ? ["accueil"] : ["toutes"] });
    const sans = a.pages.filter((x) => x !== "toutes");
    const pages = sans.includes(p) ? sans.filter((x) => x !== p) : [...sans, p];
    changer({ pages: pages.length ? pages : ["accueil"] });
  };

  const manquantes = languesManquantes({ titre: a.titre, blocs: a.blocs });
  const sansPhoto = photosManquantes({ blocs: a.blocs });
  const etat = etatBandeau(a, maintenant);

  const action = (publier?: boolean) => demarrer(async () => {
    const r = await enregistrerAnnonce(a.id, a, publier);
    setMessage(r);
    if (r.ok) { setModifie(false); if (publier !== undefined) setA((x) => ({ ...x, publie: publier })); }
  });
  const remontrer = () => demarrer(async () => {
    if (!window.confirm("L'annonce se rouvrira aussi chez tous les visiteurs qui l'ont déjà vue. Continuer ?")) return;
    const r = await remontrerAnnonce(a.id); setMessage(r); if (r.version) setA((x) => ({ ...x, version: r.version! }));
  });
  const traduire = (vers: "nl" | "en") => demarrer(async () => {
    // Le libellé du bouton est traduit avec le reste (ajouté comme un bloc de texte à la fin).
    const avecBouton: Bloc[] = [...a.blocs, { id: "libelle", type: "texte", textes: a.bouton_texte }];
    const r = await proposerTraduction(a.titre, avecBouton, vers);
    if (r.erreur || !r.blocs) { setMessage({ erreur: r.erreur }); return; }
    const libelle = r.blocs[a.blocs.length] ?? "";
    setA((x) => ({
      ...x,
      titre: { ...x.titre, [vers]: r.titre ?? "" },
      bouton_texte: { ...x.bouton_texte, [vers]: x.bouton_texte.fr?.trim() ? libelle : "" },
      blocs: x.blocs.map((b, i) => ({
        ...b,
        textes: { ...b.textes, [vers]: r.blocs![i] ?? "" },
        ...(b.photos ? { photos: b.photos.map((p, k) => ({ ...p, alt: { ...p.alt, [vers]: r.alts?.[i]?.[k] ?? p.alt[vers] } })) } : {}),
      })),
    }));
    setARelire((l) => [...new Set([...l, vers])]); setModifie(true);
    setMessage({ ok: "Traduction proposée : relisez-la, corrigez si besoin, puis enregistrez." });
  });

  const lienPartage = `/fr/annonce/${a.id}`;
  const champTexte = (cle: "titre" | "bouton_texte", max: number) => (
    <input value={a[cle][langue] ?? ""} maxLength={max} disabled={lectureSeule}
      onChange={(e) => changer({ [cle]: { ...a[cle], [langue]: e.target.value } as Textes })} />
  );

  return (
    <>
      <h1>{a.titre.fr || "Nouvelle annonce"} <span className="admin-petit">· {libellesEtat[etat]}</span></h1>
      {lectureSeule && <p className="admin-message">Lecture seule : votre rôle ne permet pas de modifier les annonces.</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {langues.map((l) => (
          <button key={l} type="button" onClick={() => setLangue(l)} className="admin-bouton-contour"
            style={langue === l ? { background: "var(--bordeaux)", color: "var(--blanc)", borderColor: "var(--bordeaux)" } : undefined}>
            {nomsLangues[l]} · {manquantes.includes(l) ? "à compléter" : aRelire.includes(l) ? "à relire" : "prêt"}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
        {/* ---------- Contenu ---------- */}
        <div style={{ flex: "999 1 420px", minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          {langue !== "fr" && !lectureSeule && (
            <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => traduire(langue)}
              style={{ alignSelf: "flex-start", borderColor: "var(--vert)", color: "var(--vert-texte)", background: "var(--fond-vert)" }}>
              Proposer une traduction depuis le français (DeepL)
            </button>
          )}
          {aRelire.includes(langue) && (
            <p className="admin-erreur" style={{ margin: 0 }}>
              Traduction automatique : relisez avant de publier.{" "}
              <button type="button" className="admin-bouton-contour" onClick={() => setARelire((l) => l.filter((x) => x !== langue))}>J&apos;ai relu</button>
            </p>
          )}
          <label>Titre ({langue.toUpperCase()}){champTexte("titre", MAX_TITRE)}</label>
          {a.blocs.map((b, i) => (
            <div key={b.id} style={{ border: "1px solid var(--bordure)", borderRadius: 12, padding: 12, background: "var(--blanc)", display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "space-between" }}>
                <span className="admin-surtitre">{libellesBlocs[b.type].toUpperCase()}</span>
                {!lectureSeule && (
                  <span style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="admin-bouton-contour" aria-label="Monter" onClick={() => deplacer(i, -1)}>↑</button>
                    <button type="button" className="admin-bouton-contour" aria-label="Descendre" onClick={() => deplacer(i, 1)}>↓</button>
                    <button type="button" className="admin-bouton-contour" onClick={() => changer({ blocs: a.blocs.filter((_, j) => j !== i) })}>Retirer</button>
                  </span>
                )}
              </div>
              {b.photos && <BlocPhotos bloc={b} langue={langue} lectureSeule={lectureSeule} onChange={(m) => majBloc(i, m)} />}
              {texteFacultatif(b.type) && <span className="admin-petit">Légende ({langue.toUpperCase()}, facultative)</span>}
              <textarea rows={b.type === "texte" || b.type === "photo-texte" ? 4 : 2} value={b.textes[langue]} disabled={lectureSeule} maxLength={TEXTE_BLOC_MAX}
                aria-label={`${texteFacultatif(b.type) ? "Légende" : libellesBlocs[b.type]} (${langue.toUpperCase()})`}
                onChange={(e) => majBloc(i, { textes: { ...b.textes, [langue]: e.target.value } })} />
              {b.type === "bouton" && (
                <label className="admin-petit">
                  Lien du bouton (page du site, par exemple /fr/actions/planning, ou adresse https://…)
                  <input value={b.lien ?? ""} disabled={lectureSeule} onChange={(e) => majBloc(i, { lien: e.target.value })} />
                </label>
              )}
            </div>
          ))}
          {!lectureSeule && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {(Object.keys(libellesBlocs) as TypeBloc[]).filter((t) => t !== "bouton").map((t) => (
                <button key={t} type="button" className="admin-bouton-contour" style={{ borderStyle: "dashed" }} onClick={() => ajouter(t)}>+ {libellesBlocs[t]}</button>
              ))}
            </div>
          )}
          <p className="admin-petit" style={{ margin: 0 }}>
            Conseil : une annonce se lit en quelques secondes. Un titre clair, deux ou trois phrases, un encadré « à noter », et le bouton principal (à droite).
          </p>
        </div>

        {/* ---------- Réglages ---------- */}
        <aside style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: 14, padding: 18, border: "1px solid var(--bordure)", borderRadius: 16, background: "var(--blanc)" }}>
          {message.ok && <p className="admin-message" role="status" style={{ margin: 0 }}>{message.ok}</p>}
          {message.erreur && <p className="admin-erreur" role="alert" style={{ margin: 0 }}>{message.erreur}</p>}

          <fieldset disabled={lectureSeule} style={{ border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            <legend className="admin-surtitre" style={{ marginBottom: 6 }}>QUAND ?</legend>
            <label>Du
              <input type="datetime-local" value={versChamp(a.debut)} onChange={(e) => e.target.value && changer({ debut: depuisChamp(e.target.value) })} />
            </label>
            <label>Au
              <input type="datetime-local" value={versChamp(a.fin)} onChange={(e) => e.target.value && changer({ fin: depuisChamp(e.target.value) })} />
            </label>
          </fieldset>

          <fieldset disabled={lectureSeule} style={{ border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }}>
            <legend className="admin-surtitre" style={{ marginBottom: 6 }}>OÙ ?</legend>
            {pagesPopup.map((p) => (
              <label key={p} style={{ flexDirection: "row", alignItems: "center", gap: 8, fontWeight: 400 }}>
                <input type="checkbox" checked={a.pages.includes(p)} disabled={p !== "toutes" && a.pages.includes("toutes")} onChange={() => basculerPage(p)} />
                {libellesPages[p]}
              </label>
            ))}
            <span className="admin-petit">Jamais sur le formulaire de médicaments. Une seule annonce s&apos;ouvre à la fois.</span>
          </fieldset>

          <fieldset disabled={lectureSeule} style={{ border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            <legend className="admin-surtitre" style={{ marginBottom: 6 }}>BOUTON PRINCIPAL</legend>
            {(Object.keys(libellesBouton) as BoutonPopup[]).map((b) => (
              <label key={b} style={{ flexDirection: "row", alignItems: "flex-start", gap: 8, fontWeight: 400 }}>
                <input type="radio" name="bouton" checked={a.bouton === b} onChange={() => changer({ bouton: b })} /> {libellesBouton[b]}
              </label>
            ))}
            {a.bouton === "activite" && (
              <label>Activité
                <select value={a.activite_id ?? ""} onChange={(e) => changer({ activite_id: e.target.value || null })}>
                  <option value="">— Choisir —</option>
                  {activites.map((x) => <option key={x.id} value={x.id}>{x.titre}{x.dates ? ` (dès le ${x.dates.split("-").reverse().join("/")})` : ""}</option>)}
                </select>
                {!activites.length && <span className="admin-petit">Aucune activité publiée pour l&apos;instant.</span>}
              </label>
            )}
            {a.bouton === "lien" && (
              <label>Lien
                <input value={a.lien ?? ""} maxLength={500} placeholder="/fr/pratique/faq, https://… ou mailto:…" onChange={(e) => changer({ lien: e.target.value })} />
              </label>
            )}
            {a.bouton !== "aucun" && (libelleOuvert ? (
              <label>Texte du bouton ({langue.toUpperCase()}, facultatif)
                {champTexte("bouton_texte", MAX_BOUTON)}
                <span className="admin-petit">Vide : « {boutonParDefaut[a.bouton][langue]} ».</span>
              </label>
            ) : (
              <button type="button" className="admin-lien-plus" onClick={() => setLibelleOuvert(true)}>+ Changer le texte du bouton (« {boutonParDefaut[a.bouton].fr} »)</button>
            ))}
          </fieldset>

          <label style={{ flexDirection: "row", alignItems: "flex-start", gap: 8, fontWeight: 400 }}>
            <input type="checkbox" checked={a.festif} disabled={lectureSeule} onChange={(e) => changer({ festif: e.target.checked })} />
            <span><strong>Festif</strong> : confettis et serpentins à l&apos;ouverture (≈ 3 s).</span>
          </label>

          {!lectureSeule && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 8, borderTop: "1px solid var(--bordure)" }}>
              <button type="button" className="admin-bouton-contour" disabled={enCours || !modifie} onClick={() => action()}>
                {modifie ? "Enregistrer" : "Tout est enregistré"}
              </button>
              {!a.publie ? (
                <>
                  <button type="button" className="admin-bouton" disabled={enCours} onClick={() => action(true)}>Publier</button>
                  <span className="admin-petit">
                    {sansPhoto ? "À faire avant de publier : un bloc photo n'a pas encore sa photo."
                      : manquantes.length ? `À faire avant de publier : compléter en ${manquantes.map((l) => l.toUpperCase()).join(", ")}.`
                      : aRelire.length ? "Pensez à relire la traduction automatique." : "Prête à publier."}
                  </span>
                  <form action={supprimerAnnonce.bind(null, a.id)} onSubmit={(e) => { if (!window.confirm("Supprimer cette annonce ?")) e.preventDefault(); }}>
                    <button type="submit" className="admin-bouton-contour">Supprimer ce brouillon</button>
                  </form>
                </>
              ) : (
                <>
                  <button type="button" className="admin-bouton" disabled={enCours} onClick={() => action(true)}>Enregistrer (reste publiée)</button>
                  <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => action(false)}>Retirer du site</button>
                  <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={remontrer}>Remontrer à tout le monde</button>
                  <span className="admin-petit">
                    Page à partager (newsletter, Facebook…) : <a href={lienPartage} target="_blank" rel="noopener">{lienPartage}</a> (/nl/… et /en/… pour les autres langues).
                  </span>
                </>
              )}
            </div>
          )}
        </aside>
      </div>

      <h2 style={{ fontFamily: "var(--titres)", margin: "12px 0 0" }}>
        Aperçu ({nomsLangues[langue]})
        {a.festif && <button type="button" className="admin-lien-plus" style={{ display: "inline", marginLeft: 12, fontSize: 16 }} onClick={() => setFete((n) => n + 1)}>🎉 voir les confettis</button>}
      </h2>
      {fete > 0 && a.festif && <Confettis key={fete} declencheur={fete} />}
      <FenetreAnnonce p={versPublic(a, langue)} lang={langue} t={textesApercu} onFermer={() => {}} apercu />
    </>
  );
}
