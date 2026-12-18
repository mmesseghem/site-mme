// Texte mis en forme des blocs (newsletter, annonces, activités) — demande de Séverine du 16/12/2026.
// Gras, italique, souligné, listes, 4 tailles et une palette de couleurs lisibles.
//
// SÉCURITÉ : le texte est rangé dans la base comme un petit morceau de HTML, mais on ne fait jamais
// confiance à ce qui arrive. Tout passe par `analyser`, qui ne garde que les mises en forme ci-dessous
// et jette tout le reste (balises inconnues, scripts, liens, styles, images). L'affichage sur le site
// construit les éléments un par un (jamais d'insertion brute de HTML) ; l'e-mail échappe chaque texte.
// Aucune bibliothèque extérieure. Utilisable côté serveur comme dans le navigateur.

/** Couleurs proposées : toutes assez foncées pour rester lisibles sur fond blanc (contraste ≥ 4,5:1, norme WCAG AA),
 *  sur le site comme dans les boîtes mail. Les teintes très claires (jaune vif, vert pomme…) sont exclues. */
export const COULEURS = {
  bordeaux: { libelle: "Bordeaux (MME)", hex: "#6C0E0F" },
  rouge: { libelle: "Rouge", hex: "#B42318" },
  framboise: { libelle: "Framboise", hex: "#A3195B" },
  rose: { libelle: "Rose foncé", hex: "#B0306A" },
  violet: { libelle: "Violet", hex: "#5B2A86" },
  prune: { libelle: "Prune", hex: "#7B2D6E" },
  bleu: { libelle: "Bleu marine", hex: "#1F4E79" },
  azur: { libelle: "Bleu vif", hex: "#0B5CAD" },
  turquoise: { libelle: "Turquoise", hex: "#0E6E6E" },
  vert: { libelle: "Vert (MME)", hex: "#137A39" },
  sapin: { libelle: "Vert sapin", hex: "#1D5C3A" },
  olive: { libelle: "Olive", hex: "#5A6312" },
  moutarde: { libelle: "Moutarde", hex: "#7D5A00" },
  orange: { libelle: "Orange brûlé", hex: "#A33F00" },
  brun: { libelle: "Brun", hex: "#7A4A1E" },
  gris: { libelle: "Gris", hex: "#5E5F62" },
} as const;
export type Couleur = keyof typeof COULEURS;
/** Couleur du texte normal (encre de la charte) : choisir celle-ci revient à « pas de couleur ». */
export const ENCRE = "#2A1A1B";

export const TAILLES = {
  petit: { libelle: "Petit", px: 14, commande: "2" },
  grand: { libelle: "Grand", px: 20, commande: "5" },
  "tres-grand": { libelle: "Très grand", px: 24, commande: "6" },
} as const;
export type Taille = keyof typeof TAILLES;

type Format = { g?: true; i?: true; s?: true; c?: Couleur; t?: Taille };
export type Morceau = { texte: string; f: Format }; // texte « \n » = retour à la ligne
export type BlocRiche = { type: "p"; morceaux: Morceau[] } | { type: "ul" | "ol"; items: Morceau[][] };

/** Le texte est-il mis en forme (rangé en HTML) ? Les anciens textes simples restent affichés comme avant. */
export const estRiche = (s: string | null | undefined): boolean => typeof s === "string" && /^\s*<(p|ul|ol)>/.test(s);

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function decoder(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, e: string) => {
    const x = e.toLowerCase();
    if (x === "amp") return "&"; if (x === "lt") return "<"; if (x === "gt") return ">";
    if (x === "quot") return '"'; if (x === "apos") return "'"; if (x === "nbsp") return " ";
    const n = x.startsWith("#x") ? parseInt(x.slice(2), 16) : parseInt(x.slice(1), 10);
    return Number.isFinite(n) && n > 31 && n < 0x110000 ? String.fromCodePoint(n) : "";
  });
}

/** « #abc », « #aabbcc » ou « rgb(1, 2, 3) » → nom de couleur de la palette (null = couleur normale, undefined = inconnue). */
function couleurDepuis(v: string): Couleur | null | undefined {
  let hex = v.trim().toLowerCase();
  const rgb = hex.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgb) hex = "#" + rgb.slice(1, 4).map((n) => Math.min(255, +n).toString(16).padStart(2, "0")).join("");
  if (/^#[0-9a-f]{3}$/.test(hex)) hex = "#" + [...hex.slice(1)].map((c) => c + c).join("");
  if (hex === ENCRE.toLowerCase()) return null;
  const trouve = (Object.keys(COULEURS) as Couleur[]).find((k) => COULEURS[k].hex.toLowerCase() === hex);
  return trouve ?? undefined;
}

function tailleDepuisCommande(v: string): Taille | null | undefined {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return undefined;
  return n <= 2 ? "petit" : n === 3 ? null : n <= 5 ? "grand" : "tres-grand";
}
function tailleDepuisCss(v: string): Taille | null | undefined {
  const x = v.trim().toLowerCase();
  if (["x-small", "small", "smaller", "13px", "14px"].includes(x)) return "petit";
  if (["medium", "16px", "1em", "100%"].includes(x)) return null;
  if (["large", "x-large", "larger", "20px", "18px"].includes(x)) return "grand";
  if (["xx-large", "xxx-large", "24px", "28px"].includes(x)) return "tres-grand";
  return undefined;
}

function attributs(s: string): Record<string, string> {
  const r: Record<string, string> = {};
  for (const m of s.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g))
    r[m[1].toLowerCase()] = decoder(m[3] ?? m[4] ?? m[5] ?? "");
  return r;
}

/** Effet d'une balise sur la mise en forme. Une valeur `undefined` explicite remet à la normale. */
function effet(nom: string, a: Record<string, string>): Partial<Format> {
  const e: Partial<Format> = {};
  if (nom === "b" || nom === "strong") e.g = true;
  if (nom === "i" || nom === "em") e.i = true;
  if (nom === "u") e.s = true;
  const poserCouleur = (c: Couleur | null | undefined) => { if (c !== undefined) e.c = c ?? undefined; };
  const poserTaille = (t: Taille | null | undefined) => { if (t !== undefined) e.t = t ?? undefined; };
  if (nom === "font") { if (a.color) poserCouleur(couleurDepuis(a.color)); if (a.size) poserTaille(tailleDepuisCommande(a.size)); }
  if (a["data-couleur"] && a["data-couleur"] in COULEURS) e.c = a["data-couleur"] as Couleur;
  if (a["data-taille"] && a["data-taille"] in TAILLES) e.t = a["data-taille"] as Taille;
  if (a.style) {
    for (const decl of a.style.split(";")) {
      const [p, ...reste] = decl.split(":"); const v = reste.join(":").trim().toLowerCase(); const prop = (p ?? "").trim().toLowerCase();
      if (prop === "font-weight") { if (v === "bold" || v === "bolder" || +v >= 600) e.g = true; else if (v === "normal" || +v <= 500) e.g = undefined; }
      if (prop === "font-style") { if (v === "italic" || v === "oblique") e.i = true; else if (v === "normal") e.i = undefined; }
      if (prop === "text-decoration" || prop === "text-decoration-line") { if (v.includes("underline")) e.s = true; else if (v === "none") e.s = undefined; }
      if (prop === "color" && !a["data-couleur"]) poserCouleur(couleurDepuis(v));
      if (prop === "font-size" && !a["data-taille"]) poserTaille(tailleDepuisCss(v));
    }
  }
  return e;
}

const BLOCS = new Set(["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "section", "article", "header", "footer", "pre"]);
const VIDES = new Set(["br", "img", "hr", "input", "meta", "link", "wbr", "col", "source"]);
const IGNORER_CONTENU = new Set(["script", "style", "template", "noscript", "iframe", "object", "svg", "math", "head", "title", "textarea", "select"]);

/** Lit n'importe quel HTML (éditeur, DeepL, base) et n'en garde que la mise en forme autorisée. */
export function analyser(html: string): BlocRiche[] {
  const blocs: BlocRiche[] = [];
  let para: Morceau[] = [];
  let paraOuvert = false;
  const listes: { type: "ul" | "ol"; items: Morceau[][]; item: Morceau[] | null }[] = [];
  const pile: { nom: string; f: Format }[] = [];
  let ignorer = 0;
  const format = (): Format => pile.length ? pile[pile.length - 1].f : {};
  const cible = (): Morceau[] => {
    const l = listes[listes.length - 1];
    if (l) { if (!l.item) { l.item = []; l.items.push(l.item); } return l.item; }
    paraOuvert = true;
    return para;
  };
  // `garderVide` : un paragraphe vide est une ligne vide voulue, sauf juste avant une liste
  // (Chrome range la liste dans un paragraphe : <p><ul>…</ul></p>).
  const fermerPara = (garderVide = true) => {
    while (para.length && para[para.length - 1].texte === "\n") para.pop(); // retour à la ligne final ajouté par le navigateur
    if (para.length || (paraOuvert && garderVide)) blocs.push({ type: "p", morceaux: para });
    para = []; paraOuvert = false;
  };

  for (const m of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)|</g)) {
    if (m[0].startsWith("<!--")) continue;
    const texte = m[4] ?? (m[2] ? undefined : m[0]);
    if (texte !== undefined) {
      if (ignorer) continue;
      const t = decoder(texte.replace(/[\r\n\t]+/g, " ")).replace(/ /g, " ");
      if (!t) continue;
      if (!t.trim() && !listes.length && !paraOuvert && !para.length) continue; // espaces entre deux blocs
      cible().push({ texte: t, f: { ...format() } });
      continue;
    }
    const fermant = m[1] === "/";
    const nom = m[2].toLowerCase();
    if (IGNORER_CONTENU.has(nom)) { if (!VIDES.has(nom)) ignorer = Math.max(0, ignorer + (fermant ? -1 : 1)); continue; }
    if (ignorer) continue;
    if (nom === "br") { if (!fermant) cible().push({ texte: "\n", f: {} }); continue; }
    if (VIDES.has(nom)) continue;

    if (nom === "ul" || nom === "ol") {
      if (!fermant) { if (!listes.length) fermerPara(false); listes.push({ type: nom, items: [], item: null }); }
      else if (listes.length) {
        const l = listes.pop()!;
        const items = l.items.map(nettoyerLigne).filter((x) => x.length);
        if (listes.length) listes[listes.length - 1].items.push(...items); // listes imbriquées : mises à plat
        else if (items.length) blocs.push({ type: l.type, items });
      }
      continue;
    }
    if (nom === "li") {
      const l = listes[listes.length - 1];
      if (l) l.item = fermant ? null : (() => { const x: Morceau[] = []; l.items.push(x); return x; })();
      continue;
    }
    if (BLOCS.has(nom)) {
      const l = listes[listes.length - 1];
      if (l) { if (!fermant && l.item && l.item.length) l.item.push({ texte: "\n", f: {} }); }
      else { fermerPara(); if (!fermant) paraOuvert = true; }
    }
    if (!fermant) pile.push({ nom, f: { ...format(), ...effet(nom, attributs(m[3] ?? "")) } });
    else { const i = pile.map((x) => x.nom).lastIndexOf(nom); if (i >= 0) pile.length = i; }
  }
  fermerPara();
  while (listes.length) { const l = listes.pop()!; const items = l.items.map(nettoyerLigne).filter((x) => x.length); if (items.length) blocs.push({ type: l.type, items }); }
  // Pas de paragraphes vides au début ni à la fin ; jamais plus d'un paragraphe vide d'affilée.
  const r = blocs.filter((b, i) => !(estVide(b) && i > 0 && estVide(blocs[i - 1])));
  while (r.length && estVide(r[0])) r.shift();
  while (r.length && estVide(r[r.length - 1])) r.pop();
  return r;
}
function nettoyerLigne(ms: Morceau[]): Morceau[] {
  const x = [...ms];
  while (x.length && x[x.length - 1].texte === "\n") x.pop();
  while (x.length && x[0].texte === "\n") x.shift();
  return x.some((m) => m.texte.trim()) ? x : [];
}
const estVide = (b: BlocRiche) => b.type === "p" && !b.morceaux.some((m) => m.texte.trim());

/** Regroupe les morceaux voisins qui ont la même mise en forme. */
function fusionner(ms: Morceau[]): Morceau[] {
  const r: Morceau[] = [];
  const cle = (f: Format) => `${f.g ? 1 : 0}${f.i ? 1 : 0}${f.s ? 1 : 0}${f.c ?? ""}|${f.t ?? ""}`;
  for (const m of ms) {
    const d = r[r.length - 1];
    if (d && m.texte !== "\n" && d.texte !== "\n" && cle(d.f) === cle(m.f)) d.texte += m.texte;
    else r.push({ texte: m.texte, f: { ...m.f } });
  }
  return r;
}
export const morceauxFusionnes = fusionner;

// Typographie : l'espace devant ! ? ; : » % et après « devient insécable, pour que le signe
// ne parte jamais seul à la ligne (e-mail, téléphone, petit écran). Appliqué à l'affichage seulement :
// le texte enregistré ne change pas.
const PONCT = /[ \t]+(?=[!?;:»%])/g;
export function insecables(s: string): string {
  return s.replace(PONCT, "\u00a0").replace(/«[ \t]+/g, "«\u00a0");
}
/** Même chose pour une ligne en morceaux : gère aussi l'espace restée à la fin du morceau précédent (ex. « **Bravo** ! »). */
export function morceauxInsecables(ms: Morceau[]): Morceau[] {
  const r = fusionner(ms).map((m) => (m.texte === "\n" ? m : { ...m, texte: insecables(m.texte) }));
  for (let i = 1; i < r.length; i++) {
    const a = r[i - 1], b = r[i];
    if (a.texte !== "\n" && /^[!?;:»%]/.test(b.texte)) a.texte = a.texte.replace(/[ \t]+$/, "\u00a0");
  }
  return r;
}

function enligne(ms: Morceau[], rendre: (m: Morceau) => string, typo = false): string {
  return (typo ? morceauxInsecables(ms) : fusionner(ms)).map((m) => (m.texte === "\n" ? "<br>" : rendre(m))).join("");
}

/** Forme rangée dans la base : uniquement <p>, <ul>, <ol>, <li>, <br>, <strong>, <em>, <u> et <span data-…>. */
export function versHtml(blocs: BlocRiche[]): string {
  const rendre = (m: Morceau) => {
    let h = echapper(m.texte);
    if (m.f.s) h = `<u>${h}</u>`;
    if (m.f.i) h = `<em>${h}</em>`;
    if (m.f.g) h = `<strong>${h}</strong>`;
    if (m.f.t) h = `<span data-taille="${m.f.t}">${h}</span>`;
    if (m.f.c) h = `<span data-couleur="${m.f.c}">${h}</span>`;
    return h;
  };
  return blocs.map((b) => b.type === "p"
    ? `<p>${enligne(b.morceaux, rendre)}</p>`
    : `<${b.type}>${b.items.map((it) => `<li>${enligne(it, rendre)}</li>`).join("")}</${b.type}>`).join("");
}

/** Nettoie un texte avant de l'enregistrer : un texte mis en forme est relu et réécrit proprement ; un texte simple reste tel quel. */
export function nettoyerRiche(s: string): string {
  if (!estRiche(s)) return s;
  return depuisHtml(s);
}
/** HTML quelconque (contenu de l'éditeur) → forme rangée ; texte vide → "". */
export function depuisHtml(html: string): string {
  const blocs = analyser(html);
  return blocs.some((b) => !estVide(b)) ? versHtml(blocs) : "";
}

/** Contenu à mettre dans l'éditeur : un ancien texte simple devient des paragraphes (une ligne = un paragraphe). */
export function versHtmlEditeur(s: string): string {
  if (estRiche(s)) return versHtml(analyser(s));
  if (!s) return "";
  return s.split(/\r?\n/).map((l) => `<p>${l ? echapper(l) : "<br>"}</p>`).join("");
}

/** Version sans mise en forme (version texte de l'e-mail, recherches…). */
export function texteBrut(s: string): string {
  if (!estRiche(s)) return s;
  const ligne = (ms: Morceau[]) => ms.map((m) => m.texte).join("");
  return analyser(s).map((b) => b.type === "p" ? ligne(b.morceaux)
    : b.items.map((it, i) => `${b.type === "ol" ? `${i + 1}.` : "•"} ${ligne(it)}`).join("\n")).join("\n").trim();
}

/** Version e-mail : styles écrits sur chaque élément (les boîtes mail ignorent les feuilles de style). */
export function versHtmlEmail(s: string, o: { police: string; couleur: string; taille?: number; sansCouleur?: boolean }): string {
  const taille = o.taille ?? 16;
  const base = `font-family:${o.police};font-size:${taille}px;line-height:1.6;color:${o.couleur};`;
  const rendre = (m: Morceau) => {
    let h = echapper(m.texte);
    if (m.f.s) h = `<u>${h}</u>`;
    if (m.f.i) h = `<em>${h}</em>`;
    if (m.f.g) h = `<strong>${h}</strong>`;
    const st = [m.f.t ? `font-size:${TAILLES[m.f.t].px}px;line-height:1.35;` : "", m.f.c && !o.sansCouleur ? `color:${COULEURS[m.f.c].hex};` : ""].join("");
    return st ? `<span style="${st}">${h}</span>` : h;
  };
  const blocs = analyser(s);
  return blocs.map((b, i) => {
    const marge = i === blocs.length - 1 ? 0 : 12;
    // Ligne vide : petit espace en plus (6 px), pas une ligne entière.
    if (b.type === "p" && !b.morceaux.some((m) => m.texte.trim())) return `<div style="height:6px;line-height:6px;font-size:6px;">&nbsp;</div>`;
    if (b.type === "p") return `<p style="margin:0 0 ${marge}px 0;${base}">${enligne(b.morceaux, rendre, true)}</p>`;
    return `<${b.type} style="margin:0 0 ${marge}px 0;padding:0 0 0 24px;${base}">${b.items.map((it) => `<li style="margin:0 0 4px 0;">${enligne(it, rendre, true)}</li>`).join("")}</${b.type}>`;
  }).join("");
}
