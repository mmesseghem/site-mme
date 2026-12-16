// Contrôle de la bascule : vérifie en une minute que le nouveau site répond bien sur son adresse.
// Lancé à la main depuis GitHub (Actions > « Contrôle de la bascule » > Run workflow), ou en local :
//   node --experimental-strip-types scripts/controle-bascule.mts [adresse]
// Sans adresse : l'adresse officielle. Avec https://site-mme.vercel.app : contrôle « à blanc » avant la bascule.
// Lecture seule : le script ne fait que des visites de pages, comme un visiteur. Aucun secret.
import { readFileSync } from "node:fs";
import { redirectionsAncienSite } from "../lib/redirections-ancien-site.ts";

// L'adresse officielle est lue dans lib/referencement.ts (une seule source de vérité).
const adresseOfficielle = readFileSync(new URL("../lib/referencement.ts", import.meta.url), "utf8")
  .match(/export const adresseOfficielle = "([^"]+)"/)![1];

const base = (process.argv[2] || adresseOfficielle).replace(/\/+$/, "");
const officielle = base === adresseOfficielle;
const resultats: { ok: boolean; texte: string; grave: boolean }[] = [];
const note = (ok: boolean, texte: string, grave = true) => { resultats.push({ ok, texte, grave }); };

async function visiter(url: string, suivre = true): Promise<{ status: number; url: string; html: string; entetes: Headers } | { erreur: string }> {
  try {
    const r = await fetch(url, { redirect: suivre ? "follow" : "manual", headers: { "User-Agent": "MME-controle-bascule" }, signal: AbortSignal.timeout(20_000) });
    const html = suivre ? await r.text() : "";
    return { status: r.status, url: r.url, html, entetes: r.headers };
  } catch (e) {
    return { erreur: (e as Error).cause ? String((e as { cause?: { code?: string } }).cause?.code ?? (e as Error).message) : (e as Error).message };
  }
}

/** Fait les visites par petits paquets pour ne pas surcharger le site. */
async function parPaquets<T>(elements: T[], f: (x: T) => Promise<void>, taille = 6) {
  for (let i = 0; i < elements.length; i += taille) await Promise.all(elements.slice(i, i + taille).map(f));
}

const sansNoindex = (h: Headers) => !(h.get("x-robots-tag") ?? "").toLowerCase().includes("noindex");

console.log(`Contrôle de ${base}${officielle ? " (adresse officielle)" : " (contrôle à blanc)"}\n`);

// 1. L'accueil : nouveau site, langue, pas de reste de WordPress.
const accueil = await visiter(base + "/");
if ("erreur" in accueil) note(false, `L'adresse ne répond pas (${accueil.erreur}). DNS pas encore à jour ou certificat pas prêt ?`);
else {
  note(accueil.status === 200, `Accueil : code ${accueil.status}, arrivée sur ${accueil.url}`);
  note(/\/(fr|nl|en)$/.test(new URL(accueil.url).pathname), "Accueil : redirigé vers une langue (/fr, /nl ou /en)");
  note(!accueil.html.includes("wp-content"), "Accueil : aucune trace de l'ancien site WordPress");
  note(accueil.html.includes("Esseghem"), "Accueil : contenu de la MME présent");
  if (officielle) note(sansNoindex(accueil.entetes), "Accueil : Google a le droit d'indexer (pas de « noindex »)");
  else note(!sansNoindex(accueil.entetes), "Accueil : « noindex » bien présent (adresse non officielle)");
}

// 2. Variantes d'adresse : sans www, http.
if (officielle) {
  const nue = await visiter(base.replace("://www.", "://") + "/");
  if ("erreur" in nue) note(false, `Adresse sans www : ne répond pas (${nue.erreur})`);
  else note(nue.status === 200 && nue.url.startsWith(base), `Adresse sans www : mène à ${nue.url}`);
  const http = await visiter(base.replace("https://", "http://") + "/fr");
  if ("erreur" in http) note(false, `Adresse en http : ne répond pas (${http.erreur})`);
  else note(http.url.startsWith("https://"), `Adresse en http : passe en https (${http.url})`);
  const ancienServeur = await visiter(base.replace("://www.", "://ancien-test.") + "/");
  note("erreur" in ancienServeur, "L'enregistrement « * » (vers l'ancien serveur) est supprimé", false);
}

// 3. Les trois langues.
for (const l of ["fr", "nl", "en"]) {
  const p = await visiter(`${base}/${l}`);
  if ("erreur" in p) { note(false, `/${l} : ne répond pas (${p.erreur})`); continue; }
  note(p.status === 200 && new RegExp(`<html[^>]*\\slang="${l}"`).test(p.html), `/${l} : code ${p.status}, page en ${l.toUpperCase()}`);
}

// 4. Les pages du nouveau site vers lesquelles mènent les anciennes adresses.
const destinations = [...new Set(redirectionsAncienSite.filter((r) => !r.source.includes(":lang")).map((r) => r.destination))];
const pagesKo: string[] = [];
await parPaquets(destinations, async (d) => {
  const p = await visiter(base + d);
  if ("erreur" in p || p.status !== 200) pagesKo.push(d);
});
note(!pagesKo.length, `Pages du nouveau site : ${destinations.length - pagesKo.length}/${destinations.length} répondent${pagesKo.length ? ` (en erreur : ${pagesKo.join(", ")})` : ""}`);

// 5. Les anciennes adresses (avec le « / » final, comme sur l'ancien site) mènent à la bonne page.
const anciennes = redirectionsAncienSite.filter((r) => !r.source.includes(":lang"));
const redirKo: string[] = [];
await parPaquets(anciennes, async (r) => {
  const p = await visiter(`${base}${r.source}/`);
  if ("erreur" in p || p.status !== 200 || new URL(p.url).pathname.replace(/\/$/, "") !== r.destination.split("#")[0]) redirKo.push(r.source);
  // Le repère « #… » (ex. /fr/philosophie#histoire) reste dans le navigateur : il n'apparaît jamais dans l'adresse vue par le contrôle.
});
note(!redirKo.length, `Anciennes adresses : ${anciennes.length - redirKo.length}/${anciennes.length} mènent à la bonne page${redirKo.length ? ` (à revoir : ${redirKo.slice(0, 10).join(", ")}${redirKo.length > 10 ? "…" : ""})` : ""}`);

// 6. Google : robots.txt et plan du site.
const robots = await visiter(base + "/robots.txt");
if ("erreur" in robots) note(false, "robots.txt ne répond pas");
else {
  note(robots.status === 200 && robots.html.includes(`Sitemap: ${adresseOfficielle}/sitemap.xml`), "robots.txt : répond et indique le plan du site");
  note(!/^Disallow:\s*\/\s*$/m.test(robots.html), "robots.txt : n'interdit pas tout le site");
}
const plan = await visiter(base + "/sitemap.xml");
if ("erreur" in plan) note(false, "sitemap.xml ne répond pas");
else note(plan.status === 200 && plan.html.includes(`<loc>${adresseOfficielle}/`), "sitemap.xml : répond, avec les adresses officielles");

// 7. Espace d'administration : répond, jamais indexé.
const admin = await visiter(base + "/admin");
if ("erreur" in admin) note(false, "/admin ne répond pas");
else note(admin.status === 200 && (!sansNoindex(admin.entetes) || admin.html.includes("noindex")), `/admin : répond (code ${admin.status}) et n'est pas indexé`);

// 8. L'adresse technique de Vercel reste invisible pour Google.
if (officielle) {
  const technique = await visiter("https://site-mme.vercel.app/fr");
  if ("erreur" in technique) note(false, "site-mme.vercel.app ne répond pas", false);
  else note(!sansNoindex(technique.entetes), "site-mme.vercel.app : reste « ne pas indexer »");
}

// Résumé
console.log(resultats.map((r) => `${r.ok ? "✅" : r.grave ? "❌" : "⚠️ "} ${r.texte}`).join("\n"));
const graves = resultats.filter((r) => !r.ok && r.grave).length;
console.log(`\n${graves ? `❌ ${graves} point(s) à corriger.` : "✅ Tout est bon."}`);
process.exit(graves ? 1 : 0);
