// Lecture des annonces publiées, pour le site public (côté serveur uniquement).
// Mise en cache, rafraîchie à chaque enregistrement dans l'espace d'administration (étiquette « popup »).
// Le navigateur choisit celle dont la période est en cours et que le visiteur n'a pas encore vue.
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { COLONNES_POPUP, type Popup } from "@/lib/popup";

/** Annonces publiées pas encore terminées ; liste vide si la base ne les connaît pas encore (0009 pas exécuté). */
export async function popupsPublies(): Promise<Popup[]> {
  "use cache";
  cacheTag("popup");
  cacheLife("hours");
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return [];
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client
    .from("popups")
    .select(COLONNES_POPUP)
    .eq("publie", true)
    .order("debut", { ascending: false })
    .limit(10)
    .returns<Popup[]>();
  return error ? [] : data ?? [];
}
