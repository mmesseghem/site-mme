// TRANSITOIRE : reprise, en une fois, des fiches écrites jusqu'ici dans le code (content/trombinoscope.ts)
// et des portraits du dépôt. Réservé à l'administrateur. À retirer avec ces portraits, une fois la reprise faite.
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { exigerSession } from "@/lib/admin/session";
import { groupesTrombi, membresTrombi } from "@/content/trombinoscope";
import Reprise, { type APrendre } from "./Reprise";

export const metadata = { title: "Reprise des fiches" };

// Même ordre que les pôles de 0004_equipe.sql.
const slugs = ["accueil", "medecine-generale", "kinesitherapie", "pole-infirmier", "psychosocial", "actrices-en-sante", "pole-administratif"];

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
  if (profil.role !== "administrateur") return <p className="admin-erreur">Accès réservé à l&apos;administrateur.</p>;
  if (groupesTrombi.length !== slugs.length) return <p className="admin-erreur">Les pôles ne correspondent plus : demandez à Claude.</p>;
  const { data } = await supabase.from("fiches_equipe").select("nom_affiche").returns<{ nom_affiche: string }[]>();
  const existants = new Set((data ?? []).map((f) => f.nom_affiche));
  const personnes: APrendre[] = membresTrombi.map((m) => ({
    nom: m.nom,
    fonction: m.role,
    page: m.page ?? null,
    photo: m.photo ?? null,
    poles: m.groupes.map((g) => slugs[g]),
    dejaLa: existants.has(m.nom),
  }));
  return (
    <>
      <Link href="/admin/equipe" className="admin-petit">← Équipe</Link>
      <h1>Reprise des fiches actuelles</h1>
      <p className="admin-aide">
        À faire une seule fois. Les personnes affichées jusqu&apos;ici sur le site (liste écrite dans le code) deviennent des fiches,
        avec leur portrait quand il y en a un. Les fiches qui existent déjà (même nom affiché) sont laissées telles quelles.
        Décochez l&apos;accord de toute personne qui ne l&apos;a pas donné : le site montrera ses initiales.
      </p>
      <Reprise personnes={personnes} />
    </>
  );
}
