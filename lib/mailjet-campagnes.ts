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

/** Titre interne d'un envoi « chacun dans sa langue » (une campagne par langue, chacune vers un segment). */
export const titreParLangue = (numero: number, langue: Locale, listeId: number) => `${titreCampagne(numero, langue, listeId)} · par langue`;
const estDuNumero = (t: string, numero: number, listeId: number) => t.startsWith(`Newsletter MME n°${numero} · `) && t.includes(` · liste ${listeId}`);
const estParLangue = (t: string) => t.endsWith(" · par langue");

/** Campagnes déjà préparées pour cette liste (statut 0 = brouillon ; au-delà = programmée ou envoyée). */
async function brouillonsDeLaListe(listeId: number): Promise<Brouillon[] | null> {
  const r = await appel<{ Data: Brouillon[] }>(`/campaigndraft?ContactsList=${listeId}&Limit=1000`);
  return r.ok ? r.donnees?.Data ?? [] : null;
}

/** Prépare (ou reprend) le brouillon, y met le contenu et l'envoie. */
async function preparerEtEnvoyer(c: { titre: string; langue: Locale; listeId: number; segmentId?: number; sujet: string; html: string; texte: string; existants: Brouillon[] }):
  Promise<{ ok: true } | { ok: false; erreur: string }> {
  let id = c.existants.find((d) => d.Title === c.titre && d.Status === 0)?.ID;
  if (!id) {
    const cree = await appel<{ Data: Brouillon[] }>("/campaigndraft", {
      methode: "POST",
      corps: {
        Locale: locales[c.langue],
        Sender: process.env.NEWSLETTER_EXPEDITEUR_NOM || "Maison Médicale Esseghem",
        SenderEmail: process.env.NEWSLETTER_EXPEDITEUR,
        Subject: c.sujet.slice(0, 200),
        ContactsListID: c.listeId,
        Title: c.titre,
        ...(c.segmentId ? { SegmentationID: c.segmentId } : {}),
      },
    });
    id = cree.donnees?.Data?.[0]?.ID;
    if (!cree.ok || !id) return { ok: false, erreur: "Mailjet a refusé de préparer l'envoi (expéditeur validé ? liste existante ?). Rien n'a été envoyé." };
  } else {
    // Brouillon repris : on remet le sujet et le segment, au cas où ils auraient changé.
    const maj = await appel(`/campaigndraft/${id}`, { methode: "PUT", corps: { Subject: c.sujet.slice(0, 200), ...(c.segmentId ? { SegmentationID: c.segmentId } : {}) } });
    if (!maj.ok) return { ok: false, erreur: "Mailjet a refusé de mettre à jour le brouillon. Rien n'a été envoyé." };
  }
  const contenu = await appel(`/campaigndraft/${id}/detailcontent`, { methode: "POST", corps: { "Html-part": c.html, "Text-part": c.texte } });
  if (!contenu.ok) return { ok: false, erreur: "Mailjet a refusé le contenu de l'e-mail. Rien n'a été envoyé." };
  const envoi = await appel(`/campaigndraft/${id}/send`, { methode: "POST", corps: {} });
  if (!envoi.ok) return { ok: false, erreur: "Mailjet a refusé l'envoi (crédits du compte ? expéditeur ?). Vérifiez dans Mailjet avant de réessayer." };
  return { ok: true };
}

/**
 * Envoi dans UNE langue à toute la liste. Refuse si ce numéro, dans cette langue, est déjà parti (ou programmé)
 * vers cette liste, ou s'il y est déjà parti « chacun dans sa langue ».
 */
export async function envoyerCampagne(c: { numero: number; langue: Locale; listeId: number; sujet: string; html: string; texte: string }):
  Promise<{ ok: true } | { ok: false; erreur: string }> {
  if (!campagnesConfigurees()) return { ok: false, erreur: "L'envoi aux inscrits n'est pas encore configuré (clés du compte principal Mailjet)." };
  const titre = titreCampagne(c.numero, c.langue, c.listeId);
  const existants = await brouillonsDeLaListe(c.listeId);
  if (!existants) return { ok: false, erreur: "Mailjet n'a pas répondu. Rien n'a été envoyé ; réessayez plus tard." };
  if (existants.some((d) => d.Title === titre && d.Status > 0)) return { ok: false, erreur: "Ce numéro a déjà été envoyé (dans cette langue) à cette liste." };
  if (existants.some((d) => d.Status > 0 && estDuNumero(d.Title, c.numero, c.listeId) && estParLangue(d.Title)))
    return { ok: false, erreur: "Ce numéro est déjà parti à cette liste « chacun dans sa langue » : un second envoi ferait doublon." };
  return preparerEtEnvoyer({ ...c, titre, existants });
}

// ---------- Envoi « chacun dans sa langue » ----------
// Chaque contact a (ou non) une propriété « langue » (fr / nl / en), remplie à l'inscription sur le site.
// Trois segments Mailjet (filtres) : NL = langue nl ; EN = langue en ; FR = tous les autres, y compris
// les contacts sans langue (anciens inscrits). Une campagne par langue, chacune vers son segment.

/** Règle de chaque segment. Le nom porte une version : changer une règle = changer de nom (l'ancien segment reste intact). */
const segments: Record<Locale, { nom: string; regle: string }> = {
  nl: { nom: "MME langue NL (v1)", regle: '(langue="nl")' },
  en: { nom: "MME langue EN (v1)", regle: '(langue="en")' },
  fr: { nom: "MME langue FR et sans langue (v1)", regle: '((not IsProvided(langue))) OR ((langue!="nl") AND (langue!="en"))' },
};

/** Retrouve ou crée les trois segments (et la propriété « langue », nécessaire à leurs règles). */
async function segmentsLangues(): Promise<Record<Locale, number> | null> {
  if (!(await proprieteLangue())) return null;
  const r = await appel<{ Data: { ID: number; Name: string }[] }>("/contactfilter?Limit=1000");
  if (!r.ok) return null;
  const trouves = r.donnees?.Data ?? [];
  const ids: Partial<Record<Locale, number>> = {};
  for (const l of ["fr", "nl", "en"] as Locale[]) {
    let id = trouves.find((f) => f.Name === segments[l].nom)?.ID;
    if (!id) {
      const cree = await appel<{ Data: { ID: number }[] }>("/contactfilter", {
        methode: "POST",
        corps: { Name: segments[l].nom, Expression: segments[l].regle, Description: "Créé par le site de la MME pour l'envoi de la newsletter dans la langue de chacun. Ne pas modifier." },
      });
      id = cree.donnees?.Data?.[0]?.ID;
      if (!cree.ok || !id) return null;
    }
    ids[l] = id;
  }
  return ids as Record<Locale, number>;
}

export type Repartition = Record<Locale, number>;

/** Pages successives d'une ressource Mailjet (1 000 par page). */
async function toutLire<T>(chemin: string): Promise<T[] | null> {
  const tout: T[] = [];
  for (let offset = 0; offset < 100_000; offset += 1000) {
    const r = await appel<{ Data: T[] }>(`${chemin}&Limit=1000&Offset=${offset}`);
    if (!r.ok) return null;
    const page = r.donnees?.Data ?? [];
    tout.push(...page);
    if (page.length < 1000) return tout;
  }
  return tout;
}

/**
 * Combien d'inscrits recevront chaque langue (lecture seule, aucune adresse gardée : seuls les numéros
 * internes Mailjet et la langue sont lus, puis comptés). null si Mailjet ne permet pas de compter
 * ou si le total ne correspond pas au nombre d'inscrits de la liste.
 */
export async function repartitionParLangue(listeId: number, inscrits: number): Promise<Repartition | null> {
  if (!campagnesConfigurees()) return null;
  const abonnes = await toutLire<{ ContactID: number; IsUnsubscribed: boolean }>(`/listrecipient?ContactsList=${listeId}&Unsub=false`);
  const donnees = await toutLire<{ ContactID: number; Data: { Name: string; Value: unknown }[] }>(`/contactdata?ContactsList=${listeId}`);
  if (!abonnes || !donnees) return null;
  const langueDe = new Map<number, unknown>(donnees.map((c) => [c.ContactID, c.Data.find((d) => d.Name === "langue")?.Value]));
  const ids = new Set(abonnes.filter((a) => !a.IsUnsubscribed).map((a) => a.ContactID));
  const rep: Repartition = { fr: 0, nl: 0, en: 0 };
  for (const id of ids) {
    const v = langueDe.get(id);
    rep[v === "nl" ? "nl" : v === "en" ? "en" : "fr"]++;
  }
  return rep.fr + rep.nl + rep.en === inscrits ? rep : null;
}

export type ResultatLangue = { langue: Locale; etat: "envoye" | "deja" | "vide" | "erreur"; erreur?: string };

/**
 * Envoie le numéro à toute la liste, chacun dans sa langue : une campagne par langue, vers son segment.
 * Reprend là où un essai précédent s'est arrêté (une langue déjà partie n'est pas renvoyée).
 * Refuse si le numéro est déjà parti à cette liste dans une seule langue (doublon pour une partie des inscrits).
 */
export async function envoyerParLangue(c: { numero: number; listeId: number; repartition: Repartition | null; contenus: Record<Locale, { sujet: string; html: string; texte: string }> }):
  Promise<{ ok: true; resultats: ResultatLangue[] } | { ok: false; erreur: string }> {
  if (!campagnesConfigurees()) return { ok: false, erreur: "L'envoi aux inscrits n'est pas encore configuré (clés du compte principal Mailjet)." };
  const existants = await brouillonsDeLaListe(c.listeId);
  if (!existants) return { ok: false, erreur: "Mailjet n'a pas répondu. Rien n'a été envoyé ; réessayez plus tard." };
  if (existants.some((d) => d.Status > 0 && estDuNumero(d.Title, c.numero, c.listeId) && !estParLangue(d.Title)))
    return { ok: false, erreur: "Ce numéro est déjà parti à cette liste dans une seule langue : un second envoi ferait doublon." };
  const segs = await segmentsLangues();
  if (!segs) return { ok: false, erreur: "Mailjet a refusé de préparer les groupes par langue. Rien n'a été envoyé." };

  const resultats: ResultatLangue[] = [];
  // Le néerlandais et l'anglais d'abord (petits groupes) : un souci s'y voit avant l'envoi au grand groupe.
  for (const langue of ["nl", "en", "fr"] as Locale[]) {
    const titre = titreParLangue(c.numero, langue, c.listeId);
    if (existants.some((d) => d.Title === titre && d.Status > 0)) { resultats.push({ langue, etat: "deja" }); continue; }
    if (c.repartition && c.repartition[langue] === 0) { resultats.push({ langue, etat: "vide" }); continue; }
    const r = await preparerEtEnvoyer({ titre, langue, listeId: c.listeId, segmentId: segs[langue], ...c.contenus[langue], existants });
    if (!r.ok) { resultats.push({ langue, etat: "erreur", erreur: r.erreur }); break; } // on s'arrête : rien d'autre ne part
    resultats.push({ langue, etat: "envoye" });
  }
  return { ok: true, resultats };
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
