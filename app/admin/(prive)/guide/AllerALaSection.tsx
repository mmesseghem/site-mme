"use client";
// Le guide arrive après la vérification de la connexion : le navigateur n'a pas encore pu descendre
// à la section demandée (#planning…). On le fait une fois le contenu affiché.
import { useEffect } from "react";

export default function AllerALaSection() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  return null;
}
