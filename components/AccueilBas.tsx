// Bas de l'accueil (décision du 12/12/2026) : cadre « Petite enfance » avec ses trois mini-cadres
// (repris de la page Petite enfance et parentalité) et cadre « Newsletter » avec la couverture du dernier numéro.
import Image from "next/image";
import Link from "next/link";
import { activites as activitesPE, type ActiviteSlug } from "@/content/petite-enfance";
import { href, type Locale } from "@/lib/i18n";
import { numerosPublies } from "@/lib/newsletter-publique";
import { urlImage, type PhotoBloc } from "@/lib/newsletter";
import type { Dictionnaire } from "@/content/dictionnaires";

// Noms courts pour les mini-cadres, et la photo choisie pour chacun (photos avec l'accord écrit des parents).
const nomsCourts: Record<ActiviteSlug, Record<Locale, string>> = {
  "la-recre": { fr: "La Récré", nl: "La Récré", en: "La Récré" },
  "eveil-musical": { fr: "Éveil musical", nl: "Muzikale ontdekking", en: "Music discovery" },
  psychomotricite: { fr: "Psychomotricité", nl: "Psychomotoriek", en: "Psychomotor workshop" },
};
const photoChoisie: Record<ActiviteSlug, string> = {
  "la-recre": "recre-jouet.jpg",
  "eveil-musical": "eveil-maracas.jpg",
  psychomotricite: "psychomot-tunnel.jpg",
};

// Garde « 9 h 30 » ou « 9.30 am » sur une seule ligne.
const insecable = (t: string) => t.replace(/(\d) (h|am|pm|uur)\b/g, "$1\u00a0$2").replace(/\bh (\d)/g, "h\u00a0$1");

export function AccueilPetiteEnfance({ lang }: { lang: Locale }) {
  return (
    <ul className="acc-pe">
      {activitesPE.map((a) => {
        const photo = a.photos.find((p) => p.src.endsWith(photoChoisie[a.slug])) ?? a.photos[0];
        return (
          <li key={a.slug}>
            <Link href={href(lang, `/actions/petite-enfance/${a.slug}`)}>
              {photo && (
                <Image src={photo.src} alt={photo.alt[lang]} width={photo.largeur} height={photo.hauteur}
                  sizes="(max-width: 640px) 96px, 220px" />
              )}
              <span className="acc-pe-texte">
                <strong>{nomsCourts[a.slug][lang]}</strong>
                <span>{insecable(a.textes[lang].reperes[0])}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const formats: Record<Locale, Intl.DateTimeFormat> = {
  fr: new Intl.DateTimeFormat("fr-BE", { month: "long", year: "numeric", timeZone: "Europe/Brussels" }),
  nl: new Intl.DateTimeFormat("nl-BE", { month: "long", year: "numeric", timeZone: "Europe/Brussels" }),
  en: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Europe/Brussels" }),
};
const capitaliser = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Dernier numéro publié : couverture (première photo), date et lien. */
export async function AccueilNewsletter({ lang, a }: { lang: Locale; a: Dictionnaire["accueil"] }) {
  const n = (await numerosPublies())[0];
  if (!n || n.numero === null) return <p className="activite-date">{a.newsVide}</p>;
  const couverture: PhotoBloc | undefined = n.blocs.flatMap((b) => b.photos ?? [])[0];
  const lien = href(lang, `/newsletter/${n.numero}`);
  return (
    <>
      {n.publiee_le && <p className="acc-news-date">{capitaliser(formats[lang].format(new Date(n.publiee_le)))}</p>}
      <Link href={lien} className="acc-news-couverture">
        {couverture ? (
          // eslint-disable-next-line @next/next/no-img-element -- image du rangement Supabase, comme dans les numéros
          <img src={urlImage(couverture.chemin)} alt={`${a.newsCouverture} : ${n.titre[lang]}`} loading="lazy" decoding="async" />
        ) : (
          <span>{n.titre[lang]}</span>
        )}
      </Link>
      <p className="acc-news-liens">
        <Link href={lien}>{a.newsLire} →</Link>
      </p>
    </>
  );
}
