// Lecture des bandeaux d'alerte publiés, pour le site public (côté serveur uniquement).
// Mis en cache, rafraîchi à chaque enregistrement dans l'espace d'administration (étiquette « bandeau »).
// La liste contient les bandeaux en cours ET à venir : c'est le navigateur qui décide, à l'heure près,
// lequel afficher (components/BandeauAlerte.tsx). Ainsi le bandeau apparaît et disparaît pile à l'heure prévue.
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { estCouleurBandeau, type Bandeau } from "@/lib/bandeau";

/**
 * Renvoie les bandeaux publiés pas encore terminés, ou `null` si la base ne les connaît pas encore
 * (fichier 0008 pas encore exécuté, ou Supabase non configuré) : le site garde alors le réglage de lib/site.ts.
 */
export async function bandeauxPublies(): Promise<Bandeau[] | null> {
  "use cache";
  cacheTag("bandeau");
  cacheLife("hours");
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const lire = (colonnes: string) =>
    client.from("bandeaux").select(colonnes).eq("publie", true).order("debut", { ascending: false }).limit(20).returns<Bandeau[]>();
  // Avec la fermeture liée (0012) ; si la base ne la connaît pas encore, sans elle (le bandeau reste affiché).
  let { data, error } = await lire("id, message, lien, couleur, debut, fin, attirer_oeil, publie, fermeture_du, fermeture_au, fermeture_heure, fermetures");
  if (error) ({ data, error } = await lire("id, message, lien, couleur, debut, fin, attirer_oeil, publie, fermeture_du, fermeture_au, fermeture_heure"));
  if (error) ({ data, error } = await lire("id, message, lien, couleur, debut, fin, attirer_oeil, publie"));
  if (error) return null;
  return (data ?? []).filter((b) => estCouleurBandeau(b.couleur));
}
