import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
// Polices hébergées avec le site (pas d'appel aux serveurs de Google : mieux pour le RGPD).
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "../globals.css";
import EnTete from "@/components/EnTete";
import VisiteGuidee from "@/components/VisiteGuidee";
import PiedDePage from "@/components/PiedDePage";
import { getDictionnaire } from "@/content/dictionnaires";
import { deuxPoints, hasLocale, locales } from "@/lib/i18n";
import { alerte } from "@/lib/site";
import { adresseOfficielle } from "@/lib/referencement";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionnaire(lang);
  return {
    title: { default: dict.meta.titre, template: `%s — ${dict.commun.nomComplet}` },
    description: dict.meta.description,
    icons: { icon: "/images/icone.png", apple: "/images/icone-apple.png" },
    // Adresse officielle : sert à écrire les adresses complètes (liens entre langues, plan du site).
    // L'indexation par Google n'est permise que sur cette adresse : voir lib/referencement.ts et next.config.ts.
    metadataBase: new URL(adresseOfficielle),
  };
}

export default async function LayoutLangue({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionnaire(lang);
  // Bandeau d'alerte : le vrai message s'il y en a un. Sur les liens de test de Vercel seulement,
  // un message d'exemple est affiché pour montrer le bandeau à l'équipe (jamais sur le site public).
  const messageAlerte = alerte?.[lang] ?? (process.env.VERCEL_ENV === "preview" ? dict.commun.alerteExemple : null);

  return (
    <html lang={lang}>
      <body>
        <a href="#contenu" className="lien-evitement">
          {dict.commun.allerAuContenu}
        </a>
        {messageAlerte && (
          <div className="alerte" role="status">
            <div className="wrap">
              <strong>
                {dict.commun.alerte}
                {deuxPoints(lang)}
              </strong>
              {messageAlerte}
            </div>
          </div>
        )}
        <EnTete
          lang={lang}
          dict={{
            commun: dict.commun,
            nav: dict.nav,
            poles: dict.poles,
            pratique: dict.pratique,
            actions: dict.actions,
          }}
        />
        <main id="contenu">{children}</main>
        <PiedDePage lang={lang} dict={dict} />
        {/* Visite guidée : seulement avec « ?visite » dans l'adresse (content/visite.ts). */}
        <Suspense fallback={null}>
          <VisiteGuidee lang={lang} />
        </Suspense>
      </body>
    </html>
  );
}
