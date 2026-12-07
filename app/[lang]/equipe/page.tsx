// Page d'ensemble « L'équipe » : le trombinoscope (sphère sur ordinateur, liste partout).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Trombinoscope from "@/components/Trombinoscope";
import { getDictionnaire } from "@/content/dictionnaires";
import { textesTrombi, type GroupeTrombi, type MembreTrombi } from "@/content/trombinoscope";
import { initiales } from "@/lib/equipe";
import { equipePublique } from "@/lib/equipe-public";
import { hasLocale, href, locales } from "@/lib/i18n";
import type { PoleSlug } from "@/lib/site";

// Fiches de l'équipe (Supabase) mises en forme pour le trombinoscope ; les pôles vides ne s'affichent pas.
async function donneesTrombi(): Promise<{ groupes: GroupeTrombi[]; membres: MembreTrombi[] }> {
  const e = await equipePublique();
  const poles = e.poles.filter((p) => e.membres.some((m) => m.poles.some((x) => x.slug === p.slug)));
  const indice = new Map(poles.map((p, i) => [p.slug, i]));
  return {
    groupes: poles.map((p) => ({ nom: p.nom, couleur: p.couleur, page: (p.page ?? undefined) as PoleSlug | undefined })),
    membres: e.membres
      .map((m) => {
        const liens = m.poles.filter((x) => indice.has(x.slug));
        return {
          id: m.id,
          nom: m.nom,
          initiales: initiales(m.nom),
          role: m.fonction,
          groupes: liens.map((x) => indice.get(x.slug)!),
          ordres: liens.map((x) => x.ordre),
          photo: m.photo ?? undefined,
          page: (m.page ?? undefined) as PoleSlug | undefined,
        };
      })
      .sort((a, b) => a.groupes[0] - b.groupes[0] || a.ordres[0] - b.ordres[0]),
  };
}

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
  const { groupes, membres } = await donneesTrombi();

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
        <Trombinoscope lang={lang} groupes={groupes} membres={membres} />
      </section>
    </>
  );
}
