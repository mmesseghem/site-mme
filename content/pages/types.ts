// Modèle des pages de contenu, dans les trois langues.
// Chaque page est une suite de « blocs » simples : paragraphe, titre, liste, encadré, photo, lien.
// verifier: true  -> une étiquette « à vérifier » s'affiche (horaires, prix, numéros repris de l'ancien site).
// aCompleter      -> information manquante, à fournir par l'équipe (ne jamais l'inventer).
import type { Locale } from "@/lib/i18n";

export type Bloc =
  | { t: "p"; texte: string; verifier?: true }
  // grand : titre de partie (filet au-dessus, plus d'espace) ; id : ancre (ex. « histoire »).
  | { t: "h2"; texte: string; id?: string; grand?: true }
  | { t: "liste"; items: string[]; verifier?: true }
  | { t: "etapes"; items: string[] }
  // important : encadré très visible (fond bordeaux), pour une information à ne pas manquer.
  | { t: "encadre"; titre?: string; texte: string; verifier?: true; important?: true }
  | { t: "aCompleter"; texte: string }
  | { t: "lien"; texte: string; href: string }
  // Photo : par défaut moyenne, à droite du texte sur grand écran (le texte l'entoure).
  // petite : plus réduite (portraits) ; mini : encore plus petite (portrait discret) ; grande : toute la largeur du texte.
  // fiche : page de la personne (ex. « logopedie ») ; la photo vient alors de sa fiche (Supabase), et seulement avec son accord.
  | { t: "photo"; src?: string; fiche?: string; alt: string; largeur: number; hauteur: number; petite?: true; mini?: true; grande?: true }
  | { t: "dates"; items: { date: string; titre?: string; texte: string }[] }
  // Portraits : petite grille de photos avec nom et fonction (accord de chaque personne requis).
  // Sans photo (pas encore de photo ou pas d'accord) : un rond avec les initiales.
  // pole : les personnes de ce pôle, lues dans les fiches de l'équipe (Supabase), dans l'ordre de l'espace d'administration.
  | { t: "portraits"; cote?: true; pole?: string; items: { src?: string; alt?: string; initiales?: string; nom: string; role: string }[] }
  // Paragraphe accompagné d'un portrait rond (nom et fonction) à côté du texte.
  // Carte « personne » (option A, 3/12/2026) : titre de la mission, texte, grand portrait rond et étiquette nom · fonction ;
  // les cartes alternent gauche / droite et rose / vert.
  // fiche : fonction (en français) de la personne dans les fiches de l'équipe ; son nom, sa fonction et sa photo en viennent
  // (sinon ses initiales). La fonction plutôt que le nom : chacun peut changer son nom affiché.
  | { t: "personne"; titre?: string; texte: string; src?: string; fiche?: string; initiales?: string; alt: string; nom: string; role: string }
  // Numéros de téléphone utiles : chaque numéro est cliquable (appel direct sur téléphone).
  | { t: "numeros"; items: { numero: string; nom: string; texte: string; verifier?: true }[] }
  | { t: "citation"; texte: string }
  | { t: "questions"; items: { q: string; r: string[] }[] };

export type Page = { soustitre?: string; blocs: Bloc[] };
export type PageTraduite = Record<Locale, Page>;
