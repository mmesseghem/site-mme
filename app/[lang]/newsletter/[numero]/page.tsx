import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n";
import { numerosPublies } from "@/lib/newsletter-publique";
import ApercuNumero from "@/components/ApercuNumero";
import { alternatesPour } from "@/lib/referencement";

const formats: Record<Locale, Intl.DateTimeFormat> = {
  fr: new Intl.DateTimeFormat("fr-BE", { month: "long", year: "numeric", timeZone: "Europe/Brussels" }),
  nl: new Intl.DateTimeFormat("nl-BE", { month: "long", year: "numeric", timeZone: "Europe/Brussels" }),
  en: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Europe/Brussels" }),
};

const DERNIER = "dernier";
const aucun: Record<Locale, string> = { fr: "Les numéros paraîtront ici.", nl: "De nummers verschijnen hier.", en: "Issues will appear here." };

// Numéros déjà publiés au moment de la construction ; les suivants sont affichés à la demande.
export async function generateStaticParams() {
  const numeros = await numerosPublies();
  return [...numeros.map((n) => ({ numero: String(n.numero) })), { numero: DERNIER }];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/newsletter/[numero]">): Promise<Metadata> {
  const { lang, numero } = await params;
  if (!hasLocale(lang)) return {};
  // « dernier » : le numéro le plus récent (utilisé par la visite guidée) ; jamais indexé, l'adresse de référence reste celle du numéro.
  if (numero === DERNIER) {
    const d = (await numerosPublies())[0];
    return { robots: { index: false }, ...(d ? { title: d.titre[lang], alternates: alternatesPour(lang, `/newsletter/${d.numero}`) } : {}) };
  }
  if (!/^\d{1,5}$/.test(numero)) return {};
  const n = (await numerosPublies()).find((x) => x.numero === Number(numero));
  return n ? { title: n.titre[lang], alternates: alternatesPour(lang, `/newsletter/${n.numero}`) } : {};
}

export default function Page({ params }: PageProps<"/[lang]/newsletter/[numero]">) {
  return (
    <section className="wrap section">
        <Suspense>
          <Numero params={params} />
        </Suspense>
    </section>
  );
}

async function Numero({ params }: { params: Promise<{ lang: string; numero: string }> }) {
  const { lang, numero } = await params;
  if (!hasLocale(lang)) notFound();
  if (numero !== DERNIER && !/^\d{1,5}$/.test(numero)) notFound();
  const numeros = await numerosPublies();
  const n = numero === DERNIER ? numeros[0] : numeros.find((x) => x.numero === Number(numero));
  if (!n && numero === DERNIER) return <article className="numero"><p>{aucun[lang]}</p></article>;
  if (!n) notFound();
  return (
    <ApercuNumero titre={n.titre[lang]} blocs={n.blocs} langue={lang} numero={n.numero}
      date={n.publiee_le ? formats[lang].format(new Date(n.publiee_le)) : undefined} />
  );
}
