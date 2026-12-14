// Lien de confirmation de l'inscription à la newsletter (double confirmation).
// Rien n'est enregistré sur le site : l'adresse, la langue et la date limite voyagent dans le lien lui-même,
// signé avec une clé secrète du serveur pour que personne ne puisse fabriquer un faux lien.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Locale } from "@/lib/i18n";

const VALIDITE_MS = 7 * 24 * 60 * 60 * 1000; // 7 jours

/** Clé de signature, dérivée d'un secret déjà présent dans Vercel (jamais écrite dans le code). */
function cle(): Buffer | null {
  const s = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return s ? createHmac("sha256", s).update("mme:newsletter-inscription:v1").digest() : null;
}

const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export function creerJeton(email: string, langue: Locale): string | null {
  const k = cle();
  if (!k) return null;
  const charge = b64(JSON.stringify({ e: email, l: langue, x: Date.now() + VALIDITE_MS }));
  return `${charge}.${b64(createHmac("sha256", k).update(charge).digest())}`;
}

export function lireJeton(jeton: string): { email: string; langue: Locale } | "expire" | null {
  const k = cle();
  const [charge, signature] = jeton.split(".");
  if (!k || !charge || !signature || jeton.length > 1000) return null;
  const attendu = createHmac("sha256", k).update(charge).digest();
  const recu = Buffer.from(signature, "base64url");
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) return null;
  try {
    const d = JSON.parse(Buffer.from(charge, "base64url").toString("utf8")) as { e: string; l: Locale; x: number };
    if (typeof d.e !== "string" || !["fr", "nl", "en"].includes(d.l) || typeof d.x !== "number") return null;
    if (Date.now() > d.x) return "expire";
    return { email: d.e, langue: d.l };
  } catch {
    return null;
  }
}
