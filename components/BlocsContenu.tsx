// Contenu en blocs (intertitre, texte, encadré, bouton, photos), aux couleurs de la MME.
// Sert aux annonces (fenêtre et page) ; même présentation que la newsletter et les activités.
// Sans état ni effet : utilisable côté serveur comme dans le navigateur.
import type { Locale } from "@/lib/i18n";
import type { Bloc } from "@/lib/newsletter";
import TexteBloc from "@/components/TexteRiche";
import { BlocPhotoAffiche, BlocSeparation, estBlocPhoto } from "@/components/ApercuNumero";

const aNoter: Record<Locale, string> = { fr: "À NOTER", nl: "OM TE ONTHOUDEN", en: "PLEASE NOTE" };

/** Un lien vers une page du site choisi en français s'ouvre dans la langue du visiteur. */
const dansLaLangue = (lien: string, lang: Locale) => lien.replace(/^\/(fr|nl|en)(?=\/|$|\?)/, `/${lang}`);

export default function BlocsContenu({ blocs, lang }: { blocs: Bloc[]; lang: Locale }) {
  return (
    <>
      {blocs.map((b) => {
        const x = b.textes[lang];
        if (estBlocPhoto(b)) return <BlocPhotoAffiche key={b.id} b={b} langue={lang} />;
        if (b.type === "separateur") return <BlocSeparation key={b.id} b={b} />;
        if (b.type === "titre") return <h3 key={b.id} className="numero-intertitre">{x}</h3>;
        if (b.type === "encadre") return <div key={b.id} className="numero-encadre"><span>{aNoter[lang]}</span><TexteBloc valeur={x} encadre /></div>;
        if (b.type === "bouton") {
          const lien = b.lien ? dansLaLangue(b.lien, lang) : "#";
          return (
            <p key={b.id}>
              <a className="bouton bouton-plein" href={lien} {...(lien.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{x || "…"}</a>
            </p>
          );
        }
        return <TexteBloc key={b.id} valeur={x} />;
      })}
    </>
  );
}
