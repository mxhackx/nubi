import type { Metadata } from "next";
import { notFound } from "next/navigation";

/* -------------------------------------------------------------------------- */
/*                              /loading n'existe pas                         */
/* -------------------------------------------------------------------------- */
/*
 * Ce fichier était une VRAIE page publique sur `/loading` : le doublon mort
 * de `src/app/loading.tsx`, l'ancienne attente au logo pulsant et à son
 * `<style jsx>` de masques, pendant que l'attente réelle du site est la
 * version sans script validée le 2026-10-18 (Monogramme + `Grain`, lumière
 * tenue par `globals.css`).
 *
 * Deux écritures du même moment d'attente, dont une servie à une URL que
 * personne n'a demandée : la route est fermée ici plutôt que le fichier
 * supprimé. `notFound()` envoie le visiteur sur la 404 de la marque, et
 * `loading.tsx` reste la seule interface d'attente du site.
 *
 * Le fichier est conservé — aucune suppression — et son ancien balisage tient
 * dans l'historique git (`git show HEAD:src/app/loading/page.tsx`).
 *
 * Un `robots: noindex` est posé ici en plus de la 404, et il porte seul. Mesuré
 * le 2026-10-18 sur deux modes de rendu : `notFound()` rend la maquette
 * introuvable avec un statut 200, aussi bien en développement que sur un
 * `next build` + `next start` servi le build (une URL inexistante y répond
 * bien 404, mais `/loading` non). Le passage en `force-dynamic` n'a rien
 * changé — le statut reste 200, l'export a donc été retiré plutôt que laissé
 * comme une fausse garantie. La consigne d'indexation est la seule chose qui
 * ne dépend pas du mode de rendu.
 */

export const metadata: Metadata = {
  title: {
    absolute: "Page introuvable · NUBI",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoadingPage() {
  notFound();
}
