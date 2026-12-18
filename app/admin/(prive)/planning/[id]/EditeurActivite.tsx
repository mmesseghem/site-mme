"use client";
// Éditeur d'une activité du planning : contenu en blocs (comme la newsletter), infos pratiques,
// règle de répétition avec la liste des séances (annuler, déplacer), pauses, publication.
import Aide from "@/components/admin/Aide";
import { useMemo, useState, useTransition } from "react";
import type { Locale } from "@/lib/i18n";
import { libellesBlocs, photosManquantes, nouveauBloc, type Bloc, type Textes, type TypeBloc } from "@/lib/newsletter";
import {
  champsManquantsActivite, dateAnnonce, datesDeLaRegle, publicsCibles, formatDate, formatPlage, jourSemaine, languesManquantesActivite, maintenantBruxelles, nomsJours, resumeRegle, seances,
  type Activite, type Categorie, type Exception, type Repetition,
} from "@/lib/planning";
import { textesPlanning } from "@/content/planning";
import { getDictionnaire } from "@/content/dictionnaires";
import { equipe as polesEquipe } from "@/lib/site";
import FicheActivite from "@/components/planning/FicheActivite";
import ChampTexteBloc from "@/components/admin/ChampTexteBloc";
import BlocPhotos from "../../newsletter/[id]/BlocPhotos";
import { enregistrerActivite, enregistrerOrganisation, proposerTraductionPlanning, publierActivite, supprimerActivite } from "../../../planning-actions";

const nomsLangues: Record<Locale, string> = { fr: "Français", nl: "Nederlands", en: "English" };
const langues: Locale[] = ["fr", "nl", "en"];
const carte = { border: "1px solid var(--bordure)", borderRadius: 16, padding: 16, background: "var(--blanc)", display: "flex", flexDirection: "column" as const, gap: 12 };
const ligne = { display: "flex", flexWrap: "wrap" as const, gap: 12, alignItems: "flex-end" };
const enLigne = { flexDirection: "row" as const, alignItems: "center", gap: 8, fontWeight: 400 };
const actif = { background: "var(--bordeaux)", color: "var(--blanc)", borderColor: "var(--bordeaux)" };

type Organisation = { organisateur_id: string | null; organisateur_fiche: string | null; notifier: boolean };

export default function EditeurActivite({ activite, categories, lectureSeule, equipe = [], fiches = [], intentions = [], moi, organisation: orgInitiale }: {
  activite: Activite; categories: Categorie[]; lectureSeule: boolean;
  equipe?: { id: string; nom: string }[]; fiches?: { id: string; nom: string; email: boolean }[]; intentions?: { seance: string; prenom: string; contact: string | null }[];
  moi?: string; organisation?: Organisation;
}) {
  const [organisation, setOrganisation] = useState<Organisation>(orgInitiale ?? { organisateur_id: null, organisateur_fiche: null, notifier: true });
  const [messageOrg, setMessageOrg] = useState("");
  const changerOrganisation = (o: Organisation) => {
    setOrganisation(o);
    demarrer(async () => {
      const r = await enregistrerOrganisation(activite.id, o.organisateur_id, o.notifier, o.organisateur_fiche);
      setMessageOrg(r.ok ?? r.erreur ?? "");
    });
  };
  const [a, setA] = useState<Activite>(activite);
  const nbModifiees = a.exceptions.length;
  // Décompte au moment de l'ouverture de la page (tenu par la base).
  const comptes = Object.values(activite.compte_inscriptions ?? {});
  const totalInscrits = comptes.reduce((n, c) => n + (c.inscrits ?? 0), 0);
  const totalAttente = comptes.reduce((n, c) => n + (c.attente ?? 0), 0);
  const dejaInscrits = comptes.length > 0;
  const [langue, setLangue] = useState<Locale>("fr");
  const [publiee, setPubliee] = useState(activite.publiee);
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const [aRelire, setARelire] = useState<Locale[]>([]);
  const [modifie, setModifie] = useState(false);
  const [toutVoir, setToutVoir] = useState(false);
  const [deplacement, setDeplacement] = useState<Exception | null>(null);
  const [pause, setPause] = useState({ du: "", au: "" });
  const [enCours, demarrer] = useTransition();

  const manquantes = languesManquantesActivite(a);
  const sansPhoto = photosManquantes(a);
  const liste = useMemo(() => seances(a), [a]);
  const nbPrevues = useMemo(() => datesDeLaRegle(a.repetition).length, [a.repetition]);
  const aujourdhui = useMemo(() => maintenantBruxelles().date, []);
  const categorie = categories.find((c) => c.id === a.categorie_id) ?? null;

  const changer = (p: Partial<Activite>) => { setA((x) => ({ ...x, ...p })); setModifie(true); setMessage({}); };
  const regle = (p: Partial<Repetition>) => changer({ repetition: { ...a.repetition, ...p } });
  const texte = (champ: "titre" | "description" | "public_vise" | "anime_par", v: string) => changer({ [champ]: { ...a[champ], [langue]: v } as Textes });
  const majBloc = (i: number, b: Partial<Bloc>) => changer({ blocs: a.blocs.map((x, j) => (j === i ? { ...x, ...b } : x)) });
  const deplacerBloc = (i: number, d: number) => {
    const ys = [...a.blocs]; const j = i + d; if (j < 0 || j >= ys.length) return; [ys[i], ys[j]] = [ys[j], ys[i]]; changer({ blocs: ys });
  };
  const ajouterBloc = (type: TypeBloc) => changer({ blocs: [...a.blocs, nouveauBloc(type)] });
  const exception = (date: string, e: Exception | null) =>
    changer({ exceptions: [...a.exceptions.filter((x) => x.date !== date), ...(e ? [e] : [])] });

  const sauver = () => demarrer(async () => { const r = await enregistrerActivite(a.id, a); setMessage(r); if (r.ok) setModifie(false); });
  const basculerPublication = (publier: boolean) => demarrer(async () => {
    if (modifie) { const r = await enregistrerActivite(a.id, a); if (r.erreur) { setMessage(r); return; } setModifie(false); }
    const r = await publierActivite(a.id, publier); setMessage(r); if (r.ok) setPubliee(publier);
  });
  const traduire = (vers: "nl" | "en") => demarrer(async () => {
    const sources = [a.titre.fr, a.description.fr, a.public_vise.fr, a.infos_inscription.fr, a.anime_par.fr, a.lieu ?? "", ...a.blocs.map((b) => b.textes.fr),
      ...a.blocs.flatMap((b) => (b.photos ?? []).map((p) => p.alt.fr ?? ""))];
    const r = await proposerTraductionPlanning(sources, vers);
    if (r.erreur || !r.textes) { setMessage({ erreur: r.erreur }); return; }
    const [titre, description, publicVise, infosInscription, animePar, lieuTraduit, ...reste] = r.textes;
    const blocs = reste.slice(0, a.blocs.length);
    let k = a.blocs.length; // ensuite, les descriptions des photos, bloc par bloc
    const alts = a.blocs.map((b) => (b.photos ?? []).map(() => reste[k++] ?? ""));
    setA((x) => ({
      ...x,
      titre: { ...x.titre, [vers]: titre }, description: { ...x.description, [vers]: description }, public_vise: { ...x.public_vise, [vers]: publicVise }, infos_inscription: { ...x.infos_inscription, [vers]: infosInscription }, anime_par: { ...x.anime_par, [vers]: animePar },
      lieu_langues: x.lieu ? { ...x.lieu_langues, [vers]: lieuTraduit } : x.lieu_langues,
      blocs: x.blocs.map((b, i) => ({
        ...b, textes: { ...b.textes, [vers]: blocs[i] ?? "" },
        ...(b.photos ? { photos: b.photos.map((p, j) => ({ ...p, alt: { ...p.alt, [vers]: alts[i]?.[j] || p.alt[vers] } })) } : {}),
      })),
    }));
    setARelire((l) => [...new Set([...l, vers])]); setModifie(true);
    setMessage({ ok: "Traduction proposée : relisez-la, corrigez si besoin, puis enregistrez." });
  });

  const r = a.repetition;
  const montrees = toutVoir ? liste : liste.slice(0, 8);
  const fermer = lectureSeule;

  // « Organisé par » (+ e-mail) : avec l'inscription en ligne ET, depuis le 18/12/2026, avec « Je compte venir ».
  const choixOrganisateur = (
                <label>Organisé par
                  {/* « c:… » = un compte de l'espace d'administration ; « f:… » = un membre de l'équipe (sa fiche). */}
                  <select value={organisation.organisateur_id ? `c:${organisation.organisateur_id}` : organisation.organisateur_fiche ? `f:${organisation.organisateur_fiche}` : ""} disabled={fermer}
                    onChange={(e) => {
                      const v = e.target.value;
                      changerOrganisation({ ...organisation,
                        organisateur_id: v.startsWith("c:") ? v.slice(2) : null,
                        organisateur_fiche: v.startsWith("f:") ? v.slice(2) : null });
                    }}>
                    <option value="">— personne —</option>
                    <optgroup label="Comptes de l'espace d'administration">
                      {equipe.map((p) => <option key={p.id} value={`c:${p.id}`}>{p.nom}{p.id === moi ? " (moi)" : ""}</option>)}
                    </optgroup>
                    {fiches.length > 0 && (
                      <optgroup label="Autres membres de l'équipe">
                        {fiches.map((f) => <option key={f.id} value={`f:${f.id}`}>{f.nom}{f.email ? "" : " (pas d'e-mail dans sa fiche)"}</option>)}
                      </optgroup>
                    )}
                  </select>
                </label>
  );
  const caseNotifier = (quand: string) => (organisation.organisateur_id || organisation.organisateur_fiche) ? (
    <label style={enLigne}>
      <input type="checkbox" checked={organisation.notifier} disabled={fermer}
        onChange={(e) => changerOrganisation({ ...organisation, notifier: e.target.checked })} />
      Prévenir l&apos;organisateur·rice par e-mail {quand}
    </label>
  ) : null;

  return (
    <>
      <h1>{a.titre.fr || "Nouvelle activité"} · {publiee ? "publiée" : "brouillon"}</h1>
      {lectureSeule && <p className="admin-message">Lecture seule : votre rôle ne permet pas de modifier le planning.</p>}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
        <div style={{ flex: "999 1 460px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>

          {/* ---------- Textes ---------- */}
          <section style={carte} aria-labelledby="t-textes">
            <h2 id="t-textes" className="admin-surtitre">TEXTES <Aide cle="pl-textes" /></h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {langues.map((l) => (
                <button key={l} type="button" onClick={() => setLangue(l)} className="admin-bouton-contour" style={langue === l ? actif : undefined}>
                  {nomsLangues[l]} · {manquantes.includes(l) ? "à compléter" : aRelire.includes(l) ? "à relire" : "prêt"}
                </button>
              ))}
            </div>
            {manquantes.includes(langue) && (
              <p className="admin-petit" style={{ margin: 0 }}>
                À compléter en {langue.toUpperCase()} : {champsManquantsActivite(a, langue).join(", ")}.
              </p>
            )}
            {langue !== "fr" && !fermer && (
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
            <label>Titre ({langue.toUpperCase()})
              <input value={a.titre[langue]} maxLength={200} disabled={fermer} onChange={(e) => texte("titre", e.target.value)} />
            </label>
            <label>Résumé en une phrase ({langue.toUpperCase()}) <span className="admin-petit" style={{ fontWeight: 400 }}>affiché dans la liste et sur l&apos;accueil</span>
              <input value={a.description[langue]} maxLength={300} disabled={fermer} onChange={(e) => texte("description", e.target.value)} />
            </label>
            {a.blocs.map((b, i) => (
              <div key={b.id} style={{ border: "1px solid var(--bordure)", borderRadius: 12, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "space-between" }}>
                  <span className="admin-surtitre">{libellesBlocs[b.type].toUpperCase()}</span>
                  {!fermer && (
                    <span style={{ display: "flex", gap: 6 }}>
                      <button type="button" className="admin-bouton-contour" aria-label="Monter" onClick={() => deplacerBloc(i, -1)}>↑</button>
                      <button type="button" className="admin-bouton-contour" aria-label="Descendre" onClick={() => deplacerBloc(i, 1)}>↓</button>
                      <button type="button" className="admin-bouton-contour" onClick={() => changer({ blocs: a.blocs.filter((_, j) => j !== i) })}>Retirer</button>
                    </span>
                  )}
                </div>
                {b.photos && <BlocPhotos bloc={b} langue={langue} lectureSeule={fermer} onChange={(m) => majBloc(i, m)} />}
                <ChampTexteBloc bloc={b} langue={langue} desactive={fermer} lignes={b.type === "texte" || b.type === "photo-texte" ? 5 : 2} onChange={(m) => majBloc(i, m)} />
                {b.type === "bouton" && (
                  <label className="admin-petit">Lien du bouton (page du site, par exemple /fr/pratique/faq, ou adresse https://…)
                    <input value={b.lien ?? ""} disabled={fermer} onChange={(e) => majBloc(i, { lien: e.target.value })} />
                  </label>
                )}
              </div>
            ))}
            {!fermer && (
              <Facultatif libelle="Ajouter un bloc (texte, photo, intertitre, bouton…)" rempli={false}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(Object.keys(libellesBlocs) as TypeBloc[]).map((t) => (
                    <button key={t} type="button" className="admin-bouton-contour" style={{ borderStyle: "dashed" }} onClick={() => ajouterBloc(t)}>+ {libellesBlocs[t]}</button>
                  ))}
                </div>
              </Facultatif>
            )}
          </section>

          {/* ---------- Infos pratiques ---------- */}
          <section style={carte} aria-labelledby="t-infos">
            <h2 id="t-infos" className="admin-surtitre">INFOS PRATIQUES <Aide cle="pl-infos" /></h2>
            <div style={ligne}>
              <label style={{ flex: "1 1 200px" }}>Catégorie
                <select value={a.categorie_id ?? ""} disabled={fermer} onChange={(e) => changer({ categorie_id: e.target.value || null })}>
                  <option value="">(aucune)</option>
                  {categories.filter((c) => !c.masquee || c.id === a.categorie_id).map((c) => <option key={c.id} value={c.id}>{c.nom.fr}</option>)}
                </select>
              </label>
              {/* Public (0010, choix de Séverine du 10/12/2026) : rien de coché = tout public. */}
              <fieldset style={{ flex: "2 1 300px", border: 0, padding: 0, margin: 0 }}>
                <legend style={{ padding: 0 }}>Pour qui ? <span style={{ fontWeight: 400, color: "#5E5F62" }}>(rien de coché = tout public)</span></legend>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", marginTop: 6 }}>
                  {publicsCibles.map((p) => (
                    <label key={p} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 400 }}>
                      <input type="checkbox" checked={a.publics.includes(p)} disabled={fermer}
                        onChange={(e) => changer({ publics: publicsCibles.filter((x) => (x === p ? e.target.checked : a.publics.includes(x))) })} />
                      {textesPlanning.fr.publics[p]}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            <div style={{ ...ligne, alignItems: "center" }}>
              <Facultatif libelle="Préciser le public" rempli={Object.values(a.public_vise).some((x) => x?.trim())}>
                <label style={{ flex: "2 1 260px" }}>Précision sur le public ({langue.toUpperCase()})
                  <input value={a.public_vise[langue]} maxLength={120} placeholder="Parents et bébés, futures mamans…" disabled={fermer} onChange={(e) => texte("public_vise", e.target.value)} />
                </label>
              </Facultatif>
              <Facultatif libelle="Animé par" rempli={Object.values(a.anime_par).some((x) => x?.trim())}>
                <label style={{ flex: "2 1 260px" }}>Animé par ({langue.toUpperCase()})
                  <input value={a.anime_par[langue]} maxLength={150} placeholder="Marie, kinésithérapeute" disabled={fermer} onChange={(e) => texte("anime_par", e.target.value)} />
                </label>
              </Facultatif>
            </div>
            {/* Pôles concernés (0017, 17/12/2026) : l'activité apparaît en bas de la page de ces pôles, et la fiche
                de l'activité affiche « Proposé par » avec un lien vers chaque pôle. Rien de coché = planning seulement. */}
            <div style={ligne}>
              <Facultatif libelle="Pôles concernés (page du pôle)" rempli={a.poles.length > 0}>
                <fieldset style={{ flex: "1 1 100%", border: 0, padding: 0, margin: 0 }}>
                  <legend style={{ padding: 0 }}>Pôles concernés <Aide cle="pl-poles" /> <span style={{ fontWeight: 400, color: "#5E5F62" }}>(l&apos;activité s&apos;affiche aussi sur la page de ces pôles)</span></legend>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", marginTop: 6 }}>
                    {polesEquipe.map((p) => (
                      <label key={p} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 400 }}>
                        <input type="checkbox" checked={a.poles.includes(p)} disabled={fermer}
                          onChange={(e) => changer({ poles: polesEquipe.filter((x) => (x === p ? e.target.checked : a.poles.includes(x))) })} />
                        {getDictionnaire("fr").poles[p]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </Facultatif>
            </div>
            <fieldset style={{ border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              <legend style={{ fontWeight: 600, marginBottom: 6 }}>Lieu</legend>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <label style={enLigne}><input type="radio" name="lieu" checked={a.lieu_type === "mme"} disabled={fermer} onChange={() => changer({ lieu_type: "mme" })} /> À la MME</label>
                <label style={enLigne}><input type="radio" name="lieu" checked={a.lieu_type === "ailleurs"} disabled={fermer} onChange={() => changer({ lieu_type: "ailleurs" })} /> Ailleurs (extérieur)</label>
              </div>
              {langue === "fr" ? (
                <input value={a.lieu ?? ""} maxLength={200} disabled={fermer} aria-label={a.lieu_type === "mme" ? "Salle (facultatif)" : "Adresse ou point de rendez-vous"}
                  placeholder={a.lieu_type === "mme" ? "Salle (facultatif), par exemple salle commune" : "Adresse ou point de rendez-vous, par exemple parc de la Jeunesse, entrée avenue…"}
                  onChange={(e) => changer({ lieu: e.target.value })} />
              ) : (
                <label className="admin-petit" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {a.lieu_type === "mme" ? "Salle" : "Lieu"} ({langue.toUpperCase()}){a.lieu ? ` · en français : « ${a.lieu} »` : " · indiquez d'abord le lieu en français (onglet FR)"}
                  <input value={a.lieu_langues?.[langue] ?? ""} maxLength={200} disabled={fermer || !a.lieu}
                    placeholder={a.lieu ?? ""}
                    onChange={(e) => changer({ lieu_langues: { ...a.lieu_langues, [langue]: e.target.value } })} />
                </label>
              )}
            </fieldset>
            <div style={ligne}>
              <label>Début<input type="time" value={a.heure_debut} disabled={fermer} onChange={(e) => changer({ heure_debut: e.target.value })} /></label>
              <label>Fin (facultatif)<input type="time" value={a.heure_fin ?? ""} disabled={fermer} onChange={(e) => changer({ heure_fin: e.target.value || null })} /></label>
              <label style={{ ...enLigne, paddingBottom: 12 }}><input type="checkbox" checked={a.gratuit} disabled={fermer} onChange={(e) => changer({ gratuit: e.target.checked })} /> Gratuit</label>
              {!a.gratuit && <label>Prix<input value={a.prix ?? ""} maxLength={60} placeholder="2 € par séance" disabled={fermer} onChange={(e) => changer({ prix: e.target.value })} /></label>}
            </div>
          </section>

          {/* ---------- Répétition ---------- */}
          <section style={carte} aria-labelledby="t-repet" data-visite="pl-repetition">
            <h2 id="t-repet" className="admin-surtitre">DATES ET RÉPÉTITION <Aide cle="pl-repetition" /></h2>
            <div style={ligne}>
              <label>Premier jour
                <input type="date" value={r.premier} disabled={fermer} onChange={(e) => e.target.value && regle({ premier: e.target.value, jours: r.frequence === "semaine" ? r.jours : [jourSemaine(e.target.value)] })} />
              </label>
              <label>Se répète
                <select value={r.frequence} disabled={fermer} onChange={(e) => {
                  const frequence = e.target.value as Repetition["frequence"];
                  // Une activité ponctuelle est proposée comme « temps fort » ; une activité régulière ne l'est pas (modifiable ensuite).
                  changer({ repetition: { ...r, frequence, jours: r.jours.length ? r.jours : [jourSemaine(r.premier)] }, temps_fort: frequence === "une" });
                }}>
                  <option value="une">Une seule fois</option>
                  <option value="semaine">Chaque semaine</option>
                  <option value="mois">Chaque mois</option>
                </select>
              </label>
              {r.frequence !== "une" && (
                <label>{r.frequence === "semaine" ? "Toutes les … semaines" : "Tous les … mois"}
                  <input type="number" min={1} max={12} step={1} value={r.intervalle} style={{ width: 90 }} disabled={fermer}
                    onChange={(e) => regle({ intervalle: Math.max(1, Math.min(12, Math.round(Number(e.target.value)) || 1)) })} />
                </label>
              )}
            </div>

            {r.frequence === "semaine" && (
              <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
                <legend style={{ fontWeight: 600, marginBottom: 6 }}>Les jours</legend>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {nomsJours.fr.map((j, i) => {
                    const coche = r.jours.includes(i);
                    return (
                      <button key={j} type="button" aria-pressed={coche} disabled={fermer} className="admin-bouton-contour" style={coche ? actif : undefined}
                        onClick={() => regle({ jours: coche ? r.jours.filter((x) => x !== i) : [...r.jours, i] })}>{j}</button>
                    );
                  })}
                </div>
              </fieldset>
            )}
            {r.frequence === "mois" && (
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <label style={enLigne}><input type="radio" name="mensuel" checked={r.mensuel === "rang"} disabled={fermer} onChange={() => regle({ mensuel: "rang" })} />
                  {resumeRegle({ ...r, mensuel: "rang", intervalle: 1, fin: { type: "nombre", n: 1 } }, "fr").replace(/^Chaque mois, /, "").replace(/, 1 fois$/, "")}
                </label>
                <label style={enLigne}><input type="radio" name="mensuel" checked={r.mensuel === "date"} disabled={fermer} onChange={() => regle({ mensuel: "date" })} />
                  {resumeRegle({ ...r, mensuel: "date", intervalle: 1, fin: { type: "nombre", n: 1 } }, "fr").replace(/^Chaque mois, /, "").replace(/, 1 fois$/, "")}
                </label>
              </div>
            )}
            {r.frequence !== "une" && (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontWeight: 600 }}>Fin :</span>
                <label style={enLigne}><input type="radio" name="fin" checked={r.fin.type === "date"} disabled={fermer}
                  onChange={() => regle({ fin: { type: "date", date: r.fin.type === "date" ? r.fin.date : datesDeLaRegle(r).at(-1) ?? r.premier } })} /> jusqu&apos;au</label>
                <input type="date" aria-label="Date de fin" value={r.fin.type === "date" ? r.fin.date : ""} disabled={fermer || r.fin.type !== "date"} min={r.premier}
                  onChange={(e) => e.target.value && regle({ fin: { type: "date", date: e.target.value } })} />
                <label style={enLigne}><input type="radio" name="fin" checked={r.fin.type === "nombre"} disabled={fermer}
                  onChange={() => regle({ fin: { type: "nombre", n: Math.max(1, liste.length || 10) } })} /> après</label>
                <input type="number" aria-label="Nombre de séances" min={1} max={300} step={1} style={{ width: 80 }} disabled={fermer || r.fin.type !== "nombre"}
                  value={r.fin.type === "nombre" ? r.fin.n : ""} onChange={(e) => regle({ fin: { type: "nombre", n: Math.max(1, Math.min(300, Math.round(Number(e.target.value)) || 1)) } })} />
                <span>séances</span>
                <label style={enLigne}><input type="radio" name="fin" checked={r.fin.type === "aucune"} disabled={fermer}
                  onChange={() => regle({ fin: { type: "aucune" } })} /> pas de fin</label>
              </div>
            )}
            <p className="admin-message" style={{ margin: 0 }}>
              {resumeRegle(r, "fr")} · {formatPlage(a.heure_debut, a.heure_fin, "fr")} · <strong>{liste.filter((s) => !s.annulee).length} séance{liste.filter((s) => !s.annulee).length > 1 ? "s" : ""}</strong>
              {nbPrevues !== liste.length ? ` (pauses déduites)` : ""}
              {r.fin.type === "aucune" ? " sur l'année à venir (sans fin : la suite s'ajoute toute seule)" : ""}
            </p>
            {r.frequence === "semaine" && !r.jours.length && <p className="admin-erreur" style={{ margin: 0 }}>Cochez au moins un jour.</p>}

            {/* Pauses */}
            {r.frequence !== "une" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {a.pauses.length > 0 && <span style={{ fontWeight: 600 }}>Pauses (vacances…)</span>}
                {a.pauses.map((p, i) => (
                  <div key={p.du + p.au} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <span>Du {formatDate(p.du, "fr")} au {formatDate(p.au, "fr", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
                    {!fermer && <button type="button" className="admin-bouton-contour" onClick={() => changer({ pauses: a.pauses.filter((_, j) => j !== i) })}>Retirer</button>}
                  </div>
                ))}
                {!fermer && (
                  <Facultatif libelle="Ajouter une pause (vacances…)" rempli={false}>
                  <div style={ligne}>
                    <label>Du<input type="date" value={pause.du} onChange={(e) => setPause({ ...pause, du: e.target.value })} /></label>
                    <label>Au<input type="date" value={pause.au} min={pause.du} onChange={(e) => setPause({ ...pause, au: e.target.value })} /></label>
                    <button type="button" className="admin-bouton-contour" style={{ marginBottom: 6 }}
                      onClick={() => {
                        if (!pause.du || !pause.au || pause.au < pause.du) { setMessage({ erreur: "Pause : choisissez une date de début et une date de fin (dans l'ordre)." }); return; }
                        changer({ pauses: [...a.pauses, pause] }); setPause({ du: "", au: "" });
                      }}>Ajouter la pause</button>
                  </div>
                  </Facultatif>
                )}
              </div>
            )}

            {/* Séances : repliées, le résumé au-dessus suffit le plus souvent */}
            <details open={Boolean(deplacement) || undefined} style={{ display: "flex", flexDirection: "column" }}>
              <summary style={{ fontWeight: 600, cursor: "pointer" }}>
                Voir les séances (annuler ou déplacer une date){nbModifiees ? ` · ${nbModifiees} modifiée${nbModifiees > 1 ? "s" : ""}` : ""}
              </summary>
              {liste.length === 0 && <span className="admin-petit">Aucune séance avec ces réglages.</span>}
              {montrees.map((s) => (
                <div key={s.dateOrigine} style={{ borderBottom: "1px solid var(--bordure)", padding: "8px 0", display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "space-between", alignItems: "center" }}>
                    <span style={s.annulee ? { textDecoration: "line-through", color: "var(--bordeaux)" } : s.date < aujourdhui ? { color: "var(--gris)" } : undefined}>
                      {formatDate(s.date, "fr")} · {formatPlage(s.heureDebut, s.heureFin, "fr")}{s.lieu && s.lieu !== a.lieu ? ` · ${s.lieu}` : ""}
                      {s.annulee ? " — annulée" : s.deplacee ? ` — modifiée (prévue le ${formatDate(s.dateOrigine, "fr", { day: "numeric", month: "long" })})` : ""}
                    </span>
                    {!fermer && (
                      <span style={{ display: "flex", gap: 6 }}>
                        {s.annulee || s.deplacee ? (
                          <button type="button" className="admin-bouton-contour" onClick={() => exception(s.dateOrigine, null)}>Remettre comme prévu</button>
                        ) : (
                          <>
                            <button type="button" className="admin-bouton-contour" onClick={() => exception(s.dateOrigine, { date: s.dateOrigine, annulee: true })}>Annuler</button>
                            <button type="button" className="admin-bouton-contour"
                              onClick={() => setDeplacement({ date: s.dateOrigine, nouvelle_date: s.date, heure_debut: s.heureDebut, heure_fin: s.heureFin ?? undefined, lieu: s.lieu ?? undefined })}>Déplacer</button>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  {deplacement?.date === s.dateOrigine && (
                    <div style={{ ...ligne, background: "var(--fond-rose)", padding: 10, borderRadius: 10 }}>
                      <label>Nouvelle date<input type="date" value={deplacement.nouvelle_date ?? ""} onChange={(e) => setDeplacement({ ...deplacement, nouvelle_date: e.target.value })} /></label>
                      <label>Début<input type="time" value={deplacement.heure_debut ?? ""} onChange={(e) => setDeplacement({ ...deplacement, heure_debut: e.target.value })} /></label>
                      <label>Fin<input type="time" value={deplacement.heure_fin ?? ""} onChange={(e) => setDeplacement({ ...deplacement, heure_fin: e.target.value })} /></label>
                      <label style={{ flex: "1 1 180px" }}>Lieu (si différent)<input value={deplacement.lieu ?? ""} maxLength={200} onChange={(e) => setDeplacement({ ...deplacement, lieu: e.target.value })} /></label>
                      <span style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                        <button type="button" className="admin-bouton-contour" style={actif}
                          onClick={() => {
                            const d = deplacement;
                            if (!d.nouvelle_date) { setMessage({ erreur: "Choisissez la nouvelle date." }); return; }
                            if (d.heure_debut && d.heure_fin && d.heure_fin <= d.heure_debut) { setMessage({ erreur: "L'heure de fin doit être après l'heure de début." }); return; }
                            exception(d.date, {
                              date: d.date,
                              ...(d.nouvelle_date !== d.date ? { nouvelle_date: d.nouvelle_date } : {}),
                              ...(d.heure_debut && d.heure_debut !== a.heure_debut ? { heure_debut: d.heure_debut } : {}),
                              ...(d.heure_fin && d.heure_fin !== a.heure_fin ? { heure_fin: d.heure_fin } : {}),
                              ...(d.lieu && d.lieu !== a.lieu ? { lieu: d.lieu } : {}),
                            });
                            setDeplacement(null);
                          }}>Valider</button>
                        <button type="button" className="admin-bouton-contour" onClick={() => setDeplacement(null)}>Fermer</button>
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {liste.length > 8 && (
                <button type="button" className="admin-bouton-contour" style={{ alignSelf: "flex-start", marginTop: 8 }} onClick={() => setToutVoir((v) => !v)}>
                  {toutVoir ? "Voir moins" : `Voir les ${liste.length} séances`}
                </button>
              )}
            </details>
          </section>

          {/* ---------- Mise en avant et inscription ---------- */}
          <section style={carte} aria-labelledby="t-avant" data-visite="pl-inscription">
            <h2 id="t-avant" className="admin-surtitre">MISE EN AVANT ET INSCRIPTION <Aide cle="pl-temps-fort" /></h2>
            <label style={enLigne}>
              <input type="checkbox" checked={a.temps_fort} disabled={fermer} onChange={(e) => changer({ temps_fort: e.target.checked })} />
              <span><strong>Temps fort</strong> : activité exceptionnelle, mise en avant dans « À ne pas manquer » et sur l&apos;accueil</span>
            </label>
            {a.temps_fort && (
              <div style={ligne}>
                <label>Annoncer à partir du
                  <input type="date" value={a.annonce_des ?? ""} disabled={fermer} max={liste.find((s) => s.date >= aujourdhui)?.date}
                    onChange={(e) => changer({ annonce_des: e.target.value || null })} />
                </label>
                <span className="admin-petit" style={{ paddingBottom: 12 }}>
                  {a.annonce_des ? "" : "Vide : 2 mois avant la séance. "}
                  {(() => { const p = liste.find((s) => !s.annulee && s.date >= aujourdhui); return p ? `Mise en avant dès le ${formatDate(dateAnnonce(a, p.date), "fr", { day: "numeric", month: "long", year: "numeric" })}.` : ""; })()}
                </span>
              </div>
            )}
            <label style={enLigne}>
              <input type="checkbox" checked={a.inscription_requise} disabled={fermer} onChange={(e) => changer({ inscription_requise: e.target.checked })} />
              <strong>Sur inscription</strong>
            </label>
            <Aide cle="pl-inscription" />
            {a.inscription_requise && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingLeft: 26 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                  <label style={enLigne}>
                    <input type="radio" name="obligation-inscription" checked={!a.inscription_souhaitee} disabled={fermer}
                      onChange={() => changer({ inscription_souhaitee: false })} />
                    Obligatoire
                  </label>
                  <label style={enLigne}>
                    <input type="radio" name="obligation-inscription" checked={a.inscription_souhaitee} disabled={fermer}
                      onChange={() => changer({ inscription_souhaitee: true })} />
                    Souhaitée, pas obligatoire
                  </label>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                  <label style={enLigne}>
                    <input type="radio" name="facon-inscription" checked={a.inscription_en_ligne} disabled={fermer}
                      onChange={() => changer({ inscription_en_ligne: true, ...(!a.places ? { places: 12 } : {}) })} />
                    En ligne, sur le site
                  </label>
                  <label style={enLigne}>
                    <input type="radio" name="facon-inscription" checked={!a.inscription_en_ligne} disabled={fermer || dejaInscrits}
                      onChange={() => changer({ inscription_en_ligne: false })} />
                    À l&apos;accueil ou par téléphone
                  </label>
                </div>

                {a.inscription_en_ligne ? (
                  <>
                    <div style={ligne}>
                      <label>Places{a.inscription_mode === "seance" ? " par séance" : ""}
                        <input type="number" min={1} max={10000} step={1} style={{ width: 100 }} value={a.places ?? ""} disabled={fermer}
                          onChange={(e) => changer({ places: e.target.value ? Math.max(1, Math.round(Number(e.target.value))) : null })} />
                      </label>
                      {r.frequence !== "une" && (
                        <label>On s&apos;inscrit
                          <select value={a.inscription_mode} disabled={fermer || dejaInscrits}
                            onChange={(e) => changer({ inscription_mode: e.target.value === "seance" ? "seance" : "cycle" })}>
                            <option value="cycle">pour toutes les séances</option>
                            <option value="seance">séance par séance</option>
                          </select>
                        </label>
                      )}
                      {choixOrganisateur}
                      <Aide cle="pl-organise" />
                    </div>
                    {messageOrg && <span className="admin-petit" role="status">{messageOrg}</span>}
                    <label style={enLigne}>
                      <input type="checkbox" checked={a.liste_attente} disabled={fermer} onChange={(e) => changer({ liste_attente: e.target.checked })} />
                      Liste d&apos;attente quand c&apos;est complet
                    </label>
                    {caseNotifier("à chaque changement")}
                    <div style={{ ...ligne, alignItems: "center" }}>
                      <Facultatif libelle="Date limite" rempli={Boolean(a.inscription_avant)}>
                        <label>Date limite
                          <input type="date" value={a.inscription_avant ?? ""} disabled={fermer} onChange={(e) => changer({ inscription_avant: e.target.value || null })} />
                        </label>
                      </Facultatif>
                      <Facultatif libelle="Autre façon de s'inscrire (accueil…)" rempli={Object.values(a.infos_inscription).some((x) => x?.trim())}>
                        <label style={{ flex: "1 1 280px" }}>Autre façon de s&apos;inscrire ({langue.toUpperCase()})
                          <input value={a.infos_inscription[langue]} maxLength={300} disabled={fermer} placeholder="Aussi à l'accueil, au 02 424 25 40"
                            onChange={(e) => changer({ infos_inscription: { ...a.infos_inscription, [langue]: e.target.value } })} />
                        </label>
                      </Facultatif>
                    </div>
                    {(dejaInscrits || a.inscriptions_fermees) && (
                      <label style={enLigne}>
                        <input type="checkbox" checked={a.inscriptions_fermees} disabled={fermer} onChange={(e) => changer({ inscriptions_fermees: e.target.checked })} />
                        Fermer les inscriptions en ligne (même s&apos;il reste des places)
                      </label>
                    )}
                  </>
                ) : (
                  <>
                    <label>Comment s&apos;inscrire ? ({langue.toUpperCase()})
                      <input value={a.infos_inscription[langue]} maxLength={300} disabled={fermer} placeholder="À l'accueil ou au 02 424 25 40"
                        onChange={(e) => changer({ infos_inscription: { ...a.infos_inscription, [langue]: e.target.value } })} />
                      <span className="admin-petit" style={{ fontWeight: 400 }}>Une adresse e-mail ou un numéro écrit ici devient cliquable sur le site.</span>
                    </label>
                    <div style={{ ...ligne, alignItems: "center" }}>
                      <Facultatif libelle="Date limite" rempli={Boolean(a.inscription_avant)}>
                        <label>Date limite
                          <input type="date" value={a.inscription_avant ?? ""} disabled={fermer} onChange={(e) => changer({ inscription_avant: e.target.value || null })} />
                        </label>
                      </Facultatif>
                      <Facultatif libelle="Nombre de places limité" rempli={a.places !== null}>
                        <label>Places
                          <input type="number" min={1} max={10000} step={1} style={{ width: 100 }} value={a.places ?? ""} disabled={fermer}
                            onChange={(e) => changer({ places: e.target.value ? Math.max(1, Math.round(Number(e.target.value))) : null })} />
                        </label>
                        {a.places !== null && (
                          <>
                            <label>Restantes
                              <input type="number" min={0} max={a.places ?? 10000} step={1} style={{ width: 100 }} value={a.places_restantes ?? ""} disabled={fermer}
                                onChange={(e) => changer({ places_restantes: e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))) })} />
                            </label>
                            <button type="button" className="admin-bouton-contour" disabled={fermer} style={{ marginBottom: 6, ...(a.places_restantes === 0 ? actif : {}) }}
                              onClick={() => changer({ places_restantes: a.places_restantes === 0 ? null : 0 })}>
                              {a.places_restantes === 0 ? "Complet ✓" : "Marquer complet"}
                            </button>
                          </>
                        )}
                      </Facultatif>
                    </div>
                  </>
                )}
              </div>
            )}
            {!(a.inscription_requise && a.inscription_en_ligne) && (
              <label style={enLigne} data-visite="pl-intention">
                <input type="checkbox" checked={a.intention_venue} disabled={fermer} onChange={(e) => changer({ intention_venue: e.target.checked })} />
                <span><strong>« Je compte venir »</strong> : sur la page de l&apos;activité, le public peut signaler qu&apos;il compte venir à une séance, sans obligation (prénom et, s&apos;il le veut, un contact). Effacé 30 jours après la séance.</span>
              </label>
            )}
            {!(a.inscription_requise && a.inscription_en_ligne) && (
              <Aide cle="pl-je-compte-venir" />
            )}
            {a.intention_venue && !(a.inscription_requise && a.inscription_en_ligne) && (
              <>
                <div style={{ ...ligne, alignItems: "center" }}>
                  {choixOrganisateur}
                  <Aide cle="pl-organise" />
                </div>
                {messageOrg && <span className="admin-petit" role="status">{messageOrg}</span>}
                {caseNotifier("à chaque signalement (avec le total pour la séance)")}
              </>
            )}
            {intentions.length > 0 && (
              <details>
                <summary><strong>Je compte venir : {intentions.length} signalement{intentions.length > 1 ? "s" : ""}</strong></summary>
                <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                  {[...new Set(intentions.map((x) => x.seance))].sort().map((d) => {
                    const l = intentions.filter((x) => x.seance === d);
                    return (
                      <li key={d}>
                        <strong>{formatDate(d, "fr", { weekday: "long", day: "numeric", month: "long" })}</strong> : {l.length} personne{l.length > 1 ? "s" : ""}
                        {" "}<span className="admin-petit">({l.map((x) => x.prenom + (x.contact ? ` · ${x.contact}` : "")).join(", ")})</span>
                      </li>
                    );
                  })}
                </ul>
              </details>
            )}
          </section>
        </div>

        {/* ---------- Colonne d'actions ---------- */}
        <aside style={{ ...carte, flex: "1 1 260px", position: "sticky", top: 16, padding: 18 }}>
          {message.ok && <p className="admin-message" role="status" style={{ margin: 0 }}>{message.ok}</p>}
          {message.erreur && <p className="admin-erreur" role="alert" style={{ margin: 0 }}>{message.erreur}</p>}
          {!fermer && (
            <>
              <button type="button" className="admin-bouton-contour" disabled={enCours || !modifie} onClick={sauver}>
                {modifie ? "Enregistrer" : "Tout est enregistré"}
              </button>
              {publiee ? (
                <>
                  <span className="admin-petit">Publiée : visible sur le site.</span>
                  <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => basculerPublication(false)}>Retirer du site</button>
                </>
              ) : (
                <>
                  <button type="button" className="admin-bouton" disabled={enCours || manquantes.length > 0 || sansPhoto > 0 || aRelire.length > 0 || liste.length === 0}
                    onClick={() => basculerPublication(true)} style={manquantes.length || sansPhoto || aRelire.length || !liste.length ? { background: "#b9aeac" } : undefined}>
                    Publier sur le site
                  </button>
                  <span className="admin-petit">
                    {manquantes.length ? `Bloqué, à compléter : ${manquantes.map((l) => `${l.toUpperCase()} (${champsManquantsActivite(a, l).join(", ")})`).join(" · ")}.`
                      : sansPhoto ? "Bloqué : un bloc photo n'a pas encore de photo."
                      : aRelire.length ? "Bloqué : une traduction automatique reste à relire."
                      : !liste.length ? "Bloqué : aucune séance." : "Tout est prêt."}
                  </span>
                </>
              )}
              {activite.inscription_en_ligne && (
                <a className="admin-bouton-contour" href={`/admin/planning/${activite.id}/inscriptions`} style={{ textAlign: "center" }} data-visite="pl-inscrits">
                  Inscriptions : {totalInscrits}{activite.places ? ` / ${activite.places}` : ""}{totalAttente ? ` + ${totalAttente} en attente` : ""}
                </a>
              )}
              <label style={enLigne}>
                <input type="checkbox" checked={a.vitrine} onChange={(e) => changer({ vitrine: e.target.checked })} />
                Montrer dans « Déjà réalisé » une fois terminée
              </label>
              {!publiee && (
                <form action={supprimerActivite.bind(null, a.id)} onSubmit={(e) => { if (!window.confirm("Supprimer définitivement cette activité ?")) e.preventDefault(); }}>
                  <button type="submit" className="admin-bouton-contour">Supprimer cette activité</button>
                </form>
              )}
            </>
          )}
        </aside>
      </div>

      <h2 style={{ fontFamily: "var(--titres)", margin: "12px 0 0" }}>Aperçu ({nomsLangues[langue]})</h2>
      <div style={{ border: "1px dashed var(--bordure)", borderRadius: 16, padding: 16, background: "var(--fond)" }}>
        <FicheActivite a={a} categorie={categorie} lang={langue} toutesSeances={liste} aujourdhui={aujourdhui} />
      </div>
    </>
  );
}

/**
 * Réglage facultatif replié : un simple lien « + … » tant qu'il est vide, pour garder l'éditeur épuré.
 * S'ouvre d'office quand le réglage a déjà une valeur.
 */
function Facultatif({ libelle, rempli, children }: { libelle: string; rempli: boolean; children: React.ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  if (rempli || ouvert) return <>{children}</>;
  return <button type="button" className="admin-lien-plus" onClick={() => setOuvert(true)}>+ {libelle}</button>;
}
