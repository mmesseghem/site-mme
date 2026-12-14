// Page du lien reçu par e-mail : annuler son inscription, ou confirmer une place proposée (liste d'attente).
// Ouvrir la page n'annule rien (certaines messageries ouvrent les liens toutes seules) :
// il faut cliquer sur le bouton. La page ne montre aucun nom, seulement l'activité et la date.
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { textesInscription } from "@/content/inscriptions";
import { hasLocale, href, locales, type Locale } from "@/lib/i18n";
import { decrireQuand } from "@/lib/inscriptions";
import { lireActivite, maintenantBruxelles, type Activite } from "@/lib/planning";
import { clientService, serviceConfigure } from "@/lib/supabase/service";
import BoutonAnnuler from "./BoutonAnnuler";
import BoutonsProposition from "./BoutonsProposition";
import { formatLimite } from "@/lib/inscriptions-serveur";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Une adresse d'exemple par langue au moment de la construction ; les vraies sont lues à la demande.
export async function generateStaticParams() {
  return locales.map((lang) => ({ lang, code: "0".repeat(32) }));
}

export default function Page({ params }: PageProps<"/[lang]/inscription/[code]">) {
  return (
    <section className="wrap section pl-annuler">
      <Suspense>
        <Contenu params={params} />
      </Suspense>
    </section>
  );
}

async function Contenu({ params }: { params: Promise<{ lang: string; code: string }> }) {
  await connection();
  const { lang: l, code } = await params;
  if (!hasLocale(l)) notFound();
  const lang = l as Locale;
  const t = textesInscription[lang];
  const retour = <p><Link href={href(lang, "/actions/planning")}>{t.retourPlanning}</Link></p>;
  if (!/^[0-9a-f]{32}$/.test(code) || !serviceConfigure()) return <><h1>{t.annulTitre}</h1><p>{t.annulInconnu}</p>{retour}</>;

  const base = clientService();
  const { data: i } = await base.rpc("inscription_par_code", { p_code: code })
    .maybeSingle<{ activite_id: string; seance: string | null; statut: string; proposee_jusqua: string | null }>();
  const { data: ligne } = i
    ? await base.from("activites").select("id, titre, heure_debut, heure_fin, repetition, pauses, exceptions, lieu, derniere_date").eq("id", i.activite_id).maybeSingle<Activite>()
    : { data: null };
  if (!i || !ligne) return <><h1>{t.annulTitre}</h1><p>{t.annulInconnu}</p>{retour}</>;
  const a = lireActivite(ligne);
  const quand = decrireQuand(a, i.seance, lang);
  const passe = (i.seance ?? a.derniere_date ?? "9999-12-31") < maintenantBruxelles().date;

  const proposee = i.statut === "proposee" && i.proposee_jusqua && new Date(i.proposee_jusqua) > new Date();
  if (proposee && !passe) {
    return (
      <>
        <h1>{t.propTitre}</h1>
        <p><strong>{t.annulTexte(a.titre[lang], quand)}</strong></p>
        <p>{t.propTexte(formatLimite(i.proposee_jusqua!, lang))}</p>
        <BoutonsProposition code={code} lang={lang} />
        {retour}
      </>
    );
  }
  return (
    <>
      <h1>{t.annulTitre}</h1>
      <p><strong>{t.annulTexte(a.titre[lang], quand)}</strong></p>
      {i.statut === "inscrit" && !passe && <p>{t.statutInscrit}</p>}
      {i.statut === "attente" && !passe && <p>{t.statutAttente}</p>}
      {i.statut === "annule" ? <p>{t.annulDeja}</p> : i.statut === "proposee" ? <p>{t.propExpiree}</p> : passe ? <p>{t.annulPasse}</p> : <BoutonAnnuler code={code} lang={lang} />}
      {retour}
    </>
  );
}
