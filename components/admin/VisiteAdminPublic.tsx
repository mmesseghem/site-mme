"use client";
// Visite de l'administration, étape « côté site » : sur le site public, seulement avec « ?visite-admin ».
// L'activité montrée est demandée à /api/visite/activite (données publiques), comme pour la visite du site.
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import VisiteAdmin from "./VisiteAdmin";
import { PARAM_VISITE_ADMIN } from "@/content/visite-admin";

export default function VisiteAdminPublic() {
  const actif = useSearchParams().get(PARAM_VISITE_ADMIN) !== null;
  const [activite, setActivite] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!actif || activite !== undefined) return;
    let annule = false;
    fetch("/api/visite/activite", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { id: null }))
      .then((j: { id?: string | null }) => { if (!annule) setActivite(typeof j.id === "string" ? j.id : null); })
      .catch(() => { if (!annule) setActivite(null); });
    return () => { annule = true; };
  }, [actif, activite]);
  if (!actif || activite === undefined) return null;
  return <VisiteAdmin reperes={{ numero: null, activite }} />;
}
