// Vignette d'une personne : sa photo si elle existe (même sans accord, ici seulement), sinon ses initiales.
import { initiales, urlPhoto } from "@/lib/equipe";

export default function Avatar({ nom, chemin, taille = 44, forme = "rond" }: { nom: string; chemin: string | null; taille?: number; forme?: "rond" | "carre" }) {
  const style = { width: taille, height: taille, borderRadius: forme === "rond" ? "50%" : Math.round(taille / 13) };
  if (chemin) {
    // eslint-disable-next-line @next/next/no-img-element -- vignette de l'administration, servie telle quelle par Supabase
    return <img src={urlPhoto(chemin)} alt="" width={taille} height={taille} className="admin-avatar" style={style} />;
  }
  return (
    <span className="admin-avatar admin-avatar-initiales" style={{ ...style, fontSize: Math.round(taille * 0.36) }} aria-hidden="true">
      {initiales(nom)}
    </span>
  );
}
