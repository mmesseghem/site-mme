// Page d'ensemble « L'équipe » : le trombinoscope (sphère sur ordinateur, liste partout).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Trombinoscope from "@/components/Trombinoscope";
import { getDictionnaire } from "@/content/dictionnaires";
import { textesTrombi } from "@/content/trombinoscope";
import { hasLocale, href, locales } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/equipe">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: textesTrombi[lang].titre } : {};
}

export default async function Equipe({ params }: PageProps<"/[lang]/equipe">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionnaire(lang);
  const t = textesTrombi[lang];

  return (
    <>
      <section className="page-entete">
        <div className="wrap">
          <nav aria-label={dict.commun.filAriane} className="fil-ariane">
            <ol>
              <li>
                <Link href={href(lang)}>{dict.commun.accueil}</Link>
              </li>
              <li aria-current="page">{t.titre}</li>
            </ol>
          </nav>
          <h1 className="titre-page">{t.titre}</h1>
          <p className="page-soustitre">{t.intro}</p>
        </div>
      </section>
      <section className="wrap section">
        <Trombinoscope lang={lang} />
      </section>
    </>
  );
}
