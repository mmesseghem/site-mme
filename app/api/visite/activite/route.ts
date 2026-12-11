// Visite guidée : quelle vraie activité montrer pour l'inscription en ligne ? (lecture seule, données publiques)
// Réponse : { id } d'une activité publiée avec inscriptions ouvertes, ou { id: null } (la visite montre alors la démonstration).
import { planningPublie } from "@/lib/planning-public";
import { maintenantBruxelles } from "@/lib/planning";
import { activitePourVisite } from "@/lib/planning-demo";

export async function GET() {
  const { activites, exemple } = await planningPublie();
  const a = exemple ? null : activitePourVisite(activites, maintenantBruxelles().date);
  return Response.json({ id: a?.id ?? null }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
