// Activité de DÉMONSTRATION, pour la visite guidée : montre la fiche d'une activité et l'inscription en ligne
// (séance complète avec liste d'attente, séances avec places). N'existe pas dans la base, jamais dans le planning
// ni dans le plan du site, jamais indexée par Google. Le formulaire n'envoie et n'enregistre rien.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionnaire } from "@/content/dictionnaires";
import { textesPlanning } from "@/content/planning";
import { hasLocale, href, locales } from "@/lib/i18n";
import DemoInscription from "@/components/planning/DemoInscription";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const metadata: Metadata = { title: "Démonstration", robots: { index: false, follow: false } };

const fil = { fr: "Démonstration", nl: "Demonstratie", en: "Demonstration" };

const bandeau = {
  fr: "Démonstration : cette activité est imaginaire. Le formulaire fonctionne « à blanc » : rien n'est envoyé ni enregistré.",
  nl: "Demonstratie: deze activiteit is denkbeeldig. Het formulier is een proefversie: er wordt niets verstuurd of opgeslagen.",
  en: "Demonstration: this activity is imaginary. The form is a dry run: nothing is sent or saved.",
};

export default async function Page({ params }: PageProps<"/[lang]/actions/planning/demonstration">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionnaire(lang);
  return (
    <section className="wrap section">
      <nav aria-label={dict.commun.filAriane} className="fil-ariane">
        <ol>
          <li><Link href={href(lang)}>{dict.commun.accueil}</Link></li>
          <li><Link href={href(lang, "/actions/planning")}>{dict.actions.planning}</Link></li>
          <li aria-current="page">{fil[lang]}</li>
        </ol>
      </nav>
      <p className="pl-exemple" role="note" style={{ marginBottom: 24 }}>{bandeau[lang]}</p>
      <DemoInscription lang={lang} />
      <p style={{ marginTop: 32 }}><Link href={href(lang, "/actions/planning")}>← {textesPlanning[lang].retour}</Link></p>
    </section>
  );
}
