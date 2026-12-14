"use client";
// Visite guidée de l'espace d'administration (étapes dans content/visite-admin.ts), avec les bulles de la visite du site.
// Lancement : lien sur l'accueil de l'administration, ou « /admin?visite-admin ». Rien n'est enregistré, rien n'est modifié.
// Sur grand écran, la bulle se range dans une colonne à droite et le contenu se resserre : elle ne cache jamais le texte.
import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bulle } from "@/components/VisiteGuidee";
import { ACTIVITE_ADMIN, NUMERO, PARAM_VISITE_ADMIN, boutonsVisiteAdmin, etapesVisiteAdmin, type EtapeAdmin } from "@/content/visite-admin";

/** Repères résolus côté serveur : dernier numéro publié, vraie activité avec inscription en ligne. */
export type ReperesVisiteAdmin = { numero: string | null; activite: string | null };

function pageDe(e: EtapeAdmin, r: ReperesVisiteAdmin): string {
  if (e.page === NUMERO) return r.numero ? `/admin/newsletter/${r.numero}` : "/admin/newsletter";
  if (e.page === ACTIVITE_ADMIN) return r.activite ? `/admin/planning/${r.activite}` : "/admin/planning";
  return e.page;
}

export default function VisiteAdmin({ reperes }: { reperes: ReperesVisiteAdmin }) {
  const params = useSearchParams();
  const router = useRouter();
  const chemin = usePathname();
  const brut = params.get(PARAM_VISITE_ADMIN);
  const total = etapesVisiteAdmin.length;
  const etape = brut === null ? -1 : Math.max(0, Math.min(total - 1, Number.parseInt(brut, 10) || 0));
  const e = etapesVisiteAdmin[etape];
  const page = e ? pageDe(e, reperes) : null;

  const fermer = useCallback(() => router.replace(chemin, { scroll: false }), [router, chemin]);
  const aller = useCallback(
    (n: number) => {
      const cible = etapesVisiteAdmin[n];
      if (!cible) return fermer();
      const adresse = pageDe(cible, reperes);
      if (adresse === chemin) router.replace(`${chemin}?${PARAM_VISITE_ADMIN}=${n}`, { scroll: false });
      else router.push(`${adresse}?${PARAM_VISITE_ADMIN}=${n}`);
    },
    [chemin, router, fermer, reperes],
  );

  const surLaBonnePage = page === chemin;
  useEffect(() => {
    if (page && !surLaBonnePage) router.replace(`${page}?${PARAM_VISITE_ADMIN}=${etape}`);
  }, [page, surLaBonnePage, etape, router]);

  // Démonstration : demander à la page d'ouvrir un onglet ou un formulaire (jamais d'enregistrement).
  // Plusieurs envois, le temps que la page soit prête.
  const ouvrir = e?.ouvrir;
  useEffect(() => {
    if (!ouvrir || !surLaBonnePage) return;
    // « clic:nom » : un seul clic sur le bouton marqué data-visite-clic="nom" (ex. l'aperçu dans une boîte mail).
    let clique = false;
    const envoyer = () => {
      if (ouvrir.startsWith("clic:")) {
        const b = document.querySelector<HTMLElement>(`[data-visite-clic="${ouvrir.slice(5)}"]`);
        if (b && !clique) { clique = true; b.click(); }
      } else window.dispatchEvent(new CustomEvent("visite-admin:ouvrir", { detail: ouvrir }));
    };
    const minuteurs = [0, 300, 900, 1800].map((d) => window.setTimeout(envoyer, d));
    return () => minuteurs.forEach((m) => window.clearTimeout(m));
  }, [ouvrir, surLaBonnePage, etape]);

  // Colonne réservée à droite pour la bulle pendant la visite (voir admin.css).
  const enVisite = Boolean(e);
  useEffect(() => {
    if (!enVisite) return;
    document.documentElement.classList.add("visite-admin-active");
    return () => document.documentElement.classList.remove("visite-admin-active");
  }, [enVisite]);

  if (!e) return null;
  if (!surLaBonnePage) return <div className="visite"><div className="visite-voile" /></div>;
  return (
    <Bulle key={`${etape}-${chemin}`} etape={etape} total={total} e={e} textes={e.textes} chapitre={e.chapitre}
      boutons={boutonsVisiteAdmin} onAller={aller} onFermer={fermer} aDroite />
  );
}
