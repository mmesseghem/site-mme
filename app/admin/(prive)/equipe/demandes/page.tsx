// Envoi groupé des demandes d'accord (nom affiché et photo) aux personnes qui n'ont pas encore répondu.
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { exigerSession, gereEquipe } from "@/lib/admin/session";
import Envoi, { type LigneEnvoi } from "./Envoi";

export const metadata = { title: "Demandes d'accord" };

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Chargement />
    </Suspense>
  );
}

type Demande = { fiche_id: string; envoyee_le: string; expire_le: string; remplacee: boolean; repondu_le: string | null; photo_reponse: string | null; retire_le: string | null; langue: string };

async function Chargement() {
  await connection();
  const { supabase, profil } = await exigerSession();
  if (!gereEquipe(profil)) return <p className="admin-erreur">Accès réservé aux comptes qui ont la case « Gère l&apos;équipe ».</p>;
  const [{ data: fiches }, { data: internes }, { data: demandes, error }] = await Promise.all([
    supabase.from("fiches_equipe").select("id, nom_affiche, photo_chemin, depart_le").order("nom_affiche")
      .returns<{ id: string; nom_affiche: string; photo_chemin: string | null; depart_le: string | null }[]>(),
    supabase.from("fiches_equipe_interne").select("id, email").returns<{ id: string; email: string | null }[]>(),
    supabase.from("demandes_accord").select("fiche_id, envoyee_le, expire_le, remplacee, repondu_le, photo_reponse, retire_le, langue")
      .order("envoyee_le", { ascending: false }).returns<Demande[]>(),
  ]);
  if (error) return <p className="admin-erreur">La table des demandes d&apos;accord n&apos;existe pas encore dans la base (fichier 0005 à appliquer).</p>;
  const email = new Map((internes ?? []).map((i) => [i.id, i.email]));
  // La demande la plus récente qui est vraiment partie (une demande annulée faute d'e-mail ne compte pas).
  const derniere = new Map<string, Demande>();
  for (const d of demandes ?? []) {
    if (!derniere.has(d.fiche_id) && !(d.remplacee && !d.repondu_le && !d.retire_le && !(demandes ?? []).some((x) => x.fiche_id === d.fiche_id && x.envoyee_le > d.envoyee_le))) derniere.set(d.fiche_id, d);
  }
  const lignes = classer(fiches ?? [], email, derniere);
  return (
    <>
      <Link href="/admin/equipe" className="admin-petit">← Équipe</Link>
      <h1>Demandes d&apos;accord par e-mail</h1>
      <p className="admin-aide">
        Sont cochées d&apos;office les personnes qui n&apos;ont jamais répondu et n&apos;ont pas de demande en cours (jamais demandé, ou lien expiré).
        Chaque personne reçoit un lien personnel, valable sans limite de durée, pour choisir son nom affiché et accepter ou refuser sa photo.
      </p>
      <Envoi lignes={lignes} />
    </>
  );
}

// État de chaque personne présente, d'après sa dernière demande.
function classer(
  fiches: { id: string; nom_affiche: string; photo_chemin: string | null; depart_le: string | null }[],
  email: Map<string, string | null>,
  derniere: Map<string, Demande>,
): LigneEnvoi[] {
  const maintenant = Date.now();
  return fiches.filter((f) => !f.depart_le).map((f) => {
    const d = derniere.get(f.id);
    let etat: LigneEnvoi["etat"] = "jamais";
    if (d?.retire_le) etat = "retire";
    else if (d?.repondu_le) etat = d.photo_reponse === "acceptee" ? "accepte" : d.photo_reponse === "refusee" ? "refuse" : "repondu";
    else if (d && !d.remplacee && !(Date.parse(d.expire_le) < maintenant)) etat = "attente"; // « infinity » (0016) : jamais expiré
    else if (d) etat = "expire";
    return { id: f.id, nom: f.nom_affiche, email: email.get(f.id) ?? null, photo: Boolean(f.photo_chemin), etat, langue: d?.langue ?? "fr" };
  });
}
