// Retire d'un JPEG tout ce qui n'est pas l'image : informations de l'appareil, lieu, date, commentaires.
// Le navigateur en retire déjà l'essentiel en redessinant la photo ; ceci le garantit côté serveur.
export function retirerMetadonnees(octets: Uint8Array): Uint8Array | null {
  if (octets[0] !== 0xff || octets[1] !== 0xd8) return null;
  const morceaux: Uint8Array[] = [octets.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= octets.length) {
    if (octets[i] !== 0xff) return null;
    const marqueur = octets[i + 1];
    if (marqueur === 0xda) { morceaux.push(octets.subarray(i)); break; } // début de l'image elle-même : on garde tout le reste
    const longueur = (octets[i + 2] << 8) | octets[i + 3];
    if (longueur < 2 || i + 2 + longueur > octets.length) return null;
    const metadonnee = (marqueur >= 0xe1 && marqueur <= 0xef) || marqueur === 0xfe; // APP1–APP15 (EXIF, XMP…), commentaires
    if (!metadonnee) morceaux.push(octets.subarray(i, i + 2 + longueur));
    i += 2 + longueur;
  }
  if (morceaux.length < 2) return null;
  const total = morceaux.reduce((n, m) => n + m.length, 0);
  const sortie = new Uint8Array(total);
  let p = 0;
  for (const m of morceaux) { sortie.set(m, p); p += m.length; }
  return sortie;
}
