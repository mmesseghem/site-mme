// Tâche automatique : faire avancer les listes d'attente des activités (propositions expirées, places libres),
// puis envoyer les e-mails. Lancée par Vercel (voir vercel.json), protégée par CRON_SECRET (réglage Vercel).
// Toutes les heures, à la 41e minute (Vercel Pro depuis le 9/12/2026 ; le gratuit ne permettait qu'une fois par jour).
// Les désinscriptions et confirmations sont de toute façon traitées tout de suite par le site.
import { revalidateTag } from "next/cache";
import { traiterEtPrevenir } from "@/lib/inscriptions-serveur";

export async function GET(requete: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || requete.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Non autorisé", { status: 401 });
  }
  // Adresse des liens dans les e-mails : le domaine de production du projet, fourni par Vercel
  // (site-mme.vercel.app aujourd'hui, www.maisonmedicaleesseghem.be une fois le domaine ajouté dans Vercel).
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const origine = production ? `https://${production}` : new URL(requete.url).origin;
  const n = await traiterEtPrevenir(null, origine);
  if (n) revalidateTag("planning", "max");
  return Response.json({ changements: n });
}
