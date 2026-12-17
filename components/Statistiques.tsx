"use client";

// Statistiques de visite (Vercel Web Analytics, décision du 17/12/2026) : pages vues, pays, appareil, provenance.
// Sans cookie : Vercel reconnaît une visite par une empreinte anonyme de la requête, jamais par un cookie.
// Uniquement sur le site public (pas dans /admin, qui a sa propre mise en page).
//
// Avant chaque envoi, on nettoie l'adresse de la page (aucun code personnel ne part chez Vercel) :
//   - tout ce qui suit « ? » ou « # » est retiré (ex. le code de confirmation de la newsletter) ;
//   - les liens personnels (accord photo, inscription aux activités) sont remplacés par « [lien] ».
// Seule l'adresse officielle est comptée : les aperçus et site-mme.vercel.app ne faussent pas les chiffres.
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const HOTE_OFFICIEL = "www.maisonmedicaleesseghem.be";
const LIENS_PERSONNELS = /^(\/(?:fr|nl|en)\/(?:accord|inscription))\/[^/]+/;

export function nettoyer(event: BeforeSendEvent): BeforeSendEvent | null {
  let adresse: URL;
  try {
    adresse = new URL(event.url);
  } catch {
    return null;
  }
  if (adresse.hostname !== HOTE_OFFICIEL) return null;
  const chemin = adresse.pathname.replace(LIENS_PERSONNELS, "$1/[lien]");
  return { ...event, url: `${adresse.origin}${chemin}` };
}

export default function Statistiques() {
  return <Analytics beforeSend={nettoyer} />;
}
