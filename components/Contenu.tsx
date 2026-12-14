// Affiche les blocs d'une page de contenu (voir content/pages/types.ts).
import Image from "next/image";
import Link from "next/link";
import type { Bloc } from "@/content/pages/types";
import { href, type Locale } from "@/lib/i18n";

const libelleVerifier: Record<Locale, string> = {
  fr: "à vérifier",
  nl: "te controleren",
  en: "to be checked",
};

function AVerifier({ lang }: { lang: Locale }) {
  return <span className="a-verifier">{libelleVerifier[lang]}</span>;
}

export default function Contenu({ blocs, lang }: { blocs: Bloc[]; lang: Locale }) {
  return (
    <div className="contenu">
      {blocs.map((b, i) => {
        switch (b.t) {
          case "p":
            return (
              <p key={i}>
                {b.texte}
                {b.verifier && <AVerifier lang={lang} />}
              </p>
            );
          case "h2":
            return <h2 key={i} id={b.id} className={b.grand ? "contenu-partie" : undefined}>{b.texte}</h2>;
          case "liste":
            return (
              <div key={i}>
                <ul>
                  {b.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                {b.verifier && <AVerifier lang={lang} />}
              </div>
            );
          case "etapes":
            return (
              <ol key={i} className="etapes">
                {b.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ol>
            );
          case "encadre":
            return (
              <div key={i} className={b.important ? "encadre encadre-important" : "encadre"} role={b.important ? "note" : undefined}>
                {b.titre && <strong>{b.titre}</strong>}
                <p>
                  {b.texte}
                  {b.verifier && <AVerifier lang={lang} />}
                </p>
              </div>
            );
          case "aCompleter":
            return (
              <p key={i}>
                <span className="a-completer">{b.texte}</span>
              </p>
            );
          case "lien":
            return (
              <p key={i} className="contenu-lien">
                {b.href.startsWith("https://") ? (
                  <a href={b.href} target="_blank" rel="noopener noreferrer">
                    {b.texte} ↗
                  </a>
                ) : b.href.startsWith("tel:") || b.href.startsWith("mailto:") ? (
                  <a href={b.href}>{b.texte} →</a>
                ) : (
                  <Link href={href(lang, b.href)}>{b.texte} →</Link>
                )}
              </p>
            );
          case "numeros":
            return (
              <ul key={i} className="numeros">
                {b.items.map((n) => (
                  <li key={n.numero + n.nom}>
                    <a className="numeros-tel" href={"tel:" + n.numero.replace(/[^0-9+]/g, "")}>
                      {n.numero}
                    </a>
                    <span className="numeros-texte">
                      <strong>{n.nom}</strong> {n.texte}
                      {n.verifier && <AVerifier lang={lang} />}
                    </span>
                  </li>
                ))}
              </ul>
            );
          case "photo":
            // Une photo tirée d'une fiche de l'équipe sans accord (ou sans photo) n'a pas d'adresse : rien ne s'affiche.
            if (!b.src) return null;
            return (
              <Image
                key={i}
                className={
                  "contenu-photo" + (b.petite ? " contenu-photo-petite" : "") + (b.mini ? " contenu-photo-mini" : "") + (b.grande && !b.petite ? " contenu-photo-grande" : "")
                }
                src={b.src}
                alt={b.alt}
                width={b.largeur}
                height={b.hauteur}
                sizes={b.mini ? "190px" : b.petite ? "260px" : b.grande ? "(max-width: 960px) 100vw, 760px" : "(max-width: 700px) 100vw, 340px"}
              />
            );
          case "personne":
            return (
              <div
                key={i}
                className={
                  "personne" + (blocs.slice(0, i).filter((x) => x.t === "personne").length % 2 ? " personne-alt" : "")
                }
              >
                {b.src ? (
                  <Image className="personne-photo" src={b.src} alt={b.alt} width={600} height={600} sizes="120px" />
                ) : (
                  <span className="personne-photo personne-initiales" aria-hidden="true">
                    {b.initiales}
                  </span>
                )}
                <div className="personne-texte">
                  {b.titre && <h2>{b.titre}</h2>}
                  <p>{b.texte}</p>
                  <span className="personne-etiquette">
                    {b.nom} · {b.role}
                  </span>
                </div>
              </div>
            );
          case "portraits":
            return (
              <ul key={i} className={"portraits" + (b.cote ? " portraits-cote" : "")}>
                {b.items.map((p) => (
                  <li key={p.nom}>
                    {p.src ? (
                      <Image src={p.src} alt={p.alt ?? ""} width={600} height={600} sizes="160px" />
                    ) : (
                      <span className="portrait-initiales" aria-hidden="true">
                        {p.initiales}
                      </span>
                    )}
                    <span className="portrait-nom">{p.nom}</span>
                    <span className="portrait-role">{p.role}</span>
                  </li>
                ))}
              </ul>
            );
          case "dates":
            return (
              <ol key={i} className="frise">
                {b.items.map((d) => (
                  <li key={d.date + d.texte.slice(0, 20)}>
                    <span className="frise-date">{d.date}</span>
                    {d.titre && <h3 className="frise-titre">{d.titre}</h3>}
                    <p>{d.texte}</p>
                  </li>
                ))}
              </ol>
            );
          case "citation":
            return (
              <p key={i} className="contenu-citation">
                {b.texte}
              </p>
            );
          case "questions":
            return (
              <div key={i} className="questions">
                {b.items.map((q) => (
                  <details key={q.q}>
                    <summary>{q.q}</summary>
                    {q.r.map((r) => (
                      <p key={r}>{r}</p>
                    ))}
                  </details>
                ))}
              </div>
            );
        }
      })}
    </div>
  );
}
