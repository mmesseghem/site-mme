// Tâche automatique : faire avancer les listes d'attente des activités (propositions expirées, places libres),
// puis envoyer les e-mails. Lancée par Vercel (voir vercel.json), protégée par CRON_SECRET (réglage Vercel).
// Sans Vercel Pro : une fois par jour. Avec Pro : passer le réglage de vercel.json à toutes les heures.
// Les désinscriptions et confirmations sont de toute façon traitées tout de suite par le site.
import { revalidateTag } from "next/cache";
import { traiterEtPrevenir } from "@/lib/inscriptions-serveur";

export async function GET(requete: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || requete.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Non autorisé", { status: 401 });
  }
  const origine = new URL(requete.url).origin;
  const n = await traiterEtPrevenir(null, origine);
  if (n) revalidateTag("planning", "max");
  return Response.json({ changements: n });
}
