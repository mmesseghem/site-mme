import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { exigerSession, gereEquipe } from "@/lib/admin/session";
import { chargerReperes } from "../chargement";
import EditeurFiche from "../EditeurFiche";

export const metadata = { title: "Ajouter une personne" };

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Chargement />
    </Suspense>
  );
}

async function Chargement() {
  await connection();
  const { supabase, profil } = await exigerSession();
  if (!gereEquipe(profil)) return <p className="admin-erreur">Accès réservé aux comptes qui ont la case « Gère l&apos;équipe ».</p>;
  const { poles, intitules } = await chargerReperes(supabase);
  return (
    <>
      <Link href="/admin/equipe" className="admin-petit">← Équipe</Link>
      <EditeurFiche
        id={null}
        initiale={{
          nom_affiche: "", fonction: { fr: "", nl: "", en: "" }, page: null, photo_chemin: null, accord_photo_le: null,
          arrivee_le: null, depart_le: null, nom_complet: null, email: null, poles: [],
        }}
        poles={poles}
        intitules={intitules}
        estAdmin={profil.role === "administrateur"}
      />
    </>
  );
}
