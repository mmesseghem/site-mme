// Inscriptions à une activité : listes par séance (ou pour le cycle), ajout à la main, liste d'attente, impression.
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigerSession } from "@/lib/admin/session";
import { lireActivite, type Activite } from "@/lib/planning";
import GestionInscriptions, { type Inscription } from "./GestionInscriptions";

export const metadata = { title: "Inscriptions" };

export default function Page({ params }: PageProps<"/admin/planning/[id]/inscriptions">) {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Chargement params={params} />
    </Suspense>
  );
}

async function Chargement({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase, refuse } = await exigerSession(["administrateur", "contenu", "accueil"]);
  if (refuse) return <p className="admin-erreur">Votre rôle ne permet pas de voir les inscriptions.</p>;
  const [{ data: a }, { data: inscriptions }] = await Promise.all([
    supabase.from("activites").select("*").eq("id", id).maybeSingle<Activite>(),
    supabase.from("inscriptions").select("id, seance, prenom, nom, telephone, email, langue, statut, source, cree_le, annule_le, annule_par, propose_le, proposee_jusqua, confirme_le")
      .eq("activite_id", id).order("cree_le").returns<Inscription[]>(),
  ]);
  if (!a) notFound();
  return (
    <>
      <Link href={`/admin/planning/${id}`} className="admin-petit admin-pas-imprimer">← Retour à l&apos;activité</Link>
      <GestionInscriptions activite={lireActivite(a)} inscriptions={inscriptions ?? []} />
    </>
  );
}
