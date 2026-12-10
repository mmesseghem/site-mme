// Envoi d'un e-mail simple (texte) par Mailjet, sous-compte réservé au site (« Mika »).
// Côté serveur uniquement. Les clés et l'expéditeur viennent des réglages Vercel (jamais du code).
// Utilisé par les inscriptions aux activités et l'e-mail de test de la newsletter ; le formulaire de médicaments garde son propre envoi.

export function mailjetConfigure(): boolean {
  return Boolean(process.env.MAILJET_API_KEY && process.env.MAILJET_SECRET_KEY && expediteur());
}

/** Expéditeur des e-mails d'inscription : INSCRIPTIONS_EXPEDITEUR, sinon celui du formulaire de médicaments (info@). */
function expediteur(): string | undefined {
  return process.env.INSCRIPTIONS_EXPEDITEUR || process.env.MEDIC_EXPEDITEUR;
}

export async function envoyerEmail(m: { a: string; sujet: string; texte: string; html?: string; nomExpediteur?: string; repondreA?: string }): Promise<boolean> {
  if (!mailjetConfigure()) return false;
  const message: Record<string, unknown> = {
    From: { Email: expediteur(), Name: m.nomExpediteur ?? "Maison Médicale Esseghem" },
    To: [{ Email: m.a }],
    Subject: m.sujet.slice(0, 200),
    TextPart: m.texte,
  };
  if (m.html) message.HTMLPart = m.html;
  if (m.repondreA) message.ReplyTo = { Email: m.repondreA };
  try {
    const r = await fetch("https://api.mailjet.com/v3.1/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${process.env.MAILJET_API_KEY}:${process.env.MAILJET_SECRET_KEY}`).toString("base64"),
      },
      body: JSON.stringify({ Messages: [message] }),
      cache: "no-store",
    });
    // On note seulement le code d'erreur, jamais le contenu ni l'adresse.
    if (!r.ok) console.error("Mailjet : envoi refusé, code", r.status);
    return r.ok;
  } catch {
    console.error("Mailjet : envoi impossible");
    return false;
  }
}
