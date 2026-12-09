"use client";
// Bandeau d'alerte en haut de toutes les pages. Les bandeaux arrivent déjà filtrés (publiés, pas encore terminés) ;
// le navigateur choisit ceux dont la période est en cours, et revérifie chaque minute.
// « Attirer l'œil » : à la première visite (par bandeau et par navigateur), le bandeau glisse depuis le haut
// et pulse trois fois (≈ 3 secondes), puis reste fixe. Aucun clignotement rapide (règle d'accessibilité :
// jamais plus de 3 flashs par seconde). Si la personne a réglé son appareil sur « réduire les animations » : rien ne bouge.
import { useEffect, useState, useSyncExternalStore } from "react";
import { couleursBandeau, type BandeauPublic } from "@/lib/bandeau";

const abonner = (rappel: () => void) => {
  const id = setInterval(rappel, 60_000);
  return () => clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000);

const cleVu = (id: string) => `mme-bandeau-vu-${id}`;
function dejaVu(id: string): boolean {
  try {
    return window.localStorage.getItem(cleVu(id)) === "1";
  } catch {
    return true; // stockage indisponible : on n'anime pas à chaque page
  }
}

type Props = { bandeaux: BandeauPublic[]; libelle: string; libelleLien: string };

export default function BandeauAlerte({ bandeaux, libelle, libelleLien }: Props) {
  const m = useSyncExternalStore(abonner, minute, () => null);
  if (m === null) return null; // l'heure réelle n'est connue que dans le navigateur
  const maintenant = m * 60_000;
  const actifs = bandeaux.filter((b) => Date.parse(b.debut) <= maintenant + 59_999 && Date.parse(b.fin) > maintenant);
  if (!actifs.length) return null;
  return (
    <>
      {actifs.map((b) => (
        <Ligne key={b.id} b={b} libelle={libelle} libelleLien={libelleLien} />
      ))}
    </>
  );
}

function Ligne({ b, libelle, libelleLien }: { b: BandeauPublic; libelle: string; libelleLien: string }) {
  // Lu une seule fois à l'apparition du bandeau (jamais pendant le rendu serveur).
  const [animer] = useState(() => b.attirer_oeil && !dejaVu(b.id));
  useEffect(() => {
    try {
      window.localStorage.setItem(cleVu(b.id), "1");
    } catch {
      /* rien à faire */
    }
  }, [b.id]);
  const k = couleursBandeau[b.couleur];
  const externe = b.lien?.startsWith("https://");
  return (
    <div
      className={`alerte${animer ? " alerte--attention" : ""}`}
      role="status"
      style={{ background: k.fond, color: k.texte, ["--alerte-texte" as string]: k.texte }}
    >
      <div className="wrap alerte-contenu">
        <span className="alerte-signe" aria-hidden="true">!</span>
        <p>
          <strong>{libelle}</strong>{" "}
          {b.texte}
          {b.lien && (
            <>
              {" "}
              <a href={b.lien} {...(externe ? { rel: "noopener noreferrer" } : {})}>
                {libelleLien} →
              </a>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
