// Page d'accueil — version B : menu de la version A ; haut de page avec les boutons empilés
// et le statut d'ouverture à côté ; bloc d'infos pratiques ; urgences ; « Je souhaite… » ;
// nos soins ; soins au forfait ; activités (toute la largeur), petite enfance (3 mini-cadres) et newsletter ; « Notre philosophie » en version courte.
import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import IconeSoin, { IconeInfo } from "@/components/Icones";
import MaisonAnimee from "@/components/MaisonAnimee";
import StatutOuverture from "@/components/StatutOuverture";
import StatutOuvertureServeur from "@/components/StatutOuvertureServeur";
import { getDictionnaire } from "@/content/dictionnaires";
import { deuxPoints, hasLocale, href } from "@/lib/i18n";
import { contact, soins, inscriptionsOuvertes } from "@/lib/site";
import { planningPublie } from "@/lib/planning-public";
import AccueilActivites from "@/components/planning/AccueilActivites";
import { AccueilNewsletter, AccueilPetiteEnfance } from "@/components/AccueilBas";
import type { Locale } from "@/lib/i18n";
import { alternatesPour } from "@/lib/referencement";

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M4 9h10M10 5l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Prochaines activités (14 jours), tirées du planning de l'espace d'administration.
async function ProchainesActivites({ lang }: { lang: Locale }) {
  const { activites, categories } = await planningPublie();
  return <AccueilActivites activites={activites} categories={categories} lang={lang} />;
}

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { alternates: alternatesPour(lang) } : {};
}

export default async function Accueil({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionnaire(lang);
  const a = dict.accueil;

  // 3e carte : « S'inscrire » si les inscriptions sont ouvertes, sinon « Trouver un numéro utile » (décision du 14/12/2026).
  const souhaits = inscriptionsOuvertes ? a.souhaits : [a.souhaits[0], a.souhaits[1], a.souhaitNumeros];
  const liensSouhaits = [
    href(lang, "/pratique/demande-medicaments"),
    href(lang, "/pratique/faq"),
    href(lang, inscriptionsOuvertes ? "/pratique/inscription" : "/pratique/numeros-utiles"),
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap grille-2">
          <div className="hero-texte">
            <span className="surtitre">{a.surtitre}</span>
            <h1>{a.titre}</h1>
            <p>{a.texte}</p>
            <div className="hero-actions" data-visite="contact">
              <div className="boutons">
                <a href={contact.telephoneLien} className="bouton bouton-plein">
                  {a.boutonAppeler}
                </a>
                <Link href={href(lang, "/pratique/demande-medicaments")} className="bouton bouton-contour">
                  {a.boutonMedic}
                </Link>
              </div>
              <Suspense fallback={<StatutOuverture t={a.statut} lang={lang} />}>
                <StatutOuvertureServeur t={a.statut} lang={lang} />
              </Suspense>
            </div>
          </div>
          <div className="hero-visuel">
            <Image
              src="/images/photos/facade-2026.jpg"
              alt={a.altFacade}
              width={1600}
              height={1024}
              sizes="(max-width: 960px) 100vw, 560px"
              priority
            />
          </div>
        </div>
      </section>

      <section className="wrap" aria-label={a.infosTitre} style={{ paddingTop: 48 }}>
        <dl className="infos-bloc">
          <div>
            <span className="infos-icone">
              <IconeInfo type="adresse" />
            </span>
            <div>
              <dt>
                {contact.rue}, {contact.ville}
              </dt>
              <dd>
                <Link href={href(lang, "/contact")}>{a.lienAcces}</Link>
              </dd>
            </div>
          </div>
          <div>
            <span className="infos-icone">
              <IconeInfo type="contact" />
            </span>
            <div>
              <dt>
                <a href={contact.telephoneLien}>{contact.telephone}</a>
              </dt>
              <dd>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </dd>
            </div>
          </div>
          <div>
            <span className="infos-icone">
              <IconeInfo type="horaires" />
            </span>
            <div>
              <dt>{a.horaires}</dt>
              <dd>{a.fermeWeekend}</dd>
            </div>
          </div>
        </dl>
      </section>

      <section className="wrap" aria-labelledby="titre-urgence" style={{ paddingTop: 24 }}>
        <div className="urgence" data-visite="urgence">
          <div>
            <h2 id="titre-urgence">{a.urgenceTitre}</h2>
            <p>{a.urgenceTexte}</p>
          </div>
          <p className="urgence-numeros">
            <a href={contact.gardeLien}>
              {a.libGarde}
              {deuxPoints(lang)}
              <strong>{contact.garde}</strong>
            </a>
            <span aria-hidden="true">·</span>
            <a href={contact.urgencesLien}>
              {a.libUrgences}
              {deuxPoints(lang)}
              <strong>{contact.urgences}</strong>
            </a>
          </p>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="titre-souhaite" style={{ paddingBottom: 0 }}>
        <h2 id="titre-souhaite" className="titre-section">
          {a.souhaitTitre}
        </h2>
        <ul className="acces" data-visite="souhaite" style={{ paddingTop: 0 }}>
          {souhaits.map((carte, i) => (
            <li key={carte.titre} className={i === 0 ? "acces-mis-en-avant" : undefined}>
              <Link href={liensSouhaits[i]}>
                <span className="acces-numero">{String(i + 1).padStart(2, "0")}</span>
                <span className="acces-titre">{carte.titre}</span>
                <span className="acces-texte">{carte.texte}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="titre-soins">
        <h2 id="titre-soins" className="titre-section">
          {a.soinsTitre}
        </h2>
        <ul className="grille-soins" data-visite="soins">
          {soins.map((s) => (
            <li key={s}>
              <Link href={href(lang, `/equipe/${s}`)}>
                <span className="soin-icone">
                  <IconeSoin soin={s} />
                </span>
                <span className="soin-nom">{dict.poles[s]}</span>
                <Fleche />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap" aria-labelledby="titre-forfait" style={{ paddingBottom: 72 }}>
        <div className="forfait" data-visite="forfait">
          <div>
            <h2 id="titre-forfait">{a.forfaitTitre}</h2>
            <p>{a.forfaitTexte}</p>
          </div>
          <Link href={href(lang, "/pratique/inscription")} className="bouton bouton-sombre">
            {a.forfaitBouton}
          </Link>
        </div>
      </section>

      <section className="wrap activites" aria-label={`${a.activitesTitre} · ${a.recreTitre} · ${a.newsTitre}`}>
        <div className="activite activite-large" data-visite="activites">
          <div className="activite-tete">
            <div>
              <h2>{a.activitesTitre}</h2>
              <p>{a.activitesTexte}</p>
            </div>
            <Link href={href(lang, "/actions/planning")}>{a.activitesLien} →</Link>
          </div>
          <Suspense fallback={<p className="activite-date">{a.prochaineDate}</p>}>
            <ProchainesActivites lang={lang} />
          </Suspense>
        </div>
        <div className="activite activite-pe" data-visite="petite-enfance">
          <h2>{a.recreTitre}</h2>
          <p>{a.recreTexte}</p>
          <AccueilPetiteEnfance lang={lang} />
          <Link href={href(lang, "/actions/petite-enfance")}>{a.recreLien} →</Link>
        </div>
        <div className="activite activite-news" data-visite="newsletter">
          <h2>{a.newsTitre}</h2>
          <Suspense fallback={null}>
            <AccueilNewsletter lang={lang} a={a} />
          </Suspense>
          <Link className="acc-news-abonner" href={href(lang, "/pratique/newsletter")}>{a.newsAbonner}</Link>
        </div>
      </section>

      <section className="philosophie" aria-labelledby="titre-philosophie">
        <MaisonAnimee />
        <div className="wrap">
          <h2 id="titre-philosophie" className="surtitre">
            {a.philoSurtitre}
          </h2>
          <p className="philosophie-citation">
            {a.philoDebut} <em>{a.philoMisEnAvant}</em>
            {a.philoFin}
          </p>
          <Link
            href={href(lang, "/philosophie")}
            className="philosophie-lien"
            aria-describedby="titre-philosophie"
          >
            {a.philoLien}
          </Link>
        </div>
      </section>
    </>
  );
}
