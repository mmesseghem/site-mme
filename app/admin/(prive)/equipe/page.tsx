import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { exigerSession, gereEquipe } from "@/lib/admin/session";
import { effacerPhotosEchues } from "@/lib/admin/equipe-effacements";
import { maintenantBruxelles } from "@/lib/planning";
import { estPresente, etatPhoto, libellesEtatPhoto, type Fiche, type LienPole, type Pole } from "@/lib/equipe";
import { deplacerDansPole } from "../../equipe-actions";
import Avatar from "./Avatar";

export const metadata = { title: "Équipe" };

type Vue = "presents" | "a-venir" | "partis";
const libellesVues: Record<Vue, string> = { presents: "Présents", "a-venir": "À venir", partis: "Partis" };

export default function Page({ searchParams }: PageProps<"/admin/equipe">) {
  return (
    <>
      <h1>Équipe</h1>
      <p className="admin-aide">
        Les fiches du trombinoscope et des pages des pôles. Une photo n&apos;apparaît sur le site qu&apos;avec l&apos;accord noté ;
        sinon, le site montre les initiales. Une personne partie disparaît du site le jour de son départ, et sa photo est effacée 30 jours plus tard.
      </p>
      <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
        <Liste searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Liste({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const { supabase, profil } = await exigerSession();
  if (!gereEquipe(profil)) return <p className="admin-erreur">Accès réservé aux comptes qui ont la case « Gère l&apos;équipe ».</p>;
  await effacerPhotosEchues(supabase);

  const sp = await searchParams;
  const vue: Vue = sp.vue === "partis" || sp.vue === "a-venir" ? sp.vue : "presents";
  const [{ data: poles }, { data: fiches }, { data: liens }] = await Promise.all([
    supabase.from("poles_equipe").select("slug, nom, couleur, page, ordre").order("ordre").returns<Pole[]>(),
    supabase.from("fiches_equipe").select("id, nom_affiche, fonction, page, photo_chemin, accord_photo_le, arrivee_le, depart_le").order("nom_affiche").returns<Fiche[]>(),
    supabase.from("fiches_poles").select("fiche_id, pole, principal, ordre").order("ordre").returns<(LienPole & { fiche_id: string })[]>(),
  ]);
  const listePoles = poles ?? [];
  const pole = listePoles.find((p) => p.slug === sp.pole)?.slug ?? null;
  const aujourdhui = maintenantBruxelles().date;
  const dansVue = (f: Fiche) =>
    vue === "presents" ? estPresente(f, aujourdhui)
    : vue === "a-venir" ? Boolean(f.arrivee_le && f.arrivee_le > aujourdhui)
    : Boolean(f.depart_le && f.depart_le <= aujourdhui);
  const polesDe = new Map<string, (LienPole & { fiche_id: string })[]>();
  for (const l of liens ?? []) polesDe.set(l.fiche_id, [...(polesDe.get(l.fiche_id) ?? []), l]);
  const nomPole = new Map(listePoles.map((p) => [p.slug, p.nom.fr]));

  const toutes = (fiches ?? []).filter(dansVue);
  // Avec un pôle choisi : ses membres, dans l'ordre d'affichage du site (modifiable avec les flèches).
  const visibles = pole
    ? (liens ?? []).filter((l) => l.pole === pole).flatMap((l) => toutes.filter((f) => f.id === l.fiche_id))
    : toutes;
  const compte = (v: Vue) => (fiches ?? []).filter((f) =>
    v === "presents" ? estPresente(f, aujourdhui) : v === "a-venir" ? Boolean(f.arrivee_le && f.arrivee_le > aujourdhui) : Boolean(f.depart_le && f.depart_le <= aujourdhui)).length;
  const lien = (o: { vue?: Vue; pole?: string | null }) => {
    const q = new URLSearchParams();
    const v = o.vue ?? vue;
    const p = o.pole === undefined ? pole : o.pole;
    if (v !== "presents") q.set("vue", v);
    if (p) q.set("pole", p);
    const s = q.toString();
    return `/admin/equipe${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <Link href="/admin/equipe/nouvelle" className="admin-bouton">Ajouter une personne</Link>
        <Link href="/admin/equipe/adresses" className="admin-bouton-contour">Adresses e-mail</Link>
        <Link href="/admin/equipe/demandes" className="admin-bouton-contour">Demandes d&apos;accord</Link>
        {/* TRANSITOIRE : tant qu'aucune fiche n'existe, lien vers la reprise des fiches écrites dans le code. */}
        {profil.role === "administrateur" && !(fiches ?? []).length && (
          <Link href="/admin/equipe/reprise" className="admin-bouton-contour">Reprendre les fiches actuelles</Link>
        )}
        <nav aria-label="Présents, à venir, partis" className="admin-onglets">
          {(Object.keys(libellesVues) as Vue[]).map((v) => (
            <Link key={v} href={lien({ vue: v })} aria-current={v === vue ? "page" : undefined}>{libellesVues[v]} ({compte(v)})</Link>
          ))}
        </nav>
      </div>
      <nav aria-label="Filtrer par pôle" className="admin-onglets">
        <Link href={lien({ pole: null })} aria-current={!pole ? "page" : undefined}>Tous les pôles</Link>
        {listePoles.map((p) => (
          <Link key={p.slug} href={lien({ pole: p.slug })} aria-current={p.slug === pole ? "page" : undefined}>{p.nom.fr}</Link>
        ))}
      </nav>
      {pole && vue === "presents" && <p className="admin-petit">Les flèches changent l&apos;ordre d&apos;affichage dans ce pôle, sur le site.</p>}
      <div className="admin-liste">
        {visibles.length === 0 && <div className="admin-ligne"><span className="admin-aide">Personne ici pour l&apos;instant.</span></div>}
        {visibles.map((f, i) => {
          const etat = etatPhoto(f);
          return (
            <div key={f.id} className="admin-ligne admin-ligne-equipe">
              <Link href={`/admin/equipe/${f.id}`} className="admin-equipe-lien">
                <Avatar nom={f.nom_affiche} chemin={f.photo_chemin} taille={44} />
                <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <strong>{f.nom_affiche}</strong>
                  <span className="admin-petit">{f.fonction.fr || "Fonction à compléter"}</span>
                </span>
              </Link>
              <span className="admin-puces">
                {(polesDe.get(f.id) ?? []).map((l) => (
                  <span key={l.pole} className="admin-puce">{nomPole.get(l.pole)}{l.principal && (polesDe.get(f.id) ?? []).length > 1 ? " (principal)" : ""}</span>
                ))}
              </span>
              <span className={`admin-etat admin-etat-${etat}`}>{libellesEtatPhoto[etat]}</span>
              {vue === "partis" && f.depart_le && <span className="admin-petit">Parti·e le {f.depart_le.split("-").reverse().join("/")}</span>}
              {vue === "a-venir" && f.arrivee_le && <span className="admin-petit">Arrive le {f.arrivee_le.split("-").reverse().join("/")}</span>}
              {pole && vue === "presents" && (
                <span style={{ display: "flex", gap: 4 }}>
                  {(["haut", "bas"] as const).map((sens) => (
                    <form key={sens} action={deplacerDansPole}>
                      <input type="hidden" name="fiche" value={f.id} />
                      <input type="hidden" name="pole" value={pole} />
                      <input type="hidden" name="sens" value={sens} />
                      <button type="submit" className="admin-bouton-contour" disabled={sens === "haut" ? i === 0 : i === visibles.length - 1}
                        aria-label={`${sens === "haut" ? "Monter" : "Descendre"} ${f.nom_affiche}`}>
                        {sens === "haut" ? "↑" : "↓"}
                      </button>
                    </form>
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
