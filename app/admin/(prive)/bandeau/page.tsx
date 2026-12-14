import { Suspense } from "react";
import { exigerSession } from "@/lib/admin/session";
import type { Bandeau } from "@/lib/bandeau";
import GestionBandeaux from "./GestionBandeaux";

export const metadata = { title: "Bandeau d'alerte" };

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Contenu />
    </Suspense>
  );
}

async function Contenu() {
  const { supabase, refuse } = await exigerSession(["administrateur", "contenu"]);
  const { data, error } = await supabase
    .from("bandeaux")
    .select("id, message, lien, couleur, debut, fin, attirer_oeil, publie, fermeture_du, fermeture_au, fermeture_heure, fermetures")
    .order("debut", { ascending: false })
    .limit(100)
    .returns<Bandeau[]>();
  return (
    <>
      <h1>Bandeau d&apos;alerte</h1>
      <p className="admin-aide">
        Un message court tout en haut de toutes les pages du site, pour une information ponctuelle ou urgente
        (fermeture exceptionnelle, congés, campagne…). Il s&apos;affiche seulement pendant la période choisie.
      </p>
      {error ? (
        <p className="admin-erreur" role="alert">
          La base de données ne connaît pas encore les bandeaux : le fichier <code>0008_bandeau_alerte.sql</code> doit
          d&apos;abord être exécuté dans Supabase (Michaël).
        </p>
      ) : (
        <GestionBandeaux bandeaux={data ?? []} lectureSeule={refuse} />
      )}
    </>
  );
}
