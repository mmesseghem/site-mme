// Effacements automatiques des photos de l'équipe (côté serveur uniquement).
// Appelé chaque nuit par la tâche quotidienne du site (app/api/taches/effacements-equipe), et aussi
// à l'ouverture de la liste de l'équipe :
//   1. photos des personnes parties depuis plus de 30 jours (décision du 4/12/2026) ;
//   2. photos envoyées mais jamais rattachées à une fiche (depuis plus d'un jour).
// Depuis la liste : session de la personne connectée (la base n'autorise ces effacements qu'à la gestion de l'équipe).
// Depuis la tâche quotidienne : connexion de service, uniquement pour ces deux effacements.
import type { SupabaseClient } from "@supabase/supabase-js";
import { estCheminPhoto, JOURS_AVANT_EFFACEMENT, RANGEMENT_PHOTOS } from "@/lib/equipe";

export async function effacerPhotosEchues(supabase: SupabaseClient): Promise<void> {
  const limite = new Date(Date.now() - JOURS_AVANT_EFFACEMENT * 86400000).toISOString().slice(0, 10);
  const { data: parties } = await supabase.from("fiches_equipe").select("id, photo_chemin").lt("depart_le", limite).not("photo_chemin", "is", null)
    .returns<{ id: string; photo_chemin: string }[]>();
  for (const f of parties ?? []) {
    const { error } = await supabase.storage.from(RANGEMENT_PHOTOS).remove([f.photo_chemin]);
    if (!error) await supabase.from("fiches_equipe").update({ photo_chemin: null }).eq("id", f.id);
  }
  const [{ data: fichiers }, { data: utilises }] = await Promise.all([
    supabase.storage.from(RANGEMENT_PHOTOS).list("", { limit: 1000 }),
    supabase.from("fiches_equipe").select("photo_chemin").not("photo_chemin", "is", null).returns<{ photo_chemin: string }[]>(),
  ]);
  const gardes = new Set((utilises ?? []).map((u) => u.photo_chemin));
  const hier = Date.now() - 86400000;
  const orphelins = (fichiers ?? [])
    .filter((f) => estCheminPhoto(f.name) && !gardes.has(f.name) && f.created_at && Date.parse(f.created_at) < hier)
    .map((f) => f.name);
  if (orphelins.length) await supabase.storage.from(RANGEMENT_PHOTOS).remove(orphelins);
}

/**
 * Fiches des personnes parties depuis plus d'un an : effacées en entier (nom, fonction, partie interne,
 * trace des accords), décision de Michaël du 7/12/2026. Photo d'abord, au cas où elle serait encore là.
 * Uniquement depuis la tâche quotidienne (connexion de service) : la base réserve la suppression d'une fiche à l'administrateur.
 */
export async function effacerFichesAnciennes(supabase: SupabaseClient): Promise<void> {
  const limite = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  const { data: anciennes } = await supabase.from("fiches_equipe").select("id, photo_chemin").lt("depart_le", limite)
    .returns<{ id: string; photo_chemin: string | null }[]>();
  for (const f of anciennes ?? []) {
    if (f.photo_chemin) {
      const { error } = await supabase.storage.from(RANGEMENT_PHOTOS).remove([f.photo_chemin]);
      if (error) continue;
    }
    await supabase.from("fiches_equipe").delete().eq("id", f.id);
  }
}
