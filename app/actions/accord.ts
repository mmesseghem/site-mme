"use server";
// Réponse d'une personne de l'équipe à une demande d'accord (nom affiché, photo), depuis la page de son lien.
// Pas de compte : le code du lien suffit. La base vérifie tout elle-même (fonctions de 0005_accord_equipe.sql).
import { updateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { estJeton, VERSION_ACCORD } from "@/lib/equipe-accord";

export type ReponseAccord = { etat: "ok" | "introuvable" | "remplacee" | "expiree" | "nom" | "photo_changee" | "erreur" };

const client = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

const etats = new Set(["ok", "introuvable", "remplacee", "expiree", "nom", "photo_changee"]);
const lire = (data: unknown): ReponseAccord => ({ etat: typeof data === "string" && etats.has(data) ? (data as ReponseAccord["etat"]) : "erreur" });

export async function repondreAccord(jeton: string, nom: string, photoAcceptee: boolean): Promise<ReponseAccord> {
  if (!estJeton(jeton)) return { etat: "introuvable" };
  const n = typeof nom === "string" ? nom.trim() : "";
  if (!n || n.length > 60) return { etat: "nom" };
  const { data, error } = await client().rpc("accord_repondre", { jeton, nom: n, photo_acceptee: photoAcceptee === true, version: VERSION_ACCORD });
  if (error) return { etat: "erreur" };
  const r = lire(data);
  if (r.etat === "ok") updateTag("equipe");
  return r;
}

export async function retirerAccord(jeton: string): Promise<ReponseAccord> {
  if (!estJeton(jeton)) return { etat: "introuvable" };
  const { data, error } = await client().rpc("accord_retirer", { jeton });
  if (error) return { etat: "erreur" };
  const r = lire(data);
  if (r.etat === "ok") updateTag("equipe");
  return r;
}
