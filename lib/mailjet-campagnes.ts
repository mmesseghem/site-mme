// Envoi de la newsletter aux inscrits : campagnes Mailjet sur le COMPTE PRINCIPAL de la MME
// (celui qui garde les listes de contacts, par exemple « A Tous patients »).
// Côté serveur uniquement. Clés et expéditeur dans les réglages Vercel, jamais dans le code :
// MAILJET_PRINCIPAL_API_KEY, MAILJET_PRINCIPAL_SECRET_KEY, NEWSLETTER_EXPEDITEUR (adresse validée dans ce compte).
// Aucune adresse d'inscrit ne passe par le site : Mailjet envoie lui-même à sa liste.
import type { Locale } from "@/lib/i18n";

const API = "https://api.mailjet.com/v3/REST";

export function campagnesConfigurees(): boolean {
  return Boolean(process.env.MAILJET_PRINCIPAL_API_KEY && process.env.MAILJET_PRINCIPAL_SECRET_KEY && process.env.NEWSLETTER_EXPEDITEUR);
}

async function appel<T>(chemin: string, options: { methode?: "GET" | "POST" | "PUT"; corps?: unknown } = {}): Promise<{ ok: boolean; donnees?: T; code?: number }> {
  try {
    const r = await fetch(API + chemin, {
      method: options.methode ?? "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${process.env.MAILJET_PRINCIPAL_API_KEY}:${process.env.MAILJET_PRINCIPAL_SECRET_KEY}`).toString("base64"),
      },
      body: options.corps === undefined ? undefined : JSON.stringify(options.corps),
      cache: "no-store",
    });
    // On note seulement le code d'erreur, jamais le contenu ni une adresse.
    if (!r.ok) { console.error("Mailjet (compte principal) : refus, code", r.status, chemin.split("?")[0].replace(/\d+/g, "…")); return { ok: false, code: r.status }; }
    const texte = await r.text();
    return { ok: true, donnees: texte ? (JSON.parse(texte) as T) : undefined };
  } catch {
    console.error("Mailjet (compte principal) : injoignable");
    return { ok: false };
  }
}

export type Liste = { id: number; nom: string; inscrits: number };

/** Listes de contacts du compte principal, avec leur nombre d'inscrits (désinscrits non comptés). */
export async function listesMailjet(): Promise<Liste[] | null> {
  if (!campagnesConfigurees()) return null;
  const r = await appel<{ Data: { ID: number; Name: string; SubscriberCount: number; IsDeleted: boolean }[] }>("/contactslist?Limit=200");
  if (!r.ok || !r.donnees) return null;
  return r.donnees.Data.filter((x) => !x.IsDeleted)
    .map((x) => ({ id: x.ID, nom: x.Name, inscrits: x.SubscriberCount }))
    .sort((a, b) => b.inscrits - a.inscrits);
}

const locales: Record<Locale, string> = { fr: "fr_FR", nl: "nl_NL", en: "en_GB" };

/** Titre interne de la campagne : sert aussi à empêcher d'envoyer deux fois le même numéro à la même liste. */
export const titreCampagne = (numero: number, langue: Locale, listeId: number) => `Newsletter MME n°${numero} · ${langue.toUpperCase()} · liste ${listeId}`;

type Brouillon = { ID: number; Title: string; Status: number };

/**
 * Crée la campagne et l'envoie tout de suite à la liste. Refuse si ce numéro, dans cette langue,
 * est déjà parti (ou programmé) vers cette liste.
 */
export async function envoyerCampagne(c: { numero: number; langue: Locale; listeId: number; sujet: string; html: string; texte: string }):
  Promise<{ ok: true } | { ok: false; erreur: string }> {
  if (!campagnesConfigurees()) return { ok: false, erreur: "L'envoi aux inscrits n'est pas encore configuré (clés du compte principal Mailjet)." };
  const titre = titreCampagne(c.numero, c.langue, c.listeId);

  // Déjà envoyé ? (statut 0 = brouillon ; au-delà = programmé ou envoyé ; négatif = supprimé ou archivé)
  const existants = await appel<{ Data: Brouillon[] }>(`/campaigndraft?ContactsList=${c.listeId}&Limit=1000`);
  if (!existants.ok) return { ok: false, erreur: "Mailjet n'a pas répondu. Rien n'a été envoyé ; réessayez plus tard." };
  const memes = (existants.donnees?.Data ?? []).filter((d) => d.Title === titre);
  if (memes.some((d) => d.Status > 0)) return { ok: false, erreur: "Ce numéro a déjà été envoyé (dans cette langue) à cette liste." };

  let id = memes.find((d) => d.Status === 0)?.ID;
  if (!id) {
    const cree = await appel<{ Data: Brouillon[] }>("/campaigndraft", {
      methode: "POST",
      corps: {
        Locale: locales[c.langue],
        Sender: process.env.NEWSLETTER_EXPEDITEUR_NOM || "Maison Médicale Esseghem",
        SenderEmail: process.env.NEWSLETTER_EXPEDITEUR,
        Subject: c.sujet.slice(0, 200),
        ContactsListID: c.listeId,
        Title: titre,
      },
    });
    id = cree.donnees?.Data?.[0]?.ID;
    if (!cree.ok || !id) return { ok: false, erreur: "Mailjet a refusé de préparer l'envoi (expéditeur validé ? liste existante ?). Rien n'a été envoyé." };
  }
  const contenu = await appel(`/campaigndraft/${id}/detailcontent`, { methode: "POST", corps: { "Html-part": c.html, "Text-part": c.texte } });
  if (!contenu.ok) return { ok: false, erreur: "Mailjet a refusé le contenu de l'e-mail. Rien n'a été envoyé." };
  const envoi = await appel(`/campaigndraft/${id}/send`, { methode: "POST", corps: {} });
  if (!envoi.ok) return { ok: false, erreur: "Mailjet a refusé l'envoi (crédits du compte ? expéditeur ?). Vérifiez dans Mailjet avant de réessayer." };
  return { ok: true };
}

// ---------- Inscription à la newsletter depuis le site ----------

/** Liste Mailjet qui reçoit les inscriptions du site (numéro de la liste, réglage Vercel NEWSLETTER_LISTE_ID). */
export function listeInscriptions(): number | null {
  const n = Number(process.env.NEWSLETTER_LISTE_ID);
  return Number.isInteger(n) && n > 0 ? n : null;
}
export const inscriptionsConfigurees = () => campagnesConfigurees() && listeInscriptions() !== null;

/** Crée au besoin la propriété « langue » des contacts (pour envoyer à chacun la newsletter dans sa langue). */
async function proprieteLangue(): Promise<boolean> {
  const r = await appel<{ Data: { Name: string }[] }>("/contactmetadata?Limit=1000");
  if (!r.ok) return false;
  if (r.donnees?.Data.some((m) => m.Name === "langue")) return true;
  return (await appel("/contactmetadata", { methode: "POST", corps: { Datatype: "str", Name: "langue", NameSpace: "static" } })).ok;
}

/** Ajoute (ou réinscrit) une adresse confirmée dans la liste des inscriptions, avec sa langue. */
export async function ajouterInscrit(email: string, langue: Locale): Promise<boolean> {
  const liste = listeInscriptions();
  if (!campagnesConfigurees() || !liste) return false;
  if (!(await proprieteLangue())) return false;
  const r = await appel(`/contactslist/${liste}/managecontact`, {
    methode: "POST",
    corps: { Email: email, Action: "addforce", Properties: { langue } },
  });
  return r.ok;
}
