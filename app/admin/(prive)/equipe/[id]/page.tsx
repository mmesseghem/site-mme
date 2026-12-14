import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { exigerSession, gereEquipe } from "@/lib/admin/session";
import type { Fiche, FicheInterne, LienPole } from "@/lib/equipe";
import { chargerReperes } from "../chargement";
import EditeurFiche from "../EditeurFiche";
import AccordEmail, { type DerniereDemande } from "./AccordEmail";

export const metadata = { title: "Fiche de l'équipe" };

export default function Page({ params }: PageProps<"/admin/equipe/[id]">) {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Chargement params={params} />
    </Suspense>
  );
}

async function Chargement({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase, profil } = await exigerSession();
  if (!gereEquipe(profil)) return <p className="admin-erreur">Accès réservé aux comptes qui ont la case « Gère l&apos;équipe ».</p>;
  const [{ data: fiche }, { data: interne }, { data: liens }, reperes, { data: demande }] = await Promise.all([
    supabase.from("fiches_equipe").select("id, nom_affiche, fonction, page, photo_chemin, accord_photo_le, arrivee_le, depart_le, modifiee_le").eq("id", id).maybeSingle<Fiche>(),
    supabase.from("fiches_equipe_interne").select("nom_complet, email").eq("id", id).maybeSingle<FicheInterne>(),
    supabase.from("fiches_poles").select("pole, principal, ordre").eq("fiche_id", id).returns<LienPole[]>(),
    chargerReperes(supabase),
    supabase.from("demandes_accord")
      .select("envoyee_le, expire_le, remplacee, repondu_le, nom_choisi, photo_reponse, retire_le, langue")
      .eq("fiche_id", id).order("envoyee_le", { ascending: false }).limit(1).maybeSingle<DerniereDemande>(),
  ]);
  if (!fiche) notFound();
  const { id: _id, modifiee_le, ...reste } = fiche;
  void _id;
  return (
    <>
      <Link href="/admin/equipe" className="admin-petit">← Équipe</Link>
      <EditeurFiche
        id={id}
        initiale={{
          ...reste,
          fonction: { fr: reste.fonction?.fr ?? "", nl: reste.fonction?.nl ?? "", en: reste.fonction?.en ?? "" },
          nom_complet: interne?.nom_complet ?? null,
          email: interne?.email ?? null,
          poles: (liens ?? []).map((l) => ({ pole: l.pole, principal: l.principal })),
        }}
        modifieeLe={modifiee_le}
        poles={reperes.poles}
        intitules={reperes.intitules}
        estAdmin={profil.role === "administrateur"}
      />
      <AccordEmail ficheId={id} email={interne?.email ?? null} derniere={demande ?? null} />
    </>
  );
}
