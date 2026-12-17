"use client";
// « Nos activités collectives » en bas de la page d'un pôle (décision de Michaël du 17/12/2026).
// Les activités viennent du planning : celles dont la case du pôle est cochée dans l'éditeur (« Pôles concernés », 0017).
// Seules les activités qui ont encore une séance à venir s'affichent ; sans aucune, la section disparaît.
import Link from "next/link";
import { deuxPoints, href, type Locale } from "@/lib/i18n";
import { textesPlanning } from "@/content/planning";
import IconePlanning from "@/components/IconesPlanning";
import { PastilleCategorie } from "./FicheActivite";
import { couleurs, formatDate, formatPlage, lieuEn, resumeRegle, seances, type Activite, type Categorie } from "@/lib/planning";
import { useMaintenant } from "./useMaintenant";

export default function ActivitesDuPole({ activites, categories, lang }: { activites: Activite[]; categories: Categorie[]; lang: Locale }) {
  const t = textesPlanning[lang];
  const maintenant = useMaintenant();
  if (!maintenant || !activites.length) return null;
  const { date: auj, heure } = maintenant;
  const parCategorie = new Map(categories.map((c) => [c.id, c]));

  const liste = activites
    .map((a) => ({
      a,
      prochaine: seances(a).find((s) => !s.annulee && (s.date > auj || (s.date === auj && (s.heureFin ?? s.heureDebut) > heure))),
    }))
    .filter((x) => x.prochaine)
    .sort((x, y) => (x.prochaine!.date + x.prochaine!.heureDebut).localeCompare(y.prochaine!.date + y.prochaine!.heureDebut));
  if (!liste.length) return null;

  return (
    <section className="pole-activites" aria-labelledby="pole-activites-titre">
      <h2 id="pole-activites-titre">{t.poleTitre}</h2>
      <p>{t.poleIntro}</p>
      <ul className="pl-liste">
        {liste.map(({ a, prochaine }) => {
          const c = a.categorie_id ? parCategorie.get(a.categorie_id) : undefined;
          const lien = href(lang, `/actions/planning/${a.id}`);
          const rythme = a.repetition.frequence === "une" ? null : resumeRegle({ ...a.repetition, fin: { type: "aucune" } }, lang);
          return (
            <li key={a.id} className="pl-ligne">
              <span className="pl-icone-ronde" style={c ? { background: couleurs[c.couleur].fond, color: couleurs[c.couleur].texte } : undefined}>
                <IconePlanning nom={c?.icone ?? "repete"} />
              </span>
              <span className="pl-ligne-corps">
                <span className="pl-ligne-haut">
                  <Link href={lien} className="pl-ligne-titre">{a.titre[lang]}</Link>
                  {c ? <PastilleCategorie c={c} lang={lang} /> : null}
                </span>
                <span className="pl-meta">
                  <span><IconePlanning nom="horloge" taille={16} /> {rythme ? `${rythme}, ` : ""}{formatPlage(a.heure_debut, a.heure_fin, lang)}</span>
                  <span><IconePlanning nom={a.lieu_type === "mme" ? "maison" : "dehors"} taille={16} /> {a.lieu_type === "mme" ? t.aLaMme : lieuEn(a, lang)}</span>
                  {a.anime_par[lang] && <span>{t.avec(a.anime_par[lang])}</span>}
                </span>
                <span className="pl-petit">
                  {t.poleProchaine}{deuxPoints(lang)}{formatDate(prochaine!.date, lang)} · <Link href={lien}>{t.poleVoir}</Link>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="pole-activites-tout">
        <Link href={href(lang, "/actions/planning")}>{t.poleTout} →</Link>
      </p>
    </section>
  );
}
