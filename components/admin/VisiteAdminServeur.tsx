// Prépare la visite de l'administration : repères lus côté serveur, seulement pour une personne connectée.
// Données lues : l'identifiant du dernier numéro publié et celui d'une activité publique (aucune donnée personnelle).
import { connection } from "next/server";
import { planningPublie } from "@/lib/planning-public";
import { maintenantBruxelles } from "@/lib/planning";
import { activitePourVisite } from "@/lib/planning-demo";
import { exigerSession } from "@/lib/admin/session";
import VisiteAdmin from "./VisiteAdmin";

export async function reperesVisiteAdmin() {
  const [{ supabase }, planning] = await Promise.all([exigerSession(), planningPublie()]);
  const { data } = await supabase.from("newsletters").select("id").eq("statut", "publiee")
    .order("publiee_le", { ascending: false }).limit(1).maybeSingle<{ id: string }>();
  const a = planning.exemple ? null : activitePourVisite(planning.activites, maintenantBruxelles().date);
  return { numero: data?.id ?? null, activite: a?.id ?? null };
}

export default async function VisiteAdminServeur() {
  await connection();
  return <VisiteAdmin reperes={await reperesVisiteAdmin()} />;
}
