"use server";
// Fiches de l'équipe, partie 2 : envoyer une demande d'accord par e-mail (gestion de l'équipe).
// La personne répond sur la page du lien (app/[lang]/accord/[jeton]), sans compte.
import { createHash, randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { adresseSite, exigerSession, gereEquipe } from "@/lib/admin/session";
import { textesAccord } from "@/lib/equipe-accord";
import { hasLocale } from "@/lib/i18n";

export type ResultatAccord = { ok?: string; erreur?: string };

export async function demanderAccord(ficheId: string, langue: string): Promise<ResultatAccord> {
  const { supabase, profil } = await exigerSession();
  if (!gereEquipe(profil)) return { erreur: "Votre compte n'a pas la case « Gère l'équipe »." };
  if (!/^[0-9a-f-]{36}$/.test(ficheId)) return { erreur: "Fiche introuvable." };
  const lang = hasLocale(langue) ? langue : "fr";

  const cle = process.env.MAILJET_API_KEY;
  const secret = process.env.MAILJET_SECRET_KEY;
  const expediteur = process.env.MEDIC_EXPEDITEUR;
  if (!cle || !secret || !expediteur) return { erreur: "L'envoi d'e-mails n'est pas configuré sur cette version du site." };

  const [{ data: fiche }, { data: interne }] = await Promise.all([
    supabase.from("fiches_equipe").select("nom_affiche, photo_chemin").eq("id", ficheId).maybeSingle<{ nom_affiche: string; photo_chemin: string | null }>(),
    supabase.from("fiches_equipe_interne").select("email").eq("id", ficheId).maybeSingle<{ email: string | null }>(),
  ]);
  if (!fiche) return { erreur: "Fiche introuvable." };
  const email = interne?.email;
  if (!email) return { erreur: "Ajoutez d'abord l'adresse e-mail (partie interne de la fiche), puis enregistrez." };

  // Le code du lien n'est jamais enregistré : la base n'en garde que l'empreinte.
  const jeton = randomBytes(32).toString("base64url");
  const empreinte = createHash("sha256").update(jeton, "utf8").digest("hex");

  // Les demandes précédentes de cette fiche sont remplacées (seul le dernier lien permet de répondre).
  await supabase.from("demandes_accord").update({ remplacee: true }).eq("fiche_id", ficheId).eq("remplacee", false);
  const { data: demande, error } = await supabase
    .from("demandes_accord")
    .insert({ fiche_id: ficheId, jeton_empreinte: empreinte, langue: lang, nom_propose: fiche.nom_affiche, photo_chemin: fiche.photo_chemin })
    .select("id")
    .single<{ id: string }>();
  if (error || !demande) return { erreur: "La demande n'a pas pu être enregistrée. Réessayez." };

  const t = textesAccord[lang];
  const lien = `${await adresseSite()}/${lang}/accord/${jeton}`;
  let envoye = false;
  try {
    const r = await fetch("https://api.mailjet.com/v3.1/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${cle}:${secret}`).toString("base64"),
      },
      body: JSON.stringify({
        Messages: [
          {
            From: { Email: expediteur, Name: "Maison Médicale Esseghem" },
            To: [{ Email: email }],
            Subject: t.sujet,
            TextPart: t.corps(lien),
          },
        ],
      }),
      cache: "no-store",
    });
    envoye = r.ok;
    if (!r.ok) console.error("Mailjet : demande d'accord refusée, code", r.status);
  } catch {
    console.error("Mailjet : demande d'accord non envoyée (service injoignable)");
  }
  if (!envoye) {
    // Un lien jamais reçu ne doit pas rester utilisable.
    await supabase.from("demandes_accord").update({ remplacee: true }).eq("id", demande.id);
    return { erreur: "L'e-mail n'a pas pu partir. Réessayez dans un instant." };
  }
  updateTag("equipe");
  return { ok: `Demande envoyée à ${email}.` };
}

// ---------- Adresses e-mail et noms complets (partie interne des fiches), en une fois ----------
export async function enregistrerAdresses(lignes: { id: string; nom_complet: string; email: string }[]): Promise<ResultatAccord> {
  const { supabase, profil } = await exigerSession();
  if (!gereEquipe(profil)) return { erreur: "Votre compte n'a pas la case « Gère l'équipe »." };
  if (!Array.isArray(lignes) || lignes.length > 200) return { erreur: "Liste invalide." };
  const propres: { id: string; nom_complet: string | null; email: string | null }[] = [];
  for (const l of lignes) {
    if (typeof l?.id !== "string" || !/^[0-9a-f-]{36}$/.test(l.id)) continue;
    const nom = typeof l.nom_complet === "string" ? l.nom_complet.trim().slice(0, 120) : "";
    const email = typeof l.email === "string" ? l.email.trim().toLowerCase().slice(0, 200) : "";
    if (email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) return { erreur: `Adresse invalide : ${email}` };
    propres.push({ id: l.id, nom_complet: nom || null, email: email || null });
  }
  if (!propres.length) return { erreur: "Rien à enregistrer." };
  const { error } = await supabase.from("fiches_equipe_interne").upsert(propres);
  if (error) return { erreur: "L'enregistrement a échoué. Réessayez." };
  return { ok: `${propres.length} fiche(s) enregistrée(s).` };
}
