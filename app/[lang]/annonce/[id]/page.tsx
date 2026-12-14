// Page d'une annonce publiée : pour la partager (lien dans la newsletter, sur Facebook…) ou la relire après avoir
// fermé la fenêtre. Disponible pendant la période de l'annonce seulement ; jamais indexée par Google (contenu temporaire).
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlocsContenu from "@/components/BlocsContenu";
import { getDictionnaire } from "@/content/dictionnaires";
import { hasLocale, href, locales, type Locale } from "@/lib/i18n";
import { versPublic } from "@/lib/popup";
import { popupsPublies } from "@/lib/popup-public";

export async function generateStaticParams() {
  const popups = await popupsPublies();
  const ids = popups.length ? popups.map((p) => p.id) : ["00000000-0000-4000-a000-000000000000"];
  return locales.flatMap((lang) => ids.map((id) => ({ lang, id })));
}

async function trouver(lang: string, id: string) {
  if (!hasLocale(lang) || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const p = (await popupsPublies()).find((x) => x.id === id && x.titre?.[lang]?.trim());
  return p ? { p: versPublic(p, lang), lang: lang as Locale } : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/annonce/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const x = await trouver(lang, id);
  return { robots: { index: false, follow: true }, ...(x ? { title: x.p.titre } : {}) };
}

export default function Page({ params }: PageProps<"/[lang]/annonce/[id]">) {
  return (
    <Suspense>
      <Contenu params={params} />
    </Suspense>
  );
}

async function Contenu({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  const x = await trouver(lang, id);
  if (!x) notFound();
  const { p } = x;
  const dict = getDictionnaire(x.lang);
  const adresse = p.bouton !== "aucun" ? p.adresse : null;
  return (
    <section className="wrap section">
      <nav aria-label={dict.commun.filAriane} className="fil-ariane">
        <ol>
          <li><Link href={href(x.lang)}>{dict.commun.accueil}</Link></li>
          <li aria-current="page">{p.titre}</li>
        </ol>
      </nav>
      <article className="annonce-page">
        <h1 className="titre-page">{p.titre}</h1>
        <div className="annonce-contenu">
          <BlocsContenu blocs={p.blocs} lang={x.lang} />
        </div>
        {adresse && (
          <p>
            <a className="bouton bouton-plein" href={adresse} {...(adresse.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{p.boutonTexte}</a>
          </p>
        )}
      </article>
    </section>
  );
}
