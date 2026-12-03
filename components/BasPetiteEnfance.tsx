// Bas des pages « Petite enfance » : flyer à télécharger, Facebook, téléphone et partenaires.
import Image from "next/image";
import { FACEBOOK_RECRE, FLYER_PDF, logosPartenaires, textesPE } from "@/content/petite-enfance";
import type { Locale } from "@/lib/i18n";

export default function BasPetiteEnfance({ lang }: { lang: Locale }) {
  const t = textesPE[lang];
  return (
    <div className="pe-bas">
      <div className="pe-flyer">
        <h2>{t.flyerTitre}</h2>
        <p>{t.flyerTexte}</p>
        <div className="pe-flyer-images">
          <a href="/images/petite-enfance/flyer-la-recre.jpg" target="_blank" rel="noopener">
            <Image src="/images/petite-enfance/flyer-la-recre.jpg" alt={t.flyerRecto} width={1336} height={952} sizes="(max-width: 700px) 100vw, 280px" />
          </a>
          <a href="/images/petite-enfance/flyer-ateliers.jpg" target="_blank" rel="noopener">
            <Image src="/images/petite-enfance/flyer-ateliers.jpg" alt={t.flyerVerso} width={1330} height={948} sizes="(max-width: 700px) 100vw, 280px" />
          </a>
        </div>
        <a className="bouton bouton-contour" href={FLYER_PDF} download>{t.flyerTelecharger}</a>
      </div>
      <div className="pe-contact">
        <p><a href="tel:+32470063408">{t.telephone}</a></p>
        <p><a href={FACEBOOK_RECRE} target="_blank" rel="noopener noreferrer">{t.facebook} ↗</a></p>
        <h2>{t.soutienTitre}</h2>
        <p>{t.soutienTexte}</p>
        <div className="pe-logos">
          {logosPartenaires.map((l) => (
            <Image key={l.src} src={l.src} alt={l.nom} width={l.largeur} height={l.hauteur} sizes="140px" />
          ))}
        </div>
      </div>
    </div>
  );
}
