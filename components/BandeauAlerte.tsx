"use client";
// Bandeau d'alerte en haut de toutes les pages. Les bandeaux arrivent déjà filtrés (publiés, pas encore terminés) ;
// le navigateur choisit ceux dont la période est en cours, et revérifie chaque minute.
// « Attirer l'œil » : à l'arrivée sur le site, le bandeau glisse depuis le haut et pulse trois fois (≈ 3 secondes),
// puis reste fixe. En passant d'une page à l'autre, il ne bouge plus (le cadre du site reste en place).
// Rien n'est enregistré chez le visiteur (ni cookie ni stockage : la politique de confidentialité dit « pas de cookie »).
// Aucun clignotement rapide (règle d'accessibilité : jamais plus de 3 flashs par seconde). Si la personne a réglé son appareil sur « réduire les animations » : rien ne bouge.
import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { ETAPE_BANDEAU, bandeauDemo } from "@/content/visite";
import type { Locale } from "@/lib/i18n";
import { couleursBandeau, type BandeauPublic } from "@/lib/bandeau";

const abonner = (rappel: () => void) => {
  const id = setInterval(rappel, 60_000);
  return () => clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000);

type Props = { bandeaux: BandeauPublic[]; libelle: string; libelleLien: string; lang: Locale };

export default function BandeauAlerte({ bandeaux, libelle, libelleLien, lang }: Props) {
  const m = useSyncExternalStore(abonner, minute, () => null);
  // Visite guidée, étape « bandeau » : l'animation se rejoue (nouvel affichage) ; sans bandeau en cours, un exemple s'affiche.
  const params = useSearchParams();
  // Étape du bandeau : seulement dans la visite complète (la visite courte ne montre pas le bandeau).
  const enVisite = params.has("complete") && params.get("visite") === String(ETAPE_BANDEAU);
  if (m === null) return null; // l'heure réelle n'est connue que dans le navigateur
  const maintenant = m * 60_000;
  let actifs = bandeaux.filter((b) => Date.parse(b.debut) <= maintenant + 59_999 && Date.parse(b.fin) > maintenant);
  if (enVisite) {
    actifs = (actifs.length ? actifs : [{ id: "demo", texte: bandeauDemo[lang], lien: null, couleur: "orange" as const, debut: "", fin: "", attirer_oeil: true }])
      .map((b) => ({ ...b, attirer_oeil: true }));
  }
  if (!actifs.length) return null;
  return (
    <>
      {actifs.map((b) => (
        <Ligne key={enVisite ? `${b.id}-visite` : b.id} b={b} libelle={libelle} libelleLien={libelleLien} />
      ))}
    </>
  );
}

function Ligne({ b, libelle, libelleLien }: { b: BandeauPublic; libelle: string; libelleLien: string }) {
  const animer = b.attirer_oeil;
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
