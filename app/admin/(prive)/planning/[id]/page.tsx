import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigerSession } from "@/lib/admin/session";
import { clientService, serviceConfigure } from "@/lib/supabase/service";
import { lireActivite, type Activite, type Categorie } from "@/lib/planning";
import EditeurActivite from "./EditeurActivite";

export const metadata = { title: "Modifier une activité" };
type Interne = { email: string | null; nom_complet: string | null };

export default function Page({ params }: PageProps<"/admin/planning/[id]">) {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Chargement params={params} />
    </Suspense>
  );
}

async function Chargement({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase, refuse, profil } = await exigerSession(["administrateur", "contenu"]);
  const [{ data }, { data: categories }, { data: organisation }] = await Promise.all([
    supabase.from("activites").select("*").eq("id", id).maybeSingle<Activite>(),
    supabase.from("categories_activites").select("id, nom, couleur, icone, ordre, masquee").order("ordre").returns<Categorie[]>(),
    supabase.from("activites_organisation").select("organisateur_id, organisateur_fiche, notifier").eq("activite_id", id)
      .maybeSingle<{ organisateur_id: string | null; organisateur_fiche: string | null; notifier: boolean }>(),
  ]);
  if (!data) notFound();
  // Noms des comptes de l'équipe qui peuvent organiser (lus par le serveur : la base ne montre pas les autres comptes).
  const { data: equipe } = serviceConfigure()
    ? await clientService().from("profils").select("id, nom").eq("actif", true).in("role", ["administrateur", "contenu", "accueil"]).order("nom")
      .returns<{ id: string; nom: string }[]>()
    : { data: [] as { id: string; nom: string }[] };
  // Membres de l'équipe (fiches encore présentes) : n'importe qui peut organiser. On ne transmet pas l'adresse, seulement
  // s'il y en a une (pour prévenir la personne par e-mail).
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const fiches = serviceConfigure()
    ? ((await clientService().from("fiches_equipe").select("id, nom_affiche, depart_le, fiches_equipe_interne(email, nom_complet)").order("nom_affiche")
      .returns<{ id: string; nom_affiche: string; depart_le: string | null; fiches_equipe_interne: Interne | Interne[] | null }[]>()).data ?? [])
      .filter((f) => !f.depart_le || f.depart_le > aujourdhui)
      .map((f) => {
        const i = Array.isArray(f.fiches_equipe_interne) ? f.fiches_equipe_interne[0] : f.fiches_equipe_interne;
        return { id: f.id, nom: i?.nom_complet?.trim() || f.nom_affiche, email: Boolean(i?.email) };
      })
    : [];
  // « Je compte venir » (0014) : signalements des séances à venir et du mois écoulé (effacés ensuite automatiquement).
  const { data: intentions } = await supabase.from("intentions_venue").select("seance, prenom, contact").eq("activite_id", id)
    .order("seance").order("cree_le").returns<{ seance: string; prenom: string; contact: string | null }[]>();
  return (
    <>
      <Link href="/admin/planning" className="admin-petit">← Planning</Link>
      <EditeurActivite activite={lireActivite(data)} categories={categories ?? []} lectureSeule={refuse}
        equipe={equipe ?? []} fiches={fiches} intentions={intentions ?? []} moi={profil.id}
        organisation={organisation ?? { organisateur_id: null, organisateur_fiche: null, notifier: true }} />
    </>
  );
}
