// Fiches de l'équipe (trombinoscope, pages des pôles) : types et petites aides communes
// à l'espace d'administration et au site. Aucune donnée ici : tout vient de Supabase (0004_equipe.sql).
import type { Textes } from "@/lib/newsletter";
import { equipe as pagesEquipe } from "@/lib/site";

export type Pole = { slug: string; nom: Textes; couleur: string; page: string | null; ordre: number };

export type LienPole = { pole: string; principal: boolean; ordre: number };

export type Fiche = {
  id: string;
  nom_affiche: string;
  fonction: Textes;
  page: string | null;
  photo_chemin: string | null;
  accord_photo_le: string | null;
  arrivee_le: string | null;
  depart_le: string | null;
  modifiee_le?: string;
};

export type FicheInterne = { nom_complet: string | null; email: string | null };

/** Rangement des photos dans Supabase Storage. */
export const RANGEMENT_PHOTOS = "photos-equipe";

/** Taille du portrait enregistré (carré). Sert au rond (trombinoscope) et au carré arrondi (pages d'une personne). */
export const TAILLE_PHOTO = 600;

/** Délai avant l'effacement de la photo d'une personne partie (décision du 4/12/2026). */
export const JOURS_AVANT_EFFACEMENT = 30;

/** Pages propres à une personne (logopédie, psychologue…) : toutes les pages de « L'équipe ». */
export const pagesPossibles: readonly string[] = pagesEquipe;

/** Nom de fichier imposé par la base : identifiant aléatoire + extension. */
export const estCheminPhoto = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f-]{36}\.(jpg|webp)$/.test(s);

/** Adresse publique d'une photo. Le site ne la demande qu'avec l'accord (colonne « photo_publique »). */
export function urlPhoto(chemin: string): string {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
  return `${base}/storage/v1/object/public/${RANGEMENT_PHOTOS}/${chemin}`;
}

/** Initiales affichées sans photo : « Bernadette » → B, « Dr Magali Noki » → MN. */
export function initiales(nom: string): string {
  const mots = nom.replace(/^\s*(dr|docteur|dre)\.?\s+/i, "").trim().split(/\s+/).filter(Boolean);
  if (!mots.length) return "?";
  const premiere = (m: string) => m.charAt(0).toLocaleUpperCase("fr");
  return mots.length === 1 ? premiere(mots[0]) : premiere(mots[0]) + premiere(mots[mots.length - 1]);
}

export type EtatPhoto = "publiee" | "attente" | "aucune";

export function etatPhoto(f: Pick<Fiche, "photo_chemin" | "accord_photo_le">): EtatPhoto {
  if (!f.photo_chemin) return "aucune";
  return f.accord_photo_le ? "publiee" : "attente";
}

export const libellesEtatPhoto: Record<EtatPhoto, string> = {
  publiee: "Photo publiée",
  attente: "En attente d'accord",
  aucune: "Initiales",
};

/** Présente aujourd'hui (même règle que la base : arrivée passée, départ pas encore atteint). */
export function estPresente(f: Pick<Fiche, "arrivee_le" | "depart_le">, aujourdhui: string): boolean {
  return (!f.arrivee_le || f.arrivee_le <= aujourdhui) && (!f.depart_le || f.depart_le > aujourdhui);
}
