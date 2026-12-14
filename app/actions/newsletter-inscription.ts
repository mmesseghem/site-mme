"use server";
// Inscription à la newsletter depuis le site, en deux temps (double confirmation) :
// 1. la personne donne son adresse → on lui envoie un e-mail avec un lien signé (rien n'est enregistré sur le site) ;
// 2. elle ouvre le lien et clique sur « Je confirme » → l'adresse est ajoutée à la liste Mailjet, avec sa langue.
// Un simple passage sur le lien (par exemple l'analyse automatique d'une messagerie) n'inscrit personne : il faut cliquer.
import { headers } from "next/headers";
import { hasLocale, type Locale } from "@/lib/i18n";
import { adresseSite } from "@/lib/admin/session";
import { envoyerEmail, mailjetConfigure } from "@/lib/mailjet";
import { ajouterInscrit, inscriptionsConfigurees } from "@/lib/mailjet-campagnes";
import { creerJeton, lireJeton } from "@/lib/newsletter-jeton";
import { textesInscription } from "@/content/newsletter-inscription";

export type EtatInscription =
  | { statut: "initial" }
  | { statut: "envoye" }
  | { statut: "demo" }
  | { statut: "invalide"; erreurs: { email?: boolean; consentement?: boolean }; email: string }
  | { statut: "trop" }
  | { statut: "erreur" };

// Anti-spam : 5 demandes par heure et par appareil (en mémoire seulement), champ piège, délai minimum de 3 secondes.
const LIMITE = 5;
const FENETRE_MS = 60 * 60 * 1000;
const compteurs = new Map<string, number[]>();
function tropDeDemandes(ip: string): boolean {
  const maintenant = Date.now();
  const recentes = (compteurs.get(ip) ?? []).filter((t) => maintenant - t < FENETRE_MS);
  if (recentes.length >= LIMITE) { compteurs.set(ip, recentes); return true; }
  recentes.push(maintenant);
  compteurs.set(ip, recentes);
  if (compteurs.size > 5000) compteurs.clear();
  return false;
}
const champ = (form: FormData, cle: string) => { const v = form.get(cle); return typeof v === "string" ? v.trim() : ""; };

export async function demanderInscription(_precedent: EtatInscription, form: FormData): Promise<EtatInscription> {
  const email = champ(form, "email").toLowerCase();
  const langueChoisie = champ(form, "langue");
  const langue: Locale = hasLocale(langueChoisie) ? langueChoisie : "fr";

  const erreurs: { email?: boolean; consentement?: boolean } = {};
  if (!email || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) erreurs.email = true;
  if (form.get("consentement") !== "oui") erreurs.consentement = true;
  if (erreurs.email || erreurs.consentement) return { statut: "invalide", erreurs, email };

  const debut = Number(champ(form, "debut"));
  if (champ(form, "site_web") !== "" || (debut && Date.now() - debut < 3000)) return { statut: "erreur" };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  if (tropDeDemandes(ip)) return { statut: "trop" };

  // Tant que la liste Mailjet n'est pas réglée dans Vercel : rien n'est envoyé, on l'annonce honnêtement.
  if (!inscriptionsConfigurees() || !mailjetConfigure()) return { statut: "demo" };
  const jeton = creerJeton(email, langue);
  if (!jeton) return { statut: "demo" };

  // Le lien et l'e-mail sont dans la langue choisie pour la newsletter (sinon celle de la page).
  const t = textesInscription[langue];
  const lien = `${await adresseSite()}/${langue}/newsletter/confirmer?j=${encodeURIComponent(jeton)}`;
  const ok = await envoyerEmail({ a: email, sujet: t.mailSujet, texte: t.mailTexte(lien) });
  return ok ? { statut: "envoye" } : { statut: "erreur" };
}

export type EtatConfirmation = { statut: "initial" | "ok" | "invalide" | "expire" | "erreur" };

export async function confirmerInscription(_precedent: EtatConfirmation, form: FormData): Promise<EtatConfirmation> {
  const lu = lireJeton(champ(form, "j"));
  if (lu === null) return { statut: "invalide" };
  if (lu === "expire") return { statut: "expire" };
  return (await ajouterInscrit(lu.email, lu.langue)) ? { statut: "ok" } : { statut: "erreur" };
}
