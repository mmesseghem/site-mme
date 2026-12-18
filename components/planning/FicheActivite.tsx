// Fiche d'une activité : sert à la fois pour l'aperçu de l'éditeur et pour la page publique de l'activité.
import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import { getDictionnaire } from "@/content/dictionnaires";
import { textesPlanning } from "@/content/planning";
import IconePlanning from "@/components/IconesPlanning";
import TexteBloc from "@/components/TexteRiche";
import { BlocPhotoAffiche, BlocSeparation, estBlocPhoto } from "@/components/ApercuNumero";
import { couleurs, lieuEn, formatDate, formatPlage, placesRestantes, resumeRegle, type Activite, type Categorie, type Seance } from "@/lib/planning";

const aNoter: Record<Locale, string> = { fr: "À NOTER", nl: "OM TE ONTHOUDEN", en: "PLEASE NOTE" };
const sujetInscription: Record<Locale, string> = { fr: "Inscription", nl: "Inschrijving", en: "Registration" };

// Adresses e-mail et numéros de téléphone belges (02 424 25 40, 0470 12 34 56, +32 2 …) d'un texte libre.
const RE_CONTACT = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|((?:\+32 ?|0)\d(?:[ ./]?\d){7,8})/g; // 9 ou 10 chiffres : une date (01/01/2026) n'en a que 8

/**
 * Texte des infos d'inscription, avec les adresses e-mail et les numéros de téléphone cliquables.
 * L'e-mail s'ouvre dans la messagerie de la personne, avec le sujet « Inscription : titre de l'activité ».
 * Rien ne passe par le site : aucune donnée n'est recueillie ici.
 */
export function TexteContact({ texte, titre, lang }: { texte: string; titre: string; lang: Locale }) {
  const morceaux: React.ReactNode[] = [];
  let dernier = 0;
  for (const m of texte.matchAll(RE_CONTACT)) {
    const i = m.index ?? 0;
    if (i > dernier) morceaux.push(texte.slice(dernier, i));
    if (m[1]) {
      const sujet = encodeURIComponent(`${sujetInscription[lang]} : ${titre}`);
      morceaux.push(<a key={i} href={`mailto:${m[1]}?subject=${sujet}`}>{m[1]}</a>);
    } else {
      morceaux.push(<a key={i} href={`tel:${m[2].replace(/[ ./]/g, "").replace(/^0/, "+32")}`}>{m[2]}</a>);
    }
    dernier = i + m[0].length;
  }
  if (dernier < texte.length) morceaux.push(texte.slice(dernier));
  return <>{morceaux}</>;
}

export function PastilleCategorie({ c, lang }: { c: Pick<Categorie, "nom" | "couleur" | "icone">; lang: Locale }) {
  const k = couleurs[c.couleur];
  return (
    <span className="pl-categorie" style={{ background: k.fond, color: k.texte }}>
      <IconePlanning nom={c.icone} taille={15} /> {c.nom[lang]}
    </span>
  );
}

/**
 * Mention « inscription » d'une activité.
 * Inscription en ligne : « Inscription en ligne » + lien vers le formulaire ; l'autre façon de s'inscrire (texte libre,
 * souvent un e-mail) n'apparaît que sur la page de l'activité, en second (« Autre possibilité »), pour que les gens
 * utilisent le formulaire plutôt que d'écrire. Sinon : « Inscription obligatoire » + comment s'inscrire.
 */
export function Inscription({ a, lang, lienFiche, surLaFiche = false }: { a: Activite; lang: Locale; lienFiche?: string; surLaFiche?: boolean }) {
  const t = textesPlanning[lang];
  const restantes = placesRestantes(a); // séance par séance : null (le détail est dans le formulaire)
  const complet = restantes === 0;
  const enLigne = a.inscription_en_ligne && !a.inscriptions_fermees;
  const avant = a.inscription_avant ? formatDate(a.inscription_avant, lang, { day: "numeric", month: "long" }) : null;
  const morceaux = complet ? [] : [
    a.inscription_souhaitee ? t.inscriptionSouhaitee
      : enLigne ? (avant ? t.inscriptionEnLigneAvant(avant) : t.inscriptionEnLigne) : (avant ? t.inscriptionAvant(avant) : t.inscriptionObligatoire),
    restantes !== null ? t.restantes(restantes, a.places) : a.places ? t.places(a.places) : null,
  ].filter(Boolean);
  const autre = a.infos_inscription[lang];
  if (complet) return <span className="pl-inscription pl-complet"><strong>{a.inscription_en_ligne && a.liste_attente && !a.inscriptions_fermees ? t.completAttente : t.complet}</strong></span>;
  return (
    <span className="pl-inscription">
      <IconePlanning nom="creatif" taille={16} /> <strong>{morceaux.join(" · ")}</strong>
      {enLigne ? (
        <>
          {lienFiche && <span><a href={lienFiche} className="pl-lien-inscrire">{t.sInscrireEnLigne} →</a></span>}
          {surLaFiche && autre && <span className="pl-petit">{t.autrePossibilite} <TexteContact texte={autre} titre={a.titre[lang]} lang={lang} /></span>}
        </>
      ) : (
        autre && <span><TexteContact texte={autre} titre={a.titre[lang]} lang={lang} /></span>
      )}
    </span>
  );
}

export default function FicheActivite({ a, categorie, lang, toutesSeances, aujourdhui, lienAgenda }: {
  a: Activite; categorie: Categorie | null; lang: Locale; toutesSeances: Seance[]; aujourdhui: string | null; lienAgenda?: string;
}) {
  const t = textesPlanning[lang];
  const aVenir = toutesSeances.filter((s) => !aujourdhui || s.date >= aujourdhui);
  const montrees = aVenir.slice(0, 6);
  return (
    <article className="pl-fiche" lang={lang}>
      <header className="pl-fiche-tete">
        <span style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {a.temps_fort && <span className="pl-etiquette pl-etiquette-fort"><IconePlanning nom="etoile" taille={14} /> {t.tempsFort}</span>}
          {categorie && <PastilleCategorie c={categorie} lang={lang} />}
        </span>
        <h1 className="pl-fiche-titre">{a.titre[lang] || "…"}</h1>
        {a.description[lang] && <p className="pl-fiche-resume">{a.description[lang]}</p>}
      </header>

      <div className="pl-fiche-grille">
        <div className="pl-fiche-texte">
          {a.blocs.map((b) => {
            const x = b.textes[lang];
            if (estBlocPhoto(b)) return <BlocPhotoAffiche key={b.id} b={b} langue={lang} />;
            if (b.type === "separateur") return <BlocSeparation key={b.id} b={b} />;
            if (b.type === "titre") return <h2 key={b.id} className="numero-intertitre">{x}</h2>;
            if (b.type === "encadre") return <div key={b.id} className="numero-encadre"><span>{aNoter[lang]}</span><TexteBloc valeur={x} encadre /></div>;
            if (b.type === "bouton") return (
              <p key={b.id}>
                <a className="bouton bouton-plein" href={b.lien || "#"} {...(b.lien?.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{x || "…"}</a>
              </p>
            );
            return <TexteBloc key={b.id} valeur={x} />;
          })}
        </div>

        <aside className="pl-fiche-infos" aria-label={t.infoPratique}>
          <dl>
            <div><dt><IconePlanning nom="repete" /> {t.quand}</dt><dd>{resumeRegle(a.repetition, lang)}<br />{formatPlage(a.heure_debut, a.heure_fin, lang)}</dd></div>
            <div><dt><IconePlanning nom={a.lieu_type === "mme" ? "maison" : "dehors"} /> {t.ou}</dt>
              <dd>{a.lieu_type === "mme" ? <>{t.aLaMme}<br />Rue Esseghem 24, 1090 Jette{a.lieu ? <><br />{lieuEn(a, lang)}</> : null}</> : lieuEn(a, lang)}</dd></div>
            {a.anime_par[lang] && <div><dt><IconePlanning nom="discussion" /> {t.animePar}</dt><dd>{a.anime_par[lang]}</dd></div>}
            {/* Pôles concernés (0017) : lien vers la page de chaque pôle. */}
            {a.poles.length > 0 && (
              <div><dt><IconePlanning nom="groupe" /> {t.proposePar}</dt>
                <dd>{a.poles.map((p, i) => <span key={p}>{i > 0 ? ", " : ""}<Link href={href(lang, `/equipe/${p}`)}>{getDictionnaire(lang).poles[p]}</Link></span>)}</dd></div>
            )}
            {(a.publics.length > 0 || a.public_vise[lang]) && (
              <div><dt><IconePlanning nom="public" /> {t.pourQui}</dt>
                <dd>{a.publics.map((p) => t.publics[p]).join(" · ")}{a.publics.length > 0 && a.public_vise[lang] ? <br /> : null}{a.public_vise[lang]}</dd></div>
            )}
            <div><dt><IconePlanning nom="info" /> {t.prix}</dt><dd>{a.gratuit ? t.gratuit : a.prix}</dd></div>
            {a.inscription_requise && <div><dt><IconePlanning nom="creatif" /> {t.inscription}</dt><dd><Inscription a={a} lang={lang} lienFiche="#titre-inscription" surLaFiche /></dd></div>}
          </dl>
          {montrees.length > 0 && (
            <>
              <h2 className="pl-fiche-sous">{t.prochainesDates}</h2>
              <ul className="pl-fiche-dates">
                {montrees.map((s) => (
                  <li key={s.dateOrigine} className={s.annulee ? "pl-annulee" : undefined}>
                    <span className="pl-date-texte">{formatDate(s.date, lang)}</span>
                    <span>{formatPlage(s.heureDebut, s.heureFin, lang)}{s.lieu && s.lieu !== a.lieu ? ` · ${s.lieu}` : ""}</span>
                    {s.annulee && <span className="pl-etiquette pl-etiquette-annule">{t.annule}</span>}
                    {s.deplacee && <span className="pl-etiquette">{t.deplace}</span>}
                  </li>
                ))}
              </ul>
              {aVenir.length > montrees.length && <p className="pl-petit">{t.autresDates(aVenir.length - montrees.length)}</p>}
            </>
          )}
          {lienAgenda && montrees.length > 0 && (
            <a className="bouton bouton-contour" href={lienAgenda} download>
              <IconePlanning nom="calendrier" /> {t.ajouterAgenda}
            </a>
          )}
        </aside>
      </div>
    </article>
  );
}
