// Page de détail d'une activité « Petite enfance » : texte complet et grand diaporama avec vignettes.
import type { Metadata } from "next";
import { alternatesPour } from "@/lib/referencement";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Contenu from "@/components/Contenu";
import Diaporama from "@/components/Diaporama";
import BasPetiteEnfance from "@/components/BasPetiteEnfance";
import { getDictionnaire } from "@/content/dictionnaires";
import { activites, textesPE, trouverActivite } from "@/content/petite-enfance";
import { hasLocale, href, locales } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.flatMap((lang) => activites.map((a) => ({ lang, activite: a.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/actions/petite-enfance/[activite]">): Promise<Metadata> {
  const { lang, activite } = await params;
  const a = trouverActivite(activite);
  return hasLocale(lang) && a
    ? { title: a.textes[lang].titre, alternates: alternatesPour(lang, `/actions/petite-enfance/${a.slug}`) }
    : {};
}

export default async function Page({ params }: PageProps<"/[lang]/actions/petite-enfance/[activite]">) {
  const { lang, activite } = await params;
  const a = trouverActivite(activite);
  if (!hasLocale(lang) || !a) notFound();
  const dict = getDictionnaire(lang);
  const t = textesPE[lang];
  const x = a.textes[lang];
  return (
    <>
      <section className="page-entete">
        <div className="wrap">
          <nav aria-label={dict.commun.filAriane} className="fil-ariane">
            <ol>
              <li><Link href={href(lang)}>{dict.commun.accueil}</Link></li>
              <li>{dict.nav.actions}</li>
              <li><Link href={href(lang, "/actions/petite-enfance")}>{t.menu}</Link></li>
              <li aria-current="page">{x.titre}</li>
            </ol>
          </nav>
          <div className="pe-entete">
            <div>
              <h1 className="titre-page">{x.titre}</h1>
              <p className="page-soustitre">{x.reperes.join(" · ")}</p>
            </div>
            {a.logo && <Image className="pe-logo-grand" src={a.logo.src} alt="La Récré" width={a.logo.largeur} height={a.logo.hauteur} sizes="180px" />}
          </div>
        </div>
      </section>
      <section className="wrap section pe-detail">
        <div>
          <Contenu blocs={x.details} lang={lang} />
          <p className="contenu-lien"><Link href={href(lang, "/actions/petite-enfance")}>← {t.retour}</Link></p>
        </div>
        <Diaporama grand photos={a.photos.map((p) => ({ ...p, alt: p.alt[lang] }))} t={t} />
      </section>
      <section className="wrap section pe-bas-detail">
        <BasPetiteEnfance lang={lang} />
      </section>
    </>
  );
}
