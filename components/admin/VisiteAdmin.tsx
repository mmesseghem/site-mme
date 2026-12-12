"use client";
// Visite guidée de l'espace d'administration (étapes dans content/visite-admin.ts), avec les bulles de la visite du site.
// Lancement : lien sur l'accueil de l'administration, ou « /admin?visite ». Rien n'est enregistré, rien n'est modifié.
import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bulle } from "@/components/VisiteGuidee";
import { boutonsVisiteAdmin, etapesVisiteAdmin } from "@/content/visite-admin";

export default function VisiteAdmin() {
  const params = useSearchParams();
  const router = useRouter();
  const chemin = usePathname();
  const brut = params.get("visite");
  const total = etapesVisiteAdmin.length;
  const etape = brut === null ? -1 : Math.max(0, Math.min(total - 1, Number.parseInt(brut, 10) || 0));
  const e = etapesVisiteAdmin[etape];

  const fermer = useCallback(() => router.replace(chemin, { scroll: false }), [router, chemin]);
  const aller = useCallback(
    (n: number) => {
      const cible = etapesVisiteAdmin[n];
      if (!cible) return fermer();
      if (cible.page === chemin) router.replace(`${chemin}?visite=${n}`, { scroll: false });
      else router.push(`${cible.page}?visite=${n}`);
    },
    [chemin, router, fermer],
  );

  const surLaBonnePage = e ? e.page === chemin : false;
  useEffect(() => {
    if (e && !surLaBonnePage) router.replace(`${e.page}?visite=${etape}`);
  }, [e, surLaBonnePage, etape, router]);

  if (!e) return null;
  if (!surLaBonnePage) return <div className="visite"><div className="visite-voile" /></div>;
  return (
    <Bulle key={`${etape}-${chemin}`} etape={etape} total={total} e={e} textes={e.textes} chapitre={e.chapitre}
      boutons={boutonsVisiteAdmin} onAller={aller} onFermer={fermer} />
  );
}
