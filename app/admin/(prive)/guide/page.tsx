// Guide de l'espace d'administration (18/12/2026) : textes dans content/guide-admin.ts.
// Réservé aux personnes connectées (tous les rôles). Les bulles « ? » renvoient à /admin/guide#<section>.
import { Fragment, Suspense } from "react";
import { exigerSession } from "@/lib/admin/session";
import { guide, MIS_A_JOUR, type BlocGuide } from "@/content/guide-admin";
import AllerALaSection from "./AllerALaSection";

export const metadata = { title: "Guide" };

/** **texte** → gras ; rien d'autre n'est interprété (pas de HTML). */
function Texte({ t }: { t: string }) {
  return <>{t.split("**").map((morceau, i) => (i % 2 ? <strong key={i}>{morceau}</strong> : <Fragment key={i}>{morceau}</Fragment>))}</>;
}

function Bloc({ b }: { b: BlocGuide }) {
  if ("p" in b) return <p><Texte t={b.p} /></p>;
  const Liste = "ol" in b ? "ol" : "ul";
  const items = "ol" in b ? b.ol : b.ul;
  return <Liste className="admin-guide-liste">{items.map((x, i) => <li key={i}><Texte t={x} /></li>)}</Liste>;
}

// Comme les autres pages de l'admin : la vérification de la connexion se fait dans un <Suspense>.
export default function Page() {
  return (
    <Suspense fallback={<p className="admin-aide">Chargement…</p>}>
      <Contenu />
    </Suspense>
  );
}

async function Contenu() {
  await exigerSession();
  return (
    <div className="admin-guide">
      <h1>Guide de l&apos;espace d&apos;administration</h1>
      <p className="admin-aide">Mis à jour le {MIS_A_JOUR}. Dans l&apos;admin, les petits « ? » ouvrent une aide courte et renvoient à la bonne section.</p>
      <nav aria-label="Sommaire du guide" className="admin-guide-sommaire">
        <ol>{guide.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.titre}</a></li>)}</ol>
      </nav>
      {guide.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titre`}>
          <h2 id={`${s.id}-titre`}>{s.titre}</h2>
          {s.blocs.map((b, i) => <Bloc key={i} b={b} />)}
        </section>
      ))}
      <AllerALaSection />
    </div>
  );
}
