"use server";
// Actions de la newsletter (rôles « contenu » et « administrateur »). Revérifiées côté serveur à chaque appel.
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { exigerSession } from "@/lib/admin/session";
import { traduire as traduireDeepL } from "@/lib/traduction";
import { nettoyerBlocs, nettoyerTextes } from "@/lib/admin/nettoyage";
import { retirerMetadonnees } from "@/lib/admin/jpeg";
import { langues, languesManquantes, photosManquantes, RANGEMENT_IMAGES, type Bloc, type Numero, type Textes } from "@/lib/newsletter";
import { emailNewsletter } from "@/lib/newsletter-email";
import { envoyerEmail, mailjetConfigure } from "@/lib/mailjet";
import { campagnesConfigurees, envoyerCampagne, envoyerParLangue, listesMailjet, repartitionParLangue, type Liste, type Repartition } from "@/lib/mailjet-campagnes";
import type { Locale } from "@/lib/i18n";
import { clientService, serviceConfigure } from "@/lib/supabase/service";

const rolesEdition = ["administrateur", "contenu"] as const;
export type Resultat = { ok?: string; erreur?: string };

export async function creerNumero() {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) redirect("/admin");
  const { data } = await supabase
    .from("newsletters")
    .insert({ titre: { fr: "", nl: "", en: "" }, blocs: [{ id: crypto.randomUUID(), type: "texte", textes: { fr: "", nl: "", en: "" } }] })
    .select("id")
    .single<{ id: string }>();
  if (data) redirect(`/admin/newsletter/${data.id}`);
  redirect("/admin/newsletter");
}

export async function enregistrer(id: string, titre: Textes, blocs: Bloc[]): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier la newsletter." };
  const { data: actuel } = await supabase.from("newsletters").select("statut").eq("id", id).maybeSingle<{ statut: string }>();
  if (!actuel) return { erreur: "Numéro introuvable." };
  const propre = { titre: nettoyerTextes(titre, 200), blocs: nettoyerBlocs(blocs) };
  if (actuel.statut === "publiee" && languesManquantes(propre).length)
    return { erreur: "Ce numéro est publié : les trois langues doivent rester complètes." };
  const { error } = await supabase.from("newsletters").update({ ...propre, modifiee_le: new Date().toISOString() }).eq("id", id);
  if (error) return { erreur: "L'enregistrement a échoué." };
  if (actuel.statut === "publiee") updateTag("newsletters");
  return { ok: "Enregistré." };
}

/** Propose une traduction du français vers `vers`, pour le titre et chaque bloc (à relire avant publication). */
export async function proposerTraduction(titre: Textes, blocs: Bloc[], vers: "nl" | "en"): Promise<{ titre?: string; blocs?: string[]; alts?: string[][]; erreur?: string }> {
  const { refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier la newsletter." };
  // Ordre : titre, puis chaque bloc (son texte, puis la description de chacune de ses photos).
  const sources = [titre.fr ?? "", ...blocs.flatMap((b) => [b.textes.fr ?? "", ...(b.photos ?? []).map((p) => p.alt.fr ?? "")])]
    .map((t) => t.slice(0, 4000));
  if (!sources.some((t) => t.trim())) return { erreur: "Écrivez d'abord la version française." };
  try {
    const resultat = await traduireDeepL(sources.map((t) => t || " "), vers);
    if (!resultat) return { erreur: "La traduction automatique n'est pas encore branchée (clé DeepL à saisir dans Vercel)." };
    const nettoye = resultat.map((t, i) => (sources[i].trim() ? t : ""));
    let i = 1;
    const parBloc = blocs.map((b) => {
      const texte = nettoye[i++];
      const alts = (b.photos ?? []).map(() => nettoye[i++]);
      return { texte, alts };
    });
    return { titre: nettoye[0], blocs: parBloc.map((x) => x.texte), alts: parBloc.map((x) => x.alts) };
  } catch {
    return { erreur: "Le service de traduction n'a pas répondu. Réessayez plus tard." };
  }
}

export async function publier(id: string): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de publier." };
  const { data: n } = await supabase.from("newsletters").select("id, numero, titre, blocs, statut").eq("id", id).maybeSingle<Numero>();
  if (!n) return { erreur: "Numéro introuvable." };
  if (n.statut === "publiee") return { ok: "Déjà publié." };
  const manquantes = languesManquantes(n);
  if (manquantes.length) return { erreur: `Publication bloquée : à compléter en ${manquantes.map((l) => l.toUpperCase()).join(", ")}.` };
  if (photosManquantes(n)) return { erreur: "Publication bloquée : un bloc photo n'a pas encore sa photo." };
  let numero = n.numero;
  if (!numero) {
    const { data: dernier } = await supabase.from("newsletters").select("numero").not("numero", "is", null)
      .order("numero", { ascending: false }).limit(1).maybeSingle<{ numero: number }>();
    numero = (dernier?.numero ?? 0) + 1;
  }
  const { error } = await supabase.from("newsletters")
    .update({ statut: "publiee", numero, publiee_le: new Date().toISOString() }).eq("id", id);
  if (error) return { erreur: "La publication a échoué." };
  updateTag("newsletters");
  return { ok: `Numéro ${numero} publié sur le site. Vous pouvez maintenant l'envoyer par e-mail (encadré « Envoi par e-mail »).` };
}

export async function supprimerBrouillon(id: string) {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) redirect("/admin");
  // La base refuse de supprimer un numéro publié (sauf administrateur) : ici on ne supprime que les brouillons.
  await supabase.from("newsletters").delete().eq("id", id).eq("statut", "brouillon");
  redirect("/admin/newsletter");
}

// ---------- Photos de la newsletter ----------
/** Reçoit une photo déjà réduite par le navigateur (JPEG) ; retire ses informations cachées et la range sous un nom tiré au hasard. */
export async function televerserImage(form: FormData): Promise<{ chemin?: string; erreur?: string }> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas de modifier la newsletter." };
  if (form.get("accord") !== "oui") return { erreur: "Cochez d'abord la case sur l'accord des personnes reconnaissables." };
  const fichier = form.get("photo");
  if (!(fichier instanceof Blob) || fichier.size === 0) return { erreur: "Aucune photo reçue." };
  if (fichier.size > 2 * 1024 * 1024) return { erreur: "Photo trop lourde (2 Mo au plus)." };
  const propre = retirerMetadonnees(new Uint8Array(await fichier.arrayBuffer()));
  if (!propre) return { erreur: "Ce fichier n'est pas une photo JPEG valide." };
  const chemin = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(RANGEMENT_IMAGES).upload(chemin, propre, { contentType: "image/jpeg", upsert: false });
  if (error) return { erreur: "La photo n'a pas pu être enregistrée. Réessayez." };
  return { chemin };
}

/** Version e-mail du numéro tel qu'il est dans l'éditeur (pour l'aperçu, rien n'est envoyé). */
export async function apercuEmail(titre: Textes, blocs: Bloc[], langue: Locale, numero: number | null): Promise<{ html?: string; erreur?: string }> {
  const { refuse } = await exigerSession();
  if (refuse) return { erreur: "Accès refusé." };
  const propre = { titre: nettoyerTextes(titre, 200), blocs: nettoyerBlocs(blocs) };
  return { html: emailNewsletter({ titre: propre.titre[langue], blocs: propre.blocs, langue, numero, mode: "essai" }).html };
}

/** E-mail de test : envoyé uniquement à l'adresse de la personne connectée (compte Mailjet du site). */
export async function envoyerTest(id: string, langue: Locale): Promise<Resultat> {
  const { supabase, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas d'envoyer la newsletter." };
  const { data: moi } = await supabase.auth.getUser();
  const adresse = moi.user?.email;
  if (!adresse) return { erreur: "Adresse e-mail du compte introuvable." };
  const { data: n } = await supabase.from("newsletters").select("id, numero, titre, blocs, statut").eq("id", id).maybeSingle<Numero>();
  if (!n) return { erreur: "Numéro introuvable." };
  if (!n.titre[langue]?.trim()) return { erreur: `Le titre manque en ${langue.toUpperCase()}.` };
  if (!mailjetConfigure()) return { erreur: "Envoi d'e-mails non configuré (réglages Mailjet dans Vercel)." };
  const { html, texte } = emailNewsletter({ titre: n.titre[langue], blocs: n.blocs, langue, numero: n.numero, mode: "essai" });
  const ok = await envoyerEmail({ a: adresse, sujet: `[TEST] ${n.titre[langue]}`, texte, html });
  return ok ? { ok: `E-mail de test envoyé à ${adresse} (${langue.toUpperCase()}). Enregistrez d'abord vos changements : le test part de la version enregistrée.` }
    : { erreur: "Mailjet a refusé l'envoi du test. Réessayez dans quelques minutes." };
}

/** Listes Mailjet du compte principal (null = pas encore configuré). */
export async function listesPourEnvoi(): Promise<{ listes: Liste[] | null; configure: boolean }> {
  const { refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { listes: null, configure: false };
  return { listes: await listesMailjet(), configure: campagnesConfigurees() };
}

/** Envoi aux inscrits d'une liste Mailjet, dans une langue. Le numéro doit être publié sur le site. */
export async function envoyerAuxInscrits(id: string, langue: Locale, listeId: number, inscritsAnnonces: number): Promise<Resultat> {
  const { supabase, profil, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas d'envoyer la newsletter." };
  if (!langues.includes(langue) || !Number.isInteger(listeId) || listeId <= 0) return { erreur: "Choix invalide." };
  const { data: n } = await supabase.from("newsletters").select("id, numero, titre, blocs, statut").eq("id", id).maybeSingle<Numero>();
  if (!n) return { erreur: "Numéro introuvable." };
  if (n.statut !== "publiee" || !n.numero) return { erreur: "Publiez d'abord le numéro sur le site : l'e-mail renvoie vers sa page." };
  const listes = await listesMailjet();
  const liste = listes?.find((x) => x.id === listeId);
  if (!liste) return { erreur: "Liste Mailjet introuvable." };
  // Le nombre a pu changer entre l'affichage et la confirmation : on redemande si c'est le cas.
  if (liste.inscrits !== inscritsAnnonces) return { erreur: `La liste compte maintenant ${liste.inscrits} inscrits : vérifiez et confirmez à nouveau.` };
  const { html, texte } = emailNewsletter({ titre: n.titre[langue], blocs: n.blocs, langue, numero: n.numero, mode: "envoi" });
  const r = await envoyerCampagne({ numero: n.numero, langue, listeId, sujet: n.titre[langue], html, texte });
  if (!r.ok) return { erreur: r.erreur };
  // Trace dans le journal (lecture réservée à l'administrateur) : qui a envoyé quoi, à quelle liste.
  if (serviceConfigure())
    await clientService().from("journal").insert({ qui: profil.id, action: "newsletter : envoi e-mail",
      detail: { numero: n.numero, langue, liste: liste.nom, inscrits: liste.inscrits } }).then(() => undefined, () => undefined);
  return { ok: `Envoi lancé : numéro ${n.numero} en ${langue.toUpperCase()} vers « ${liste.nom} » (${liste.inscrits} inscrits). Mailjet l'envoie dans les minutes qui suivent ; les statistiques sont dans Mailjet.` };
}

const nomsLangues: Record<Locale, string> = { fr: "français", nl: "néerlandais", en: "anglais" };

/** Répartition des inscrits d'une liste par langue, pour la confirmation (rien n'est envoyé). */
export async function preparerEnvoiParLangue(listeId: number): Promise<{ repartition: Repartition | null; inscrits?: number; erreur?: string }> {
  const { refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { repartition: null, erreur: "Votre rôle ne permet pas d'envoyer la newsletter." };
  const liste = (await listesMailjet())?.find((x) => x.id === listeId);
  if (!liste) return { repartition: null, erreur: "Liste Mailjet introuvable." };
  return { repartition: await repartitionParLangue(liste.id, liste.inscrits), inscrits: liste.inscrits };
}

/** Envoi « chacun dans sa langue » : NL et EN aux inscrits qui ont choisi ces langues, FR à tous les autres. */
export async function envoyerAuxInscritsParLangue(id: string, listeId: number, inscritsAnnonces: number): Promise<Resultat> {
  const { supabase, profil, refuse } = await exigerSession([...rolesEdition]);
  if (refuse) return { erreur: "Votre rôle ne permet pas d'envoyer la newsletter." };
  if (!Number.isInteger(listeId) || listeId <= 0) return { erreur: "Choix invalide." };
  const { data: n } = await supabase.from("newsletters").select("id, numero, titre, blocs, statut").eq("id", id).maybeSingle<Numero>();
  if (!n) return { erreur: "Numéro introuvable." };
  if (n.statut !== "publiee" || !n.numero) return { erreur: "Publiez d'abord le numéro sur le site : l'e-mail renvoie vers sa page." };
  const manque = langues.filter((l) => !n.titre[l]?.trim());
  if (manque.length) return { erreur: `Le titre manque en ${manque.map((l) => l.toUpperCase()).join(", ")}.` };
  const liste = (await listesMailjet())?.find((x) => x.id === listeId);
  if (!liste) return { erreur: "Liste Mailjet introuvable." };
  if (liste.inscrits !== inscritsAnnonces) return { erreur: `La liste compte maintenant ${liste.inscrits} inscrits : vérifiez et confirmez à nouveau.` };
  const repartition = await repartitionParLangue(liste.id, liste.inscrits);
  const numero = n.numero;
  const contenus = Object.fromEntries(langues.map((l) => {
    const { html, texte } = emailNewsletter({ titre: n.titre[l], blocs: n.blocs, langue: l, numero, mode: "envoi" });
    return [l, { sujet: n.titre[l], html, texte }];
  })) as Record<Locale, { sujet: string; html: string; texte: string }>;

  const r = await envoyerParLangue({ numero, listeId: liste.id, repartition, contenus });
  if (!r.ok) return { erreur: r.erreur };
  const parties = r.resultats.filter((x) => x.etat === "envoye").map((x) => x.langue);
  if (parties.length && serviceConfigure())
    await clientService().from("journal").insert({ qui: profil.id, action: "newsletter : envoi e-mail par langue",
      detail: { numero, liste: liste.nom, inscrits: liste.inscrits, langues: parties, repartition } }).then(() => undefined, () => undefined);

  const ligne = (x: (typeof r.resultats)[number]) => {
    const nb = repartition ? ` (${repartition[x.langue]})` : "";
    if (x.etat === "envoye") return `${nomsLangues[x.langue]}${nb} : envoyé`;
    if (x.etat === "deja") return `${nomsLangues[x.langue]} : déjà envoyé auparavant`;
    if (x.etat === "vide") return `${nomsLangues[x.langue]} : personne dans cette langue`;
    return `${nomsLangues[x.langue]} : PAS envoyé (${x.erreur})`;
  };
  const resume = r.resultats.map(ligne).join(" · ");
  const pasFait = (["nl", "en", "fr"] as Locale[]).filter((l) => !r.resultats.some((x) => x.langue === l));
  const erreur = r.resultats.find((x) => x.etat === "erreur");
  if (erreur) return { erreur: `${resume}${pasFait.length ? ` · ${pasFait.map((l) => nomsLangues[l]).join(", ")} : pas envoyé (arrêt après l'erreur)` : ""}. Corrigez puis relancez : ce qui est déjà parti ne sera pas renvoyé.` };
  return { ok: `Envoi lancé vers « ${liste.nom} » : ${resume}. Mailjet l'envoie dans les minutes qui suivent ; les statistiques sont dans Mailjet.` };
}
