"use client";
// Page publique du planning : vue Liste (par défaut, la plus lisible sur téléphone) ou Calendrier,
// filtres par catégorie, puis la vitrine « Déjà réalisé » (activités terminées depuis moins de 12 mois).
import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { avecDemonstration, demonstrationUtile } from "@/lib/planning-demo";
import { href, type Locale } from "@/lib/i18n";
import { textesPlanning } from "@/content/planning";
import IconePlanning from "@/components/IconesPlanning";
import {
  ajouterJours, couleurs, formatDate, formatPlage, jourSemaine, resumeHebdo, resumeRegle, seances, tempsFortAnnonce,
  type Activite, type Categorie, type Seance, type PublicCible, lieuEn, placesRestantes, publicsCibles } from "@/lib/planning";
import { Inscription, PastilleCategorie } from "./FicheActivite";
import { useMaintenant } from "./useMaintenant";
import type { DonneesPlanning } from "@/lib/planning-public";

type Occurrence = { a: Activite; s: Seance };

export default function PlanningPublic({ donnees: recues, lang }: { donnees: DonneesPlanning; lang: Locale }) {
  const t = textesPlanning[lang];
  const maintenant = useMaintenant();
  // Visite guidée : on montre les vraies activités ; l'activité de démonstration (temps fort avec inscription en ligne)
  // ne s'ajoute que s'il n'y a pas encore de vrai temps fort ou de vraie activité avec inscription en ligne ouverte.
  const enVisite = useSearchParams().has("visite");
  const jourDemo = enVisite ? maintenant?.date ?? null : null;
  const donnees = useMemo(
    () => (jourDemo && demonstrationUtile(recues.activites, jourDemo) ? avecDemonstration(recues, jourDemo) : recues),
    [recues, jourDemo],
  );
  const [vue, setVue] = useState<"liste" | "calendrier">("liste");
  const [filtre, setFiltre] = useState<string>("toutes");
  const [publicChoisi, setPublicChoisi] = useState<PublicCible | null>(null);
  const [mois, setMois] = useState<string | null>(null);
  const [jour, setJour] = useState<string | null>(null);

  const categories = useMemo(() => new Map(donnees.categories.map((c) => [c.id, c])), [donnees.categories]);
  const toutes = useMemo<Occurrence[]>(
    () => donnees.activites.flatMap((a) => seances(a).map((s) => ({ a, s }))).sort((x, y) => (x.s.date + x.s.heureDebut).localeCompare(y.s.date + y.s.heureDebut)),
    [donnees.activites],
  );

  if (!maintenant) return <p className="pl-petit">{t.chargement}</p>;
  const aujourdhui = maintenant.date;
  // Une activité sans public coché est « tout public » : elle reste visible quel que soit le public choisi.
  const pourPublic = (a: Activite) => !publicChoisi || !a.publics.length || a.publics.includes(publicChoisi);
  const garderActivite = (a: Activite) => (filtre === "toutes" || a.categorie_id === filtre) && pourPublic(a);
  const garder = (o: Occurrence) => garderActivite(o.a);
  const publicsUtilises = publicsCibles.filter((p) => toutes.some((o) => o.a.publics.includes(p) && o.s.date >= aujourdhui));
  const aVenir = toutes.filter((o) => o.s.date >= aujourdhui && garder(o));
  const utilisees = donnees.categories.filter((c) => !c.masquee && toutes.some((o) => o.a.categorie_id === c.id && o.s.date >= aujourdhui));

  return (
    <div className="pl">
      {donnees.exemple && (
        <p className="pl-exemple" role="note">
          Aperçu avec des données d&apos;EXEMPLE (la base du planning n&apos;est pas encore installée). Rien de tout ceci n&apos;est publié.
        </p>
      )}

      <div className="pl-barre">
        <div className="pl-vues" role="group" aria-label={`${t.liste} / ${t.calendrier}`}>
          <button type="button" aria-pressed={vue === "liste"} onClick={() => setVue("liste")}><IconePlanning nom="liste" taille={18} /> {t.liste}</button>
          <button type="button" aria-pressed={vue === "calendrier"} onClick={() => setVue("calendrier")}><IconePlanning nom="calendrier" taille={18} /> {t.calendrier}</button>
        </div>
        {utilisees.length > 1 && (
          <div className="pl-filtres" role="group" aria-label={t.filtrer}>
            <button type="button" aria-pressed={filtre === "toutes"} onClick={() => setFiltre("toutes")}>{t.toutes}</button>
            {utilisees.map((c) => (
              <button key={c.id} type="button" aria-pressed={filtre === c.id} onClick={() => setFiltre(c.id)}>
                <IconePlanning nom={c.icone} taille={16} /> {c.nom[lang]}
              </button>
            ))}
          </div>
        )}
        {publicsUtilises.length > 0 && (
          <div className="pl-filtres pl-filtres-public" role="group" aria-label={t.filtrerPublic}>
            <span className="pl-filtres-titre">{t.filtrerPublic}</span>
            <button type="button" aria-pressed={publicChoisi === null} onClick={() => setPublicChoisi(null)}>{t.tousPublics}</button>
            {publicsUtilises.map((p) => (
              <button key={p} type="button" aria-pressed={publicChoisi === p} onClick={() => setPublicChoisi(p)}>{t.publics[p]}</button>
            ))}
          </div>
        )}
      </div>

      {vue === "liste" ? (
        <VueListe activites={donnees.activites.filter(garderActivite)} occurrences={aVenir}
          maintenant={maintenant} categories={categories} lang={lang} vide={filtre !== "toutes" ? t.aucuneFiltre : publicChoisi ? t.aucunPublic : t.aucune} />
      ) : (
        <Calendrier occurrences={toutes.filter(garder)} mois={mois ?? aujourdhui.slice(0, 7)} setMois={(m) => { setMois(m); setJour(null); }}
          jour={jour ?? (mois === null ? aujourdhui : null)} setJour={setJour} aujourdhui={aujourdhui} categories={categories} lang={lang} />
      )}

      <DejaRealise activites={donnees.activites} categories={categories} aujourdhui={aujourdhui} lang={lang} />
    </div>
  );
}

function Ligne({ o, categories, lang, maintenant }: { o: Occurrence; categories: Map<string, Categorie>; lang: Locale; maintenant: { date: string; heure: string } }) {
  const t = textesPlanning[lang];
  const c = o.a.categorie_id ? categories.get(o.a.categorie_id) : undefined;
  const enCours = !o.s.annulee && o.s.date === maintenant.date && o.s.heureDebut <= maintenant.heure && (o.s.heureFin ?? o.s.heureDebut) > maintenant.heure;
  const lieu = o.a.lieu_type === "mme" ? (o.s.lieu && o.s.lieu !== o.a.lieu ? o.s.lieu : t.aLaMme) : (o.s.lieu && o.s.lieu !== o.a.lieu ? o.s.lieu : lieuEn(o.a, lang));
  return (
    <li data-visite={o.a.inscription_en_ligne ? "en-ligne" : undefined} className={`pl-ligne${o.s.annulee ? " pl-annulee" : ""}${o.a.temps_fort ? " pl-ligne-fort" : ""}`}>
      <span className="pl-tuile" style={c ? { background: couleurs[c.couleur].fond, color: couleurs[c.couleur].texte } : undefined}>
        <small>{formatDate(o.s.date, lang, { weekday: "short" })}</small>
        <b>{formatDate(o.s.date, lang, { day: "numeric" })}</b>
      </span>
      <span className="pl-ligne-corps">
        <span className="pl-ligne-haut">
          <Link href={href(lang, `/actions/planning/${o.a.id}`)} className="pl-ligne-titre">{o.a.titre[lang]}</Link>
          {o.s.annulee ? <span className="pl-etiquette pl-etiquette-annule">{t.annule}</span>
            : enCours ? <span className="pl-etiquette pl-etiquette-direct">{t.enCeMoment}</span>
            : o.s.deplacee ? <span className="pl-etiquette">{t.deplace}</span>
            : o.a.temps_fort ? <span className="pl-etiquette pl-etiquette-fort"><IconePlanning nom="etoile" taille={14} /> {t.tempsFort}</span>
            : c ? <PastilleCategorie c={c} lang={lang} /> : null}
        </span>
        <span className="pl-meta">
          <span><IconePlanning nom="horloge" taille={16} /> {formatPlage(o.s.heureDebut, o.s.heureFin, lang)}</span>
          <span><IconePlanning nom={o.a.lieu_type === "mme" ? "maison" : "dehors"} taille={16} /> {lieu}</span>
          {o.a.gratuit && <span>{t.gratuit}</span>}
          {estHebdo(o.a) && <span className="pl-etiquette pl-etiquette-hebdo"><IconePlanning nom="repete" taille={14} /> {t.chaqueSemaine}</span>}
          {o.a.repetition.frequence === "mois" && <span><IconePlanning nom="repete" taille={16} /> {resumeRegle({ ...o.a.repetition, fin: { type: "nombre", n: 0 } }, lang).replace(/, 0 (fois|keer|times)$/, "")}</span>}
          {o.a.anime_par[lang] && <span>{t.avec(o.a.anime_par[lang])}</span>}
          {o.a.inscription_requise && <span className={`pl-etiquette${placesRestantes(o.a, o.s.dateOrigine) === 0 ? " pl-etiquette-annule" : ""}`}>{etiquetteInscription(o.a, t, o.s.dateOrigine)}</span>}
        </span>
      </span>
    </li>
  );
}

/** « Inscription obligatoire », « 4 places restantes sur 30 » ou « Complet ». */
function etiquetteInscription(a: Activite, t: (typeof textesPlanning)[Locale], date?: string) {
  const n = placesRestantes(a, date);
  if (n === 0) return a.inscription_en_ligne && a.liste_attente && !a.inscriptions_fermees ? t.completAttente : t.complet;
  return n !== null ? t.restantes(n, a.places) : a.inscription_souhaitee ? t.inscriptionSouhaitee : a.inscription_en_ligne && !a.inscriptions_fermees ? t.inscriptionEnLigne : t.inscriptionObligatoire;
}

const estHebdo = (a: Activite) => a.repetition.frequence === "semaine" && !a.temps_fort;

function VueListe({ activites, occurrences, maintenant, categories, lang, vide }: {
  activites: Activite[]; occurrences: Occurrence[]; maintenant: { date: string; heure: string };
  categories: Map<string, Categorie>; lang: Locale; vide: string;
}) {
  const t = textesPlanning[lang];
  const auj = maintenant.date;
  if (!occurrences.length) return <p className="pl-vide">{vide}</p>;

  // 1. Temps forts déjà annoncés (aussi longtemps à l'avance que voulu)
  const forts = activites.flatMap((a) => { const s = tempsFortAnnonce(a, auj); return s ? [{ a, s }] : []; })
    .sort((x, y) => x.s.date.localeCompare(y.s.date));
  // 2. Activités hebdomadaires : une ligne chacune
  const hebdos = activites.filter(estHebdo).flatMap((a) => {
    const s = seances(a).filter((x) => x.date >= auj);
    const prochaine = s.find((x) => !x.annulee);
    return prochaine ? [{ a, s, prochaine }] : [];
  }).sort((x, y) => (jourSemaine(x.prochaine.date) * 10000 + Number(x.a.heure_debut.replace(":", ""))) - (jourSemaine(y.prochaine.date) * 10000 + Number(y.a.heure_debut.replace(":", ""))));
  // 3. Agenda : toutes les séances, par date, y compris celles des activités hebdomadaires
  //    (décision de Michaël du 14/12/2026 : l'agenda doit montrer tout ce qui a lieu chaque mois).
  const court = (d: string) => formatDate(d, lang, { day: "numeric", month: "short" });

  return (
    <>
      {forts.length > 0 && (
        <section className="pl-partie" aria-labelledby="pl-forts">
          <h2 id="pl-forts" className="pl-partie-titre pl-partie-fort"><IconePlanning nom="etoile" taille={18} /> {t.neManquer}</h2>
          <ul className="pl-forts">
            {forts.map(({ a, s }) => (
              <li key={a.id} className="pl-fort" data-visite={a.inscription_en_ligne ? "en-ligne" : undefined}>
                <span className="pl-tuile pl-tuile-fort">
                  <small>{formatDate(s.date, lang, { weekday: "short" })}</small>
                  <b>{formatDate(s.date, lang, { day: "numeric" })}</b>
                  <small>{formatDate(s.date, lang, { month: "short" })}</small>
                </span>
                <span className="pl-ligne-corps">
                  <Link href={href(lang, `/actions/planning/${a.id}`)} className="pl-ligne-titre">{a.titre[lang]}</Link>
                  {a.description[lang] && <span className="pl-fort-resume">{a.description[lang]}</span>}
                  <span className="pl-meta">
                    <span><IconePlanning nom="horloge" taille={16} /> {formatPlage(s.heureDebut, s.heureFin, lang)}</span>
                    <span><IconePlanning nom={a.lieu_type === "mme" ? "maison" : "dehors"} taille={16} /> {a.lieu_type === "mme" ? t.aLaMme : s.lieu && s.lieu !== a.lieu ? s.lieu : lieuEn(a, lang)}</span>
                  </span>
                  {a.anime_par[lang] && <span className="pl-petit">{t.avec(a.anime_par[lang])}</span>}
                  {a.inscription_requise && <Inscription a={a} lang={lang} lienFiche={`${href(lang, `/actions/planning/${a.id}`)}#titre-inscription`} />}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hebdos.length > 0 && (
        <section className="pl-partie" aria-labelledby="pl-hebdo">
          <h2 id="pl-hebdo" className="pl-partie-titre pl-partie-hebdo"><IconePlanning nom="repete" taille={18} /> {t.chaqueSemaine}</h2>
          <ul className="pl-liste">
            {hebdos.map(({ a, s, prochaine }) => {
              const c = a.categorie_id ? categories.get(a.categorie_id) : undefined;
              const fenetre = ajouterJours(auj, 56);
              const changements = s.filter((x) => (x.annulee || x.deplacee) && x.date < fenetre).slice(0, 2);
              const derniere = s.at(-1)?.date;
              const enCours = prochaine.date === auj && prochaine.heureDebut <= maintenant.heure && (prochaine.heureFin ?? prochaine.heureDebut) > maintenant.heure;
              return (
                <li key={a.id} className="pl-ligne" data-visite={a.inscription_en_ligne ? "en-ligne" : undefined}>
                  <span className="pl-icone-ronde" style={c ? { background: couleurs[c.couleur].fond, color: couleurs[c.couleur].texte } : undefined}>
                    <IconePlanning nom={c?.icone ?? "repete"} />
                  </span>
                  <span className="pl-ligne-corps">
                    <span className="pl-ligne-haut">
                      <Link href={href(lang, `/actions/planning/${a.id}`)} className="pl-ligne-titre">{a.titre[lang]}</Link>
                      {enCours ? <span className="pl-etiquette pl-etiquette-direct">{t.enCeMoment}</span> : c ? <PastilleCategorie c={c} lang={lang} /> : null}
                    </span>
                    <span className="pl-meta">
                      <span><IconePlanning nom="horloge" taille={16} /> {resumeHebdo(a.repetition, lang)}, {formatPlage(a.heure_debut, a.heure_fin, lang)}</span>
                      <span><IconePlanning nom={a.lieu_type === "mme" ? "maison" : "dehors"} taille={16} /> {a.lieu_type === "mme" ? t.aLaMme : lieuEn(a, lang)}</span>
                      {a.anime_par[lang] && <span>{t.avec(a.anime_par[lang])}</span>}
                    </span>
                    <span className="pl-meta">
                      {prochaine.date !== auj && <span>{t.prochaine(formatDate(prochaine.date, lang, { weekday: "short", day: "numeric", month: "short" }))}</span>}
                      {changements.map((x) => (
                        <span key={x.dateOrigine} className={`pl-etiquette${x.annulee ? " pl-etiquette-annule" : ""}`}>
                          {x.annulee ? t.pasDeSeance(court(x.dateOrigine)) : t.changementLe(court(x.dateOrigine))}
                        </span>
                      ))}
                      {derniere && derniere < fenetre && <span>{t.derniere(court(derniere))}</span>}
                      {a.inscription_requise && <span className={`pl-etiquette${placesRestantes(a, prochaine.dateOrigine) === 0 ? " pl-etiquette-annule" : ""}`}>{etiquetteInscription(a, t, prochaine.dateOrigine)}</span>}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Agenda occurrences={occurrences} maintenant={maintenant} categories={categories} lang={lang} />
    </>
  );
}

// ---------- Agenda : un mois à la fois, tout le mois ou semaine par semaine (décision de Michaël du 14/12/2026) ----------
// Par défaut : la semaine en cours ; si elle est vide (vacances…), la prochaine semaine qui a des activités.
const lundiDe = (d: string) => ajouterJours(d, -jourSemaine(d));

function Agenda({ occurrences, maintenant, categories, lang }: {
  occurrences: Occurrence[]; maintenant: { date: string; heure: string }; categories: Map<string, Categorie>; lang: Locale;
}) {
  const t = textesPlanning[lang];
  const auj = maintenant.date;
  const premiere = occurrences[0]?.s.date ?? auj;
  const [mode, setMode] = useState<"semaine" | "mois">("semaine");
  const [lundi, setLundi] = useState(() => lundiDe(premiere < auj ? auj : premiere));
  const [mois, setMois] = useState(() => (premiere < auj ? auj : premiere).slice(0, 7));
  const moisDispo = [...new Set(occurrences.map((o) => o.s.date.slice(0, 7)))].slice(0, 12);
  const derniere = occurrences.at(-1)?.s.date ?? auj;
  const dimanche = ajouterJours(lundi, 6);
  const visibles = mode === "semaine"
    ? occurrences.filter((o) => o.s.date >= lundi && o.s.date <= dimanche)
    : occurrences.filter((o) => o.s.date.startsWith(mois));
  // Choisir un mois : en mode semaine, aller à la première semaine de ce mois qui a des activités.
  const choisirMois = (m: string) => {
    setMois(m);
    const o = occurrences.find((x) => x.s.date.startsWith(m));
    if (o) setLundi(lundiDe(o.s.date));
  };
  const changerSemaine = (n: number) => setLundi(ajouterJours(lundi, n * 7));
  const moisAffiche = mode === "semaine" ? (lundi < auj ? auj : lundi).slice(0, 7) : mois;
  const parJourVide = !visibles.length;
  const fin = (d: string) => formatDate(d, lang, { day: "numeric", month: "long" });

  return (
    <section className="pl-partie" aria-labelledby="pl-agenda">
      <h2 id="pl-agenda" className="pl-partie-titre"><IconePlanning nom="calendrier" taille={18} /> {t.agenda}</h2>
      {moisDispo.length > 1 && (
        <div className="pl-filtres pl-agenda-mois" role="group" aria-label={t.choisirMoisAgenda}>
          {moisDispo.map((m) => (
            <button key={m} type="button" aria-pressed={moisAffiche === m} onClick={() => choisirMois(m)}>
              {formatDate(m + "-01", lang, { month: "long", ...(m.slice(0, 4) !== auj.slice(0, 4) ? { year: "numeric" } : {}) })}
            </button>
          ))}
        </div>
      )}
      <div className="pl-agenda-barre">
        <div className="pl-vues" role="group" aria-label={`${t.parSemaine} / ${t.toutLeMois}`}>
          <button type="button" aria-pressed={mode === "semaine"} onClick={() => setMode("semaine")}>{t.parSemaine}</button>
          <button type="button" aria-pressed={mode === "mois"} onClick={() => { setMode("mois"); setMois(moisAffiche); }}>{t.toutLeMois}</button>
        </div>
        {mode === "semaine" ? (
          <div className="pl-agenda-nav">
            <button type="button" onClick={() => changerSemaine(-1)} disabled={lundi <= lundiDe(auj)} aria-label={t.semainePrecedente}>‹</button>
            <strong aria-live="polite">{t.semaineDu(formatDate(lundi, lang, { day: "numeric" }), fin(dimanche))}</strong>
            <button type="button" onClick={() => changerSemaine(1)} disabled={dimanche >= derniere} aria-label={t.semaineSuivante}>›</button>
          </div>
        ) : (
          <strong className="pl-agenda-nav" aria-live="polite">{formatDate(mois + "-01", lang, { month: "long", year: "numeric" })}</strong>
        )}
      </div>
      {parJourVide ? <p className="pl-petit">{mode === "semaine" ? t.rienCetteSemaine : t.rienCeMois}</p> : (
        <ul className="pl-liste">{visibles.map((o) => <Ligne key={o.a.id + o.s.dateOrigine} o={o} categories={categories} lang={lang} maintenant={maintenant} />)}</ul>
      )}
    </section>
  );
}

function Calendrier({ occurrences, mois, setMois, jour, setJour, aujourdhui, categories, lang }: {
  occurrences: Occurrence[]; mois: string; setMois: (m: string) => void; jour: string | null; setJour: (j: string) => void;
  aujourdhui: string; categories: Map<string, Categorie>; lang: Locale;
}) {
  const t = textesPlanning[lang];
  const premier = mois + "-01";
  const decalage = jourSemaine(premier);
  const nbJours = new Date(Date.UTC(Number(mois.slice(0, 4)), Number(mois.slice(5, 7)), 0)).getUTCDate();
  const autreMois = (d: number) => { const x = new Date(Date.UTC(Number(mois.slice(0, 4)), Number(mois.slice(5, 7)) - 1 + d, 1)); return x.toISOString().slice(0, 7); };
  const parJour = new Map<string, Occurrence[]>();
  for (const o of occurrences) if (o.s.date.startsWith(mois)) parJour.set(o.s.date, [...(parJour.get(o.s.date) ?? []), o]);
  const duJour = jour ? parJour.get(jour) ?? [] : [];
  const nomMois = formatDate(premier, lang, { month: "long", year: "numeric" });

  return (
    <section className="pl-cal" aria-label={`${t.calendrier} · ${nomMois}`}>
      <div className="pl-cal-tete">
        <button type="button" onClick={() => setMois(autreMois(-1))} aria-label={t.moisPrecedent}>‹</button>
        <h2 className="pl-mois-titre" aria-live="polite">{nomMois}</h2>
        <button type="button" onClick={() => setMois(autreMois(1))} aria-label={t.moisSuivant}>›</button>
      </div>
      <div className="pl-cal-grille">
        <div className="pl-cal-rangee">
          {t.joursCourts.map((j) => <span key={j} aria-hidden="true" className="pl-cal-jsem">{j}</span>)}
        </div>
        {Array.from({ length: Math.ceil((decalage + nbJours) / 7) }, (_, rangee) => (
          <div className="pl-cal-rangee" key={rangee}>
            {Array.from({ length: 7 }, (_, col) => {
              const n = rangee * 7 + col - decalage + 1;
              if (n < 1 || n > nbJours) return <span key={col} className="pl-cal-vide" />;
              const d = `${mois}-${String(n).padStart(2, "0")}`;
              const os = parJour.get(d) ?? [];
              const actives = os.filter((o) => !o.s.annulee);
              return (
                <button key={col} type="button" aria-pressed={jour === d}
                  className={`pl-cal-jour${d === aujourdhui ? " pl-cal-auj" : ""}${d < aujourdhui ? " pl-cal-passe" : ""}`}
                  aria-label={`${formatDate(d, lang)}${actives.length ? ` · ${actives.length}` : ""}`} onClick={() => setJour(d)}>
                  <span>{n}</span>
                  <span className="pl-points" aria-hidden="true">
                    {actives.slice(0, 4).map((o) => {
                      const c = o.a.categorie_id ? categories.get(o.a.categorie_id) : undefined;
                      return <i key={o.a.id} className={o.a.temps_fort ? "pl-point-fort" : undefined} style={{ background: c ? couleurs[c.couleur].point : "var(--bordeaux)" }} />;
                    })}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="pl-cal-jourdetail" aria-live="polite">
        {!jour ? <p className="pl-petit">{t.choisirJour}</p> : (
          <>
            <h3 className="pl-mois-titre">{formatDate(jour, lang)}</h3>
            {duJour.length ? (
              <ul className="pl-liste">{duJour.map((o) => <Ligne key={o.a.id + o.s.dateOrigine} o={o} categories={categories} lang={lang} maintenant={{ date: aujourdhui, heure: "" }} />)}</ul>
            ) : <p className="pl-petit">{t.rienCeJour}</p>}
          </>
        )}
      </div>
    </section>
  );
}

function DejaRealise({ activites, categories, aujourdhui, lang }: { activites: Activite[]; categories: Map<string, Categorie>; aujourdhui: string; lang: Locale }) {
  const t = textesPlanning[lang];
  const ilYAUnAn = ajouterJours(aujourdhui, -365);
  const passees = activites.flatMap((a) => {
    if (!a.vitrine) return [];
    const s = seances(a).filter((x) => !x.annulee);
    const derniere = s.at(-1)?.date;
    if (!derniere || derniere >= aujourdhui || derniere < ilYAUnAn) return [];
    return [{ a, s, derniere }];
  }).sort((x, y) => y.derniere.localeCompare(x.derniere));
  if (!passees.length) return null;
  const mois = (d: string) => formatDate(d, lang, { month: "long", year: "numeric" });
  return (
    <section className="pl-passe" aria-labelledby="pl-passe-titre">
      <h2 id="pl-passe-titre">{t.dejaRealise}</h2>
      <p className="pl-petit">{t.dejaRealiseTexte}</p>
      <ul className="pl-passe-grille">
        {passees.map(({ a, s }) => {
          const c = a.categorie_id ? categories.get(a.categorie_id) : undefined;
          return (
            <li key={a.id}>
              {c && <PastilleCategorie c={c} lang={lang} />}
              <strong>{a.titre[lang]}</strong>
              <span className="pl-petit">
                {s.length === 1 ? t.uneSeance(formatDate(s[0].date, lang, { day: "numeric", month: "long", year: "numeric" }))
                  : t.seancesDu(s.length, mois(s[0].date), mois(s[s.length - 1].date))}
              </span>
              {a.description[lang] && <span>{a.description[lang]}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
