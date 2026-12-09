// Page « Petite enfance et parentalité » : les trois activités pour les 0-3 ans, chacune avec un petit diaporama
// et un lien vers sa page de détail. Contenu : content/petite-enfance.ts.
import type { Metadata } from "next";
import { alternatesPour } from "@/lib/referencement";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionnaire } from "@/content/dictionnaires";
import { activites, textesPE } from "@/content/petite-enfance";
import { hasLocale, href, locales } from "@/lib/i18n";
import Diaporama from "@/components/Diaporama";
import BasPetiteEnfance from "@/components/BasPetiteEnfance";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/actions/petite-enfance">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: textesPE[lang].titre, alternates: alternatesPour(lang, "/actions/petite-enfance") } : {};
}

export default async function Page({ params }: PageProps<"/[lang]/actions/petite-enfance">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionnaire(lang);
  const t = textesPE[lang];
  return (
    <>
      <section className="page-entete">
        <div className="wrap">
          <nav aria-label={dict.commun.filAriane} className="fil-ariane">
            <ol>
              <li><Link href={href(lang)}>{dict.commun.accueil}</Link></li>
              <li>{dict.nav.actions}</li>
              <li aria-current="page">{t.menu}</li>
            </ol>
          </nav>
          <h1 className="titre-page">{t.titre}</h1>
          <p className="page-soustitre">{t.soustitre}</p>
        </div>
      </section>
      <section className="wrap section">
        <p className="pe-intro">{t.intro}</p>
        <div className="pe-activites">
          {activites.map((a) => {
            const x = a.textes[lang];
            const lien = href(lang, `/actions/petite-enfance/${a.slug}`);
            return (
              <article key={a.slug} className="pe-activite">
                <div className="pe-texte">
                  {a.logo && (
                    <Image className="pe-logo" src={a.logo.src} alt="" width={a.logo.largeur} height={a.logo.hauteur} sizes="120px" />
                  )}
                  <h2><Link href={lien}>{x.titre}</Link></h2>
                  <p>{x.accroche}</p>
                  <ul className="pe-etiquettes">
                    {x.reperes.map((r) => <li key={r} className="pe-quand">{r}</li>)}
                    {x.pratique.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                  <Link className="bouton bouton-contour pe-plus" href={lien}>{t.enSavoirPlus} →</Link>
                </div>
                <Diaporama photos={a.photos.slice(0, 5).map((p) => ({ ...p, alt: p.alt[lang] }))} t={t} />
              </article>
            );
          })}
        </div>
        <BasPetiteEnfance lang={lang} />
      </section>
    </>
  );
}
