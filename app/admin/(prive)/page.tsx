import { Suspense } from "react";
import Link from "next/link";
import { PARAM_VISITE_ADMIN, boutonsVisiteAdmin } from "@/content/visite-admin";
import { exigerSession, gereEquipe } from "@/lib/admin/session";

export const metadata = { title: "Accueil" };

export default function Accueil() {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Tableau />
    </Suspense>
  );
}

async function Tableau() {
  const { profil } = await exigerSession();
  const admin = profil.role === "administrateur";
  return (
    <>
      <h1>Bonjour {profil.nom}</h1>
      <p className="admin-aide">
        <Link href={`/admin?${PARAM_VISITE_ADMIN}=0`}>{boutonsVisiteAdmin.lienPied}</Link> : un petit tour des différentes parties, sans rien modifier.
      </p>
      <div className="admin-tuiles">
        <Link className="admin-tuile" href="/admin/newsletter">
          <span className="admin-surtitre">NEWSLETTER</span>
          <strong>Écrire et publier</strong>
          <span className="admin-petit">En trois langues, sur le site et par e-mail.</span>
        </Link>
        <Link className="admin-tuile" href="/admin/planning">
          <span className="admin-surtitre">PLANNING</span>
          <strong>Activités</strong>
          <span className="admin-petit">Ajouter une activité, gérer les places.</span>
        </Link>
        {gereEquipe(profil) && (
          <Link className="admin-tuile" href="/admin/equipe">
            <span className="admin-surtitre">ÉQUIPE</span>
            <strong>Fiches et photos</strong>
            <span className="admin-petit">Arrivées, départs, fonctions, portraits.</span>
          </Link>
        )}
        {(admin || profil.role === "contenu") && (
          <Link className="admin-tuile" href="/admin/bandeau">
            <span className="admin-surtitre">BANDEAU</span>
            <strong>Message d&apos;alerte</strong>
            <span className="admin-petit">Fermeture, congés, info urgente, en haut du site.</span>
          </Link>
        )}
        {(admin || profil.role === "contenu") && (
          <Link className="admin-tuile" href="/admin/popup">
            <span className="admin-surtitre">ANNONCE</span>
            <strong>Annonces</strong>
            <span className="admin-petit">Lancement, campagne, événement : un petit article qui s&apos;ouvre une fois par visiteur.</span>
          </Link>
        )}
        {admin && (
          <Link className="admin-tuile" href="/admin/medicaments">
            <span className="admin-surtitre">MÉDICAMENTS</span>
            <strong>Copie de secours</strong>
            <span className="admin-petit">Retrouver une demande des 30 derniers jours.</span>
          </Link>
        )}
        {admin && (
          <Link className="admin-tuile" href="/admin/comptes">
            <span className="admin-surtitre">COMPTES</span>
            <strong>Inviter, désactiver</strong>
            <span className="admin-petit">Qui peut entrer, et avec quel rôle.</span>
          </Link>
        )}
      </div>
    </>
  );
}
