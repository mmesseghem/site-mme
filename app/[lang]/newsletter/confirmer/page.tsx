// Page du lien de confirmation de l'inscription à la newsletter.
// Ouvrir la page n'inscrit personne (certaines messageries ouvrent les liens toutes seules) : il faut cliquer sur le bouton.
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, href, locales, type Locale } from "@/lib/i18n";
import { lireJeton } from "@/lib/newsletter-jeton";
import { textesInscription } from "@/content/newsletter-inscription";
import BoutonConfirmer from "./BoutonConfirmer";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default function Page({ params, searchParams }: PageProps<"/[lang]/newsletter/confirmer">) {
  return (
    <section className="wrap section pl-annuler">
      <Suspense>
        <Contenu params={params} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Contenu({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { lang: l } = await params;
  if (!hasLocale(l)) notFound();
  const lang = l as Locale;
  const t = textesInscription[lang];
  const brut = (await searchParams).j;
  const jeton = typeof brut === "string" ? brut : "";
  const lu = jeton ? lireJeton(jeton) : null;
  const retour = <p><Link href={href(lang, "/pratique/newsletter")}>{t.retour}</Link></p>;
  if (lu === null) return <><h1>{t.confTitre}</h1><p>{t.confInvalide}</p>{retour}</>;
  if (lu === "expire") return <><h1>{t.confTitre}</h1><p>{t.confExpire}</p>{retour}</>;
  return (
    <>
      <h1>{t.confTitre}</h1>
      <p>{t.confTexte(lu.email)}</p>
      <BoutonConfirmer jeton={jeton} lang={lang} />
      {retour}
    </>
  );
}
