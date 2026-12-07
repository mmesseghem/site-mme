// Tâche quotidienne (Vercel, chaque nuit) : efface les photos de l'équipe qui doivent l'être
// (personnes parties depuis plus de 30 jours, photos jamais rattachées à une fiche). Voir lib/admin/equipe-effacements.ts.
// Protégée par le réglage secret CRON_SECRET (Vercel) : Vercel l'envoie lui-même avec chaque appel planifié ;
// sans ce secret exact, la tâche refuse de tourner.
import { timingSafeEqual } from "node:crypto";
import { effacerPhotosEchues } from "@/lib/admin/equipe-effacements";
import { clientService, serviceConfigure } from "@/lib/supabase/service";

function autorise(entete: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !entete) return false;
  const attendu = Buffer.from(`Bearer ${secret}`);
  const recu = Buffer.from(entete);
  return attendu.length === recu.length && timingSafeEqual(attendu, recu);
}

export async function GET(request: Request) {
  if (!autorise(request.headers.get("authorization"))) return new Response("Non autorisé", { status: 401 });
  if (!serviceConfigure()) return new Response("Supabase n'est pas configuré", { status: 503 });
  await effacerPhotosEchues(clientService());
  return new Response("OK");
}
