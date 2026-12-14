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
import VisiteAdminPublic from "@/components/admin/VisiteAdminPublic";
import PopupAnnonce from "@/components/PopupAnnonce";
import { popupsPublies } from "@/lib/popup-public";
import { versPublic, type PopupPublic } from "@/lib/popup";
import PiedDePage from "@/components/PiedDePage";
import { getDictionnaire } from "@/content/dictionnaires";
import { deuxPoints, hasLocale, locales, type Locale } from "@/lib/i18n";
import { alerte } from "@/lib/site";
import BandeauAlerte from "@/components/BandeauAlerte";
import { bandeauxPublies } from "@/lib/bandeau-public";
import type { BandeauPublic } from "@/lib/bandeau";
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
  // Bandeau d'alerte : géré dans l'espace d'administration (/admin/bandeau, table « bandeaux »).
  // Tant que la base ne connaît pas encore les bandeaux (0008 pas exécuté), on garde l'ancien réglage de lib/site.ts ;
  // sur les liens de test de Vercel seulement, un message d'exemple montre alors le bandeau à l'équipe.
  const bandeaux = await listeBandeaux(lang, dict.commun.alerteExemple);
  const popups = await listePopups(lang);
  return (
    <html lang={lang}>
      <body>
        <a href="#contenu" className="lien-evitement">
          {dict.commun.allerAuContenu}
        </a>
        {/* Toujours présent : la visite guidée peut y montrer un bandeau de démonstration. */}
        <Suspense fallback={null}>
          <BandeauAlerte
            bandeaux={bandeaux}
            libelle={`${dict.commun.alerte}${deuxPoints(lang).trimEnd()}`}
            libelleLien={dict.commun.alerteLien}
            lang={lang}
          />
        </Suspense>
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
        {/* Fenêtre d'annonce (pop-up), gérée dans l'espace d'administration (/admin/popup). */}
        <Suspense fallback={null}>
          <PopupAnnonce popups={popups} lang={lang} t={{ fermer: dict.commun.annonceFermer, fermerCroix: dict.commun.annonceFermerCroix }} />
        </Suspense>
        {/* Visite guidée : seulement avec « ?visite » dans l'adresse (content/visite.ts). */}
        <Suspense fallback={null}>
          <VisiteGuidee lang={lang} />
        </Suspense>
        {/* Visite de l'administration, étape « côté site » : seulement avec « ?visite-admin » dans l'adresse. */}
        <Suspense fallback={null}>
          <VisiteAdminPublic />
        </Suspense>
      </body>
    </html>
  );
}

async function listeBandeaux(lang: Locale, exemple: string): Promise<BandeauPublic[]> {
  const base = await bandeauxPublies();
  if (base) {
    return base
      .filter((b) => b.message?.[lang]?.trim())
      .map((b) => ({ id: b.id, texte: b.message[lang], lien: lienDansLaLangue(b.lien, lang), couleur: b.couleur, debut: b.debut, fin: b.fin, attirer_oeil: b.attirer_oeil }));
  }
  const texte = alerte?.[lang] ?? (process.env.VERCEL_ENV === "preview" ? exemple : null);
  if (!texte) return [];
  return [{ id: "reglage-fixe", texte, lien: null, couleur: "vert", debut: "2000-01-01T00:00:00Z", fin: "2100-01-01T00:00:00Z", attirer_oeil: false }];
}

// Une page du site choisie en français (« /fr/… ») s'ouvre dans la langue du visiteur.
function lienDansLaLangue(lien: string | null, lang: Locale): string | null {
  if (!lien) return null;
  return lien.replace(/^\/(fr|nl|en)(?=\/|$)/, `/${lang}`);
}

async function listePopups(lang: Locale): Promise<PopupPublic[]> {
  return (await popupsPublies()).filter((p) => p.titre?.[lang]?.trim()).map((p) => versPublic(p, lang));
}
