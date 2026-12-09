import { Suspense } from "react";
import { exigerSession } from "@/lib/admin/session";
import type { Popup } from "@/lib/popup";
import GestionPopups from "./GestionPopups";

export const metadata = { title: "Fenêtres d'annonce" };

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
    .from("popups")
    .select("id, titre, texte, bouton, bouton_texte, lien, festif, pages, debut, fin, publie")
    .order("debut", { ascending: false })
    .limit(100)
    .returns<Popup[]>();
  return (
    <>
      <h1>Fenêtres d&apos;annonce</h1>
      <p className="admin-aide">
        Une fenêtre qui s&apos;ouvre au-dessus du site pour annoncer quelque chose (lancement du site, campagne, événement).
        Elle s&apos;affiche pendant la période choisie, <strong>une seule fois par visiteur</strong>. Pour une information
        urgente qui doit rester visible, utilisez plutôt le bandeau d&apos;alerte.
      </p>
      {error ? (
        <p className="admin-erreur" role="alert">
          La base de données ne connaît pas encore les fenêtres d&apos;annonce : le fichier <code>0009_popups.sql</code> doit
          d&apos;abord être exécuté dans Supabase (Michaël).
        </p>
      ) : (
        <GestionPopups popups={data ?? []} lectureSeule={refuse} />
      )}
    </>
  );
}
