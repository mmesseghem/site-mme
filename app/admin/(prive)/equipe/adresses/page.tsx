// Noms complets et adresses e-mail de l'équipe (partie interne, jamais affichée sur le site), en une fois.
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { exigerSession, gereEquipe } from "@/lib/admin/session";
import Adresses, { type LigneAdresse } from "./Adresses";

export const metadata = { title: "Adresses de l'équipe" };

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
  const [{ data: fiches }, { data: internes }] = await Promise.all([
    supabase.from("fiches_equipe").select("id, nom_affiche, depart_le").order("nom_affiche").returns<{ id: string; nom_affiche: string; depart_le: string | null }[]>(),
    supabase.from("fiches_equipe_interne").select("id, nom_complet, email").returns<{ id: string; nom_complet: string | null; email: string | null }[]>(),
  ]);
  const parId = new Map((internes ?? []).map((i) => [i.id, i]));
  const lignes: LigneAdresse[] = (fiches ?? []).filter((f) => !f.depart_le).map((f) => ({
    id: f.id, nom_affiche: f.nom_affiche, nom_complet: parId.get(f.id)?.nom_complet ?? "", email: parId.get(f.id)?.email ?? "",
  }));
  return (
    <>
      <Link href="/admin/equipe" className="admin-petit">← Équipe</Link>
      <h1>Noms complets et adresses e-mail</h1>
      <p className="admin-aide">
        Informations internes : elles ne s&apos;affichent jamais sur le site et servent à envoyer les demandes d&apos;accord.
        Astuce : dans Outlook, tapez les noms des collègues dans « À », sélectionnez tout, copiez, puis collez ci-dessous :
        les adresses sont rangées automatiquement dans les bonnes fiches. Vérifiez avant d&apos;enregistrer.
      </p>
      <Adresses lignes={lignes} />
    </>
  );
}
