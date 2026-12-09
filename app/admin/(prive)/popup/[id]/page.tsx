import { Suspense } from "react";
import { notFound } from "next/navigation";
import { exigerSession } from "@/lib/admin/session";
import type { Textes } from "@/lib/newsletter";
import { COLONNES_POPUP, type Popup } from "@/lib/popup";
import EditeurAnnonce from "./EditeurAnnonce";

export const metadata = { title: "Éditer une annonce" };

export default function Page({ params }: PageProps<"/admin/popup/[id]">) {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Chargement params={params} />
    </Suspense>
  );
}

async function Chargement({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase, refuse } = await exigerSession(["administrateur", "contenu"]);
  const [p, a] = await Promise.all([
    supabase.from("popups").select(COLONNES_POPUP).eq("id", id).maybeSingle<Popup>(),
    // Activités qu'on peut mettre en avant : publiées, pas terminées (ou sans date de fin connue).
    supabase.from("activites").select("id, titre, premiere_date, derniere_date").eq("publiee", true)
      .order("premiere_date").returns<{ id: string; titre: Textes; premiere_date: string | null; derniere_date: string | null }[]>(),
  ]);
  if (!p.data) notFound();
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const activites = (a.data ?? []).filter((x) => !x.derniere_date || x.derniere_date >= aujourdhui || x.id === p.data!.activite_id)
    .map((x) => ({ id: x.id, titre: x.titre.fr || "Sans titre", dates: x.premiere_date ?? "" }));
  return <EditeurAnnonce annonce={p.data} activites={activites} lectureSeule={refuse} />;
}
