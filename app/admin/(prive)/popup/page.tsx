import Aide from "@/components/admin/Aide";
import { Suspense } from "react";
import Link from "next/link";
import { exigerSession } from "@/lib/admin/session";
import { etatBandeau, type EtatBandeau } from "@/lib/bandeau";
import { COLONNES_POPUP, libellesPages, type Popup } from "@/lib/popup";
import { modelesAnnonce, type CleModele } from "@/content/modeles-annonces";
import { creerAnnonce } from "../../popup-actions";

export const metadata = { title: "Annonces" };

const libellesEtat: Record<EtatBandeau, { texte: string; fond: string; couleur: string }> = {
  affiche: { texte: "En cours", fond: "var(--fond-vert)", couleur: "var(--vert-texte)" },
  programme: { texte: "Programmée", fond: "#e6eef8", couleur: "#1f4e79" },
  brouillon: { texte: "Brouillon", fond: "#f1efe8", couleur: "#444441" },
  termine: { texte: "Terminée", fond: "#f1efe8", couleur: "#5e5f62" },
};
const ordreEtat: EtatBandeau[] = ["affiche", "programme", "brouillon", "termine"];
const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-BE", { timeZone: "Europe/Brussels", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Contenu />
    </Suspense>
  );
}

async function Contenu() {
  const { supabase, refuse } = await exigerSession(["administrateur", "contenu"]);
  const { data, error } = await supabase.from("popups").select(COLONNES_POPUP).order("debut", { ascending: false }).limit(100).returns<Popup[]>();
  const maintenant = new Date().getTime(); // page de l'administration, rendue à chaque visite
  const tries = [...(data ?? [])].sort((a, b) => ordreEtat.indexOf(etatBandeau(a, maintenant)) - ordreEtat.indexOf(etatBandeau(b, maintenant)));
  return (
    <>
      <h1>Annonces <Aide cle="annonces" /></h1>
      <p className="admin-aide">
        Un petit article qui s&apos;ouvre au-dessus du site pour annoncer quelque chose : lancement, campagne de santé,
        événement, recrutement, changement pratique… Il s&apos;ouvre pendant la période choisie, sur les pages choisies,
        <strong> une seule fois par visiteur</strong>, et a aussi sa propre page à partager. Pour une information urgente
        qui doit rester visible en permanence, utilisez plutôt le bandeau d&apos;alerte.
      </p>
      {error ? (
        <p className="admin-erreur" role="alert">
          La base de données ne connaît pas encore les annonces : le fichier <code>0009_popups.sql</code> doit
          d&apos;abord être exécuté dans Supabase (Michaël).
        </p>
      ) : (
        <>
          <div className="admin-liste">
            {tries.length === 0 && <div className="admin-ligne"><span className="admin-aide">Aucune annonce pour l&apos;instant.</span></div>}
            {tries.map((p) => {
              const e = libellesEtat[etatBandeau(p, maintenant)];
              return (
                <Link key={p.id} href={`/admin/popup/${p.id}`} className="admin-ligne" style={{ color: "inherit", textDecoration: "none" }}>
                  <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                    <strong>{p.festif ? "🎉 " : ""}{p.titre.fr || "Sans titre"}</strong>
                    <span className="admin-petit">
                      <span style={{ padding: "2px 8px", borderRadius: 999, background: e.fond, color: e.couleur, fontWeight: 600, marginRight: 8 }}>{e.texte}</span>
                      du {formatDate(p.debut)} au {formatDate(p.fin)} · {p.pages.map((x) => libellesPages[x]).join(", ")}
                    </span>
                  </span>
                  <span className="admin-petit">Ouvrir →</span>
                </Link>
              );
            })}
          </div>
          {!refuse && (
            <>
              <h2 style={{ fontFamily: "var(--titres)", fontSize: 18, margin: "8px 0 0" }}>Nouvelle annonce</h2>
              <div className="admin-tuiles">
                <form action={creerAnnonce.bind(null, undefined)} style={{ display: "contents" }}>
                  <button type="submit" className="admin-tuile" style={{ cursor: "pointer", textAlign: "left", font: "inherit", borderStyle: "dashed" }}>
                    <strong>+ Page blanche</strong>
                    <span className="admin-petit">Partir de zéro.</span>
                  </button>
                </form>
                {(Object.keys(modelesAnnonce) as CleModele[]).map((k) => (
                  <form key={k} action={creerAnnonce.bind(null, k)} style={{ display: "contents" }}>
                    <button type="submit" className="admin-tuile" style={{ cursor: "pointer", textAlign: "left", font: "inherit" }}>
                      <strong>{modelesAnnonce[k].nom}</strong>
                      <span className="admin-petit">{modelesAnnonce[k].usage}</span>
                    </button>
                  </form>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
