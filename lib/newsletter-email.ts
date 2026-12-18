// Newsletter : version e-mail d'un numéro (HTML pour les boîtes mail + version texte).
// Mise en page en tableaux et styles écrits dans chaque balise : c'est ce que les logiciels de messagerie
// (Outlook, Gmail…) comprennent le mieux. Mêmes blocs et mêmes couleurs que la page du site.
import type { Locale } from "@/lib/i18n";
import { contact } from "@/lib/site";
import { urlImage, type Bloc } from "@/lib/newsletter";
import { estRiche, insecables, texteBrut, versHtmlEmail } from "@/lib/texte-riche";

/** Adresse publique du site, pour les liens et le logo de l'e-mail (jamais un aperçu Vercel, protégé). */
export function adressePubliqueEmail(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://site-mme.vercel.app").replace(/\/$/, "");
}

const LARGEUR = 560; // largeur utile du contenu, en pixels
const C = { bordeaux: "#6C0E0F", vert: "#137A39", gris: "#5E5F62", encre: "#2A1A1B", fond: "#FBF9F8", rose: "#F6EEEE", bord: "#E8DEDD" };
const POLICE_TITRE = "Outfit, 'Trebuchet MS', Arial, sans-serif";
const POLICE = "Figtree, Arial, Helvetica, sans-serif";

const textes = {
  fr: { surtitre: "NEWSLETTER", aNoter: "À NOTER", enLigne: "Lire cette newsletter sur le site", autres: "Aussi en", desinscrire: "Se désinscrire",
    raison: "Vous recevez cet e-mail parce que vous êtes inscrit·e à la newsletter de la Maison Médicale Esseghem.", garde: "En dehors des heures d'ouverture : garde médicale 1733 · Urgence : 112" },
  nl: { surtitre: "NIEUWSBRIEF", aNoter: "OM TE ONTHOUDEN", enLigne: "Deze nieuwsbrief op de website lezen", autres: "Ook in het", desinscrire: "Uitschrijven",
    raison: "U ontvangt deze e-mail omdat u ingeschreven bent voor de nieuwsbrief van het Wijkgezondheidscentrum Esseghem.", garde: "Buiten de openingsuren: wachtdienst 1733 · Noodgeval: 112" },
  en: { surtitre: "NEWSLETTER", aNoter: "PLEASE NOTE", enLigne: "Read this newsletter on the website", autres: "Also in", desinscrire: "Unsubscribe",
    raison: "You are receiving this e-mail because you subscribed to the Maison Médicale Esseghem newsletter.", garde: "Outside opening hours: on-call doctor 1733 · Emergency: 112" },
} satisfies Record<Locale, Record<string, string>>;
const nomsLangues: Record<Locale, Record<Locale, string>> = {
  fr: { fr: "français", nl: "néerlandais", en: "anglais" },
  nl: { fr: "Frans", nl: "Nederlands", en: "Engels" },
  en: { fr: "French", nl: "Dutch", en: "English" },
};
/** Lien de désinscription remplacé par Mailjet au moment de l'envoi d'une campagne. */
const desinscription: Record<Locale, string> = { fr: "[[UNSUB_LINK_FR]]", nl: "[[UNSUB_LINK_NL]]", en: "[[UNSUB_LINK_EN]]" };

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const paragraphes = (s: string) => echapper(insecables(s.trim())).replace(/\r?\n/g, "<br>");

/** Lien d'un bouton : adresse du site (« /fr/... ») ou https://, mailto: ; sinon rien. */
function lienAbsolu(lien: string | undefined, site: string): string | null {
  if (!lien) return null;
  if (lien.startsWith("/") && !lien.startsWith("//")) return site + lien;
  if (/^(https:\/\/|mailto:)[^\s"<>]+$/.test(lien)) return lien;
  return null;
}

function image(chemin: string, alt: string, largeur: number, style = ""): string {
  return `<img src="${echapper(urlImage(chemin))}" alt="${echapper(alt)}" width="${largeur}" style="display:block;width:100%;max-width:${largeur}px;height:auto;border:0;border-radius:12px;${style}">`;
}

function blocHtml(b: Bloc, l: Locale, site: string): string {
  const t = (b.textes[l] ?? "").trim();
  const ligne = (contenu: string, haut = 18) => `<tr><td style="padding:${haut}px 0 0 0;">${contenu}</td></tr>`;
  const texte = (s: string) => estRiche(s)
    ? versHtmlEmail(s, { police: POLICE, couleur: C.encre })
    : `<p style="margin:0;font-family:${POLICE};font-size:16px;line-height:1.6;color:${C.encre};">${paragraphes(s)}</p>`;
  const legende = (s: string) => s ? `<p style="margin:8px 0 0 0;font-family:${POLICE};font-size:14px;line-height:1.5;color:${C.gris};text-align:center;">${paragraphes(s)}</p>` : "";

  switch (b.type) {
    case "titre":
      return ligne(`<h2 style="margin:0;font-family:${POLICE_TITRE};font-size:21px;line-height:1.3;color:${C.encre};">${echapper(insecables(t))}</h2>`, 26);
    case "texte":
      return t ? ligne(texte(t)) : "";
    case "encadre":
      return ligne(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:16px 18px;background:${C.bordeaux};border-radius:14px;">
<p style="margin:0;font-family:${POLICE};font-size:12px;letter-spacing:2px;font-weight:bold;color:#FFFFFF;">${textes[l].aNoter}</p>
${estRiche(t) ? `<div style="margin:6px 0 0 0;">${versHtmlEmail(t, { police: POLICE, couleur: "#FFFFFF", sansCouleur: true })}</div>` : `<p style="margin:6px 0 0 0;font-family:${POLICE};font-size:16px;line-height:1.6;color:#FFFFFF;">${paragraphes(t)}</p>`}</td></tr></table>`);
    case "bouton": {
      const href = lienAbsolu(b.lien, site);
      if (!href || !t) return "";
      return ligne(`<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${C.bordeaux};border-radius:999px;">
<a href="${echapper(href)}" style="display:inline-block;padding:12px 24px;font-family:${POLICE};font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${echapper(insecables(t))}</a></td></tr></table>`);
    }
    case "photo": {
      const p = b.photos?.[0];
      if (!p) return "";
      const largeur = Math.round((LARGEUR * Math.min(Math.max(b.taille ?? 100, 25), 100)) / 100);
      const align = b.position === "gauche" ? "left" : b.position === "droite" ? "right" : "center";
      return ligne(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="${align}">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="${largeur}" class="photo" style="width:${largeur}px;"><tr><td>${image(p.chemin, p.alt[l] ?? "", largeur)}${legende(t)}</td></tr></table></td></tr></table>`);
    }
    case "photo-texte": {
      const p = b.photos?.[0];
      const lp = Math.round((LARGEUR * Math.min(Math.max(b.taille ?? 40, 25), 50)) / 100);
      const colPhoto = `<td class="colonne" width="${lp}" valign="top" style="width:${lp}px;">${p ? image(p.chemin, p.alt[l] ?? "", lp) : ""}</td>`;
      const colTexte = `<td class="colonne" valign="top" style="padding:0 0 0 18px;">${texte(t)}</td>`;
      const colTexteG = `<td class="colonne" valign="top" style="padding:0 18px 0 0;">${texte(t)}</td>`;
      return ligne(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${b.position === "droite" ? colTexteG + colPhoto : colPhoto + colTexte}</tr></table>`);
    }
    case "galerie": {
      const ps = b.photos ?? [];
      if (!ps.length) return "";
      const ecart = 10;
      const lp = Math.floor((LARGEUR - ecart * (ps.length - 1)) / ps.length);
      const cellules = ps.map((p, i) => `<td valign="top" width="${lp}" style="width:${lp}px;${i ? `padding-left:${ecart}px;` : ""}">${image(p.chemin, p.alt[l] ?? "", lp)}</td>`).join("");
      return ligne(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${cellules}</tr></table>${legende(t)}`);
    }
    case "separateur":
      return b.separation === "espace"
        ? `<tr><td style="height:18px;font-size:0;line-height:0;">&nbsp;</td></tr>`
        : ligne(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:6px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #E2D3D3;font-size:0;line-height:0;height:1px;">&nbsp;</td></tr></table></td></tr></table>`, 18);
    default:
      return "";
  }
}

export type OptionsEmail = {
  titre: string;
  blocs: Bloc[];
  langue: Locale;
  numero: number | null;
  /** « essai » : le lien de désinscription renvoie vers la page Newsletter du site (Mailjet ne le remplit que pour un vrai envoi). */
  mode: "envoi" | "essai";
};

/** HTML complet de l'e-mail et sa version texte (pour les messageries qui n'affichent pas le HTML). */
export function emailNewsletter({ titre, blocs, langue: l, numero, mode }: OptionsEmail): { html: string; texte: string } {
  const site = adressePubliqueEmail();
  const tx = textes[l];
  const enLigne = numero ? `${site}/${l}/newsletter/${numero}` : `${site}/${l}/pratique/newsletter`;
  const autres = (["fr", "nl", "en"] as Locale[]).filter((x) => x !== l);
  const lienAutre = (x: Locale) => numero ? `${site}/${x}/newsletter/${numero}` : `${site}/${x}/pratique/newsletter`;
  const desinscrire = mode === "envoi" ? desinscription[l] : `${site}/${l}/pratique/newsletter`;
  const petit = `font-family:${POLICE};font-size:13px;line-height:1.6;color:${C.gris};`;
  const lienPetit = `color:${C.bordeaux};text-decoration:underline;`;

  const html = `<!DOCTYPE html>
<html lang="${l}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>${echapper(titre)}</title>
<style>
  body { margin:0; padding:0; }
  img { -ms-interpolation-mode:bicubic; }
  @media (max-width: 620px) {
    .cadre { width:100% !important; }
    .interieur { padding-left:18px !important; padding-right:18px !important; }
    .photo { width:100% !important; }
    .colonne { display:block !important; width:100% !important; padding:0 0 14px 0 !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.rose};">
<div style="display:none;max-height:0;overflow:hidden;">${echapper(titre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.rose};">
<tr><td align="center" style="padding:24px 10px;">
<table role="presentation" class="cadre" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#FFFFFF;border-radius:18px;">
<tr><td class="interieur" style="padding:26px 20px 0 20px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td valign="middle" width="70" style="width:70px;"><a href="${site}/${l}"><img src="${site}/images/logo-mme.png" alt="Maison Médicale Esseghem" width="64" style="display:block;width:64px;height:auto;border:0;"></a></td>
    <td valign="middle" align="right" style="padding-left:12px;font-family:${POLICE};font-size:12px;letter-spacing:2px;font-weight:bold;color:${C.vert};">${numero ? `N° ${numero}` : ""}</td>
  </tr></table>
</td></tr>
<tr><td class="interieur" style="padding:18px 20px 0 20px;">
  <h1 style="margin:0;font-family:${POLICE_TITRE};font-size:28px;line-height:1.25;color:${C.bordeaux};">${echapper(insecables(titre))}</h1>
</td></tr>
<tr><td class="interieur" style="padding:0 20px 8px 20px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${blocs.map((b) => blocHtml(b, l, site)).join("\n")}
  </table>
</td></tr>
<tr><td class="interieur" style="padding:26px 20px 0 20px;" align="center">
  <a href="${echapper(enLigne)}" style="font-family:${POLICE};font-size:15px;font-weight:bold;color:${C.bordeaux};">${tx.enLigne}</a>
  <p style="margin:8px 0 0 0;${petit}">${tx.autres} ${autres.map((x) => `<a href="${echapper(lienAutre(x))}" style="${lienPetit}">${nomsLangues[l][x]}</a>`).join(" · ")}</p>
</td></tr>
<tr><td class="interieur" style="padding:24px 20px 26px 20px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.bord};"><tr><td style="padding-top:18px;${petit}">
    <strong style="color:${C.encre};">Maison Médicale Esseghem</strong><br>
    ${contact.rue}, ${contact.ville}<br>
    <a href="${contact.telephoneLien}" style="${lienPetit}">${contact.telephone}</a> · <a href="mailto:${contact.email}" style="${lienPetit}">${contact.email}</a><br>
    ${tx.garde}
  </td></tr></table>
</td></tr>
</table>
<p style="margin:16px 0 0 0;max-width:560px;${petit}text-align:center;">${tx.raison}<br><a href="${echapper(desinscrire)}" style="${lienPetit}">${tx.desinscrire}</a></p>
</td></tr>
</table>
</body>
</html>`;

  const texteBloc = (b: Bloc): string => {
    const t = texteBrut(b.textes[l] ?? "").trim();
    if (b.type === "separateur") return b.separation === "espace" ? "" : "────────────";
    if (b.type === "titre") return t.toUpperCase();
    if (b.type === "encadre") return `${tx.aNoter} : ${t}`;
    if (b.type === "bouton") { const h = lienAbsolu(b.lien, site); return h && t ? `${t} : ${h}` : ""; }
    if (b.type === "photo" || b.type === "galerie" || b.type === "photo-texte") {
      const alts = (b.photos ?? []).map((p) => (p.alt[l] ?? "").trim()).filter(Boolean).map((a) => `[${a}]`);
      return [...alts, t].filter(Boolean).join("\n");
    }
    return t;
  };
  const texte = [
    `${tx.surtitre}${numero ? ` · N° ${numero}` : ""}`,
    titre,
    "",
    ...blocs.map(texteBloc).filter(Boolean).flatMap((s) => [s, ""]),
    `${tx.enLigne} : ${enLigne}`,
    "",
    "Maison Médicale Esseghem",
    `${contact.rue}, ${contact.ville}`,
    `${contact.telephone} · ${contact.email}`,
    tx.garde,
    "",
    tx.raison,
    `${tx.desinscrire} : ${desinscrire}`,
  ].join("\n");

  return { html, texte };
}
