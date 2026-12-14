// Inscriptions aux activités : traitement de la liste d'attente et e-mails (côté serveur uniquement).
// Utilise la connexion « de service » : ne jamais importer ce fichier dans un composant « use client ».
import { clientService, serviceConfigure } from "@/lib/supabase/service";
import { envoyerEmail } from "@/lib/mailjet";
import { decrireQuand } from "@/lib/inscriptions";
import { lireActivite, type Activite } from "@/lib/planning";
import { textesInscription } from "@/content/inscriptions";
import type { Locale } from "@/lib/i18n";

export const COLONNES_ACTIVITE = "id, titre, description, blocs, categorie_id, public_vise, publics, lieu_type, lieu, lieu_langues, gratuit, prix, heure_debut, heure_fin, repetition, pauses, exceptions, premiere_date, derniere_date, vitrine, temps_fort, annonce_des, inscription_requise, inscription_souhaitee, intention_venue, infos_inscription, inscription_avant, places, places_restantes, anime_par, publiee, inscription_en_ligne, inscription_mode, liste_attente, inscriptions_fermees, compte_inscriptions";

type LigneInscription = {
  id: string; activite_id: string; seance: string | null; prenom: string; nom: string; telephone: string;
  email: string | null; langue: Locale; code_annulation: string; proposee_jusqua: string | null;
};

/** « jeudi 14 janvier à 10:00 » (heure de Bruxelles). */
export function formatLimite(iso: string, lang: Locale): string {
  const loc = { fr: "fr-BE", nl: "nl-BE", en: "en-GB" }[lang];
  return new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" })
    .format(new Date(iso));
}

export async function lireActiviteService(id: string): Promise<Activite | null> {
  const { data } = await clientService().from("activites").select(COLONNES_ACTIVITE).eq("id", id).maybeSingle<Activite>();
  return data ? lireActivite(data) : null;
}

/**
 * Prévient l'organisateur·rice de l'activité (si l'option est cochée dans l'éditeur).
 * L'adresse n'est jamais stockée dans l'activité : on la lit dans le compte de la personne.
 */
export async function notifierOrganisateur(activiteId: string, sujet: string, lignes: string[]): Promise<void> {
  if (!serviceConfigure()) return;
  const base = clientService();
  const { data: o } = await base.from("activites_organisation").select("organisateur_id, organisateur_fiche, notifier")
    .eq("activite_id", activiteId).maybeSingle<{ organisateur_id: string | null; organisateur_fiche: string | null; notifier: boolean }>();
  if (!o?.notifier || (!o.organisateur_id && !o.organisateur_fiche)) return;
  // Un compte de l'espace d'administration, ou un membre de l'équipe (adresse dans la partie interne de sa fiche).
  let email: string | null | undefined;
  if (o.organisateur_id) {
    const { data: u } = await base.auth.admin.getUserById(o.organisateur_id);
    email = u.user?.email;
  } else {
    const { data: f } = await base.from("fiches_equipe_interne").select("email").eq("id", o.organisateur_fiche!).maybeSingle<{ email: string | null }>();
    email = f?.email;
  }
  if (!email) return;
  await envoyerEmail({
    a: email,
    nomExpediteur: "Site MME – inscriptions",
    sujet,
    texte: [...lignes, "", "Détail : espace d'administration > Planning > l'activité > Inscriptions (pour les personnes qui y ont accès).",
      "(Pour ne plus recevoir ces e-mails : dans l'éditeur de l'activité, décocher « Prévenir l'organisateur·rice par e-mail ».)"].join("\n"),
  });
}

/**
 * Liste d'attente automatique : expire les propositions dont le délai est passé et propose les places libres
 * (fonction traiter_listes_attente de la base), puis envoie les e-mails aux personnes et à l'organisateur·rice.
 * Renvoie le nombre de changements (pour rafraîchir le planning si besoin).
 */
export async function traiterEtPrevenir(activiteId: string | null, origine: string): Promise<number> {
  if (!serviceConfigure()) return 0;
  const base = clientService();
  const { data, error } = await base.rpc("traiter_listes_attente", { p_activite: activiteId });
  const evenements = (Array.isArray(data) ? data : []) as { inscription_id: string; evenement: "proposee" | "expiree" }[];
  if (error || !evenements.length) return 0;

  const { data: lignes } = await base.from("inscriptions")
    .select("id, activite_id, seance, prenom, nom, telephone, email, langue, code_annulation, proposee_jusqua")
    .in("id", evenements.map((e) => e.inscription_id)).returns<LigneInscription[]>();
  const activites = new Map<string, Activite | null>();
  for (const e of evenements) {
    const i = lignes?.find((x) => x.id === e.inscription_id);
    if (!i) continue;
    if (!activites.has(i.activite_id)) activites.set(i.activite_id, await lireActiviteService(i.activite_id));
    const a = activites.get(i.activite_id);
    if (!a) continue;
    const lang = i.langue ?? "fr";
    const t = textesInscription[lang];
    const quand = decrireQuand(a, i.seance, lang);
    const qui = `${i.prenom} ${i.nom}`;
    if (e.evenement === "proposee" && i.proposee_jusqua) {
      const jusqua = formatLimite(i.proposee_jusqua, lang);
      const envoye = i.email ? await envoyerEmail({
        a: i.email,
        sujet: t.mailSujetProposee(a.titre[lang]),
        texte: [t.mailBonjour(i.prenom), "", t.mailProposee(a.titre[lang], quand, jusqua), "", t.mailConfirmer,
          `${origine}/${lang}/inscription/${i.code_annulation}`, "", t.mailFin].join("\n"),
      }) : false;
      await notifierOrganisateur(i.activite_id, `Place proposée – ${a.titre.fr}`, [
        `${a.titre.fr} – ${decrireQuand(a, i.seance, "fr")}`,
        `Une place s'est libérée : elle est proposée à ${qui} (liste d'attente), jusqu'au ${formatLimite(i.proposee_jusqua, "fr")}.`,
        envoye ? "La personne a reçu un e-mail pour confirmer."
          : `⚠ Pas d'e-mail envoyé (${i.email ? "échec de l'envoi" : "pas d'adresse"}) : appelez ${i.telephone}, puis confirmez ou annulez dans l'espace d'administration.`,
      ]);
    } else if (e.evenement === "expiree") {
      if (i.email) {
        await envoyerEmail({
          a: i.email,
          sujet: t.mailSujetExpiree(a.titre[lang]),
          texte: [t.mailBonjour(i.prenom), "", t.mailExpiree(a.titre[lang], quand), "", t.mailFin].join("\n"),
        });
      }
      await notifierOrganisateur(i.activite_id, `Délai dépassé – ${a.titre.fr}`, [
        `${a.titre.fr} – ${decrireQuand(a, i.seance, "fr")}`,
        `${qui} n'a pas confirmé la place proposée à temps : la place passe à la personne suivante (s'il y en a une).`,
      ]);
    }
  }
  return evenements.length;
}
