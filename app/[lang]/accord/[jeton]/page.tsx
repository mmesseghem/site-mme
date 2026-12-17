// Page du lien personnel envoyé par e-mail : la personne choisit son nom affiché et accepte ou refuse sa photo.
// Ouvrir cette page n'enregistre rien (Outlook ouvre parfois les liens tout seul) : seuls les boutons enregistrent.
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { estJeton, textesAccord } from "@/lib/equipe-accord";
import { urlPhoto } from "@/lib/equipe";
import { hasLocale, locales, type Locale } from "@/lib/i18n";
import FormulaireAccord, { type DemandeLue } from "./FormulaireAccord";

// Les liens ne sont connus qu'à l'envoi : une seule adresse d'exemple est préparée à la construction (cadre de la page).
export function generateStaticParams() {
  return locales.map((lang) => ({ lang, jeton: "exemple" }));
}

export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function Page({ params }: PageProps<"/[lang]/accord/[jeton]">) {
  return (
    <section className="wrap section accord">
      <Suspense fallback={null}>
        <Chargement params={params} />
      </Suspense>
    </section>
  );
}

async function Chargement({ params }: { params: PageProps<"/[lang]/accord/[jeton]">["params"] }) {
  await connection();
  const { lang, jeton } = await params;
  if (!hasLocale(lang)) notFound();
  const t = textesAccord[lang as Locale];
  if (!estJeton(jeton) || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    return <Message titre={t.titre} texte={t.introuvable} />;
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await client.rpc("accord_lire", { jeton }).maybeSingle<{
    nom_propose: string; nom_actuel: string; photo_chemin: string | null; photo_a_change: boolean; langue: string;
    expiree: boolean; remplacee: boolean; repondu_le: string | null; nom_choisi: string | null;
    photo_reponse: "acceptee" | "refusee" | null; retire_le: string | null;
  }>();
  if (!data) return <Message titre={t.titre} texte={t.introuvable} />;
  const demande: DemandeLue = {
    nom: data.repondu_le ? data.nom_actuel : data.nom_propose,
    photo: data.photo_chemin ? urlPhoto(data.photo_chemin) : null,
    photoAChange: data.photo_a_change,
    expiree: data.expiree,
    remplacee: data.remplacee,
    reponse: data.repondu_le ? { nom: data.nom_choisi ?? data.nom_actuel, photo: data.photo_reponse, le: data.retire_le ?? data.repondu_le } : null,
    retire: Boolean(data.retire_le),
  };
  return <FormulaireAccord lang={lang as Locale} jeton={jeton} demande={demande} />;
}

function Message({ titre, texte }: { titre: string; texte: string }) {
  return (
    <>
      <h1 className="titre-page">{titre}</h1>
      <div className="encadre"><p>{texte}</p></div>
    </>
  );
}
