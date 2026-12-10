"use client";
// Fiche + formulaire d'une activité de DÉMONSTRATION (visite guidée). Les dates suivent le jour réel :
// l'activité est donc construite dans le navigateur. Rien n'est envoyé ni enregistré (lib/planning-demo.ts).
import type { Locale } from "@/lib/i18n";
import { seances } from "@/lib/planning";
import { activiteDemo, categorieDemo } from "@/lib/planning-demo";
import FicheActivite from "./FicheActivite";
import FormulaireInscription from "./FormulaireInscription";
import { useMaintenant } from "./useMaintenant";

export default function DemoInscription({ lang }: { lang: Locale }) {
  const maintenant = useMaintenant();
  if (!maintenant) return null;
  const a = activiteDemo(maintenant.date);
  return (
    <>
      <FicheActivite a={a} categorie={categorieDemo} lang={lang} toutesSeances={seances(a)} aujourdhui={maintenant.date} />
      <FormulaireInscription a={a} lang={lang} demo />
    </>
  );
}
