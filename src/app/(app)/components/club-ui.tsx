"use client";

/* Les titres du club, figés le 2026-11-05 : le reste du site prend le style de
   l'accueil, la boîte garde le sien (« sauf la boîte »). */

import type { ReactNode } from "react";
import { enMarque } from "./nubi-ui";

export function Eyebrow({
  children,
  tone = "or",
  className = "",
}: {
  children: ReactNode;
  tone?: "or" | "lumiere" | "rouge" | "ivoire";
  className?: string;
}) {
  /* La clé `or` reste le nom historique de l'appel du lieu, mais un
     surtitre n'est pas un appel : c'est une étiquette. Elle prend donc le
     MÉTAL (loi du 2026-10-06 — « le décor de toutes les pages devient de
     l'argent et des nuances d'argent »). `--nubi-metal` rend l'argent
     profond sur le jour (6,7 sur le blanc de la marque) et l'argent clair
     sur l'encre (14,7), et un lieu peut le reprendre : la boîte le rend à
     son néon, parce que chez elle le métal EST la griffe. Le titre, lui,
     garde sa couleur pleine — c'est `accents`, dans les primitives. */
  const tones = {
    or: "text-metal",
    lumiere: "text-lumiere",
    rouge: "text-rouge",
    ivoire: "text-ivoire/60",
  };

  /* LE TIRET EST RETIRÉ — ORDRE DU 2026-10-28 (« retire les tirets quadratins »,
     et déjà « retirer les tirets devant les surtitres » du 2026-10-20). Une
     barre de 56 px avant une étiquette n'est pas une ponctuation du lieu : la
     ligne de pied du fronton, le filet du bandeau et le grain du marbre portent
     déjà les séparations. La prop `rule` et sa barre disparaissent de la
     primitive, et les treize appels la perdaient avec elle : un surtitre se lit
     seul. */
  return (
    <div className={`flex items-center ${className}`}>
      <span
        className={`text-[10px] font-medium uppercase tracking-[0.32em] ${tones[tone]}`}
      >
        {enMarque(children)}
      </span>
    </div>
  );
}

/* --- Titre display (police signature) --- */

export function Display({
  children,
  className = "",
  as: Tag = "h2",
}: {
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag
      className={`font-revolve leading-[0.86] tracking-[-0.02em] text-ivoire ${className}`}
    >
      {children}
    </Tag>
  );
}

/* --- Bouton de réservation / CTA --- */

export function SectionHeading({
  eyebrow,
  title,
  accent,
  lead,
  tone = "or",
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge" | "lumiere";
  align?: "left" | "center";
  className?: string;
}) {
  const accents = { or: "text-or", rouge: "text-rouge", lumiere: "text-lumiere" };

  return (
    <div
      className={
        align === "center"
          ? `text-center ${className}`
          : `${className}`
      }
    >
      {eyebrow && (
        <Eyebrow
          tone={tone}
          className={align === "center" ? "justify-center" : ""}
        >
          {eyebrow}
        </Eyebrow>
      )}

      <Display
        className={`mt-6 text-[min(clamp(2.1rem,4.6vw,4.1rem),var(--nubi-plainte))] ${
          accent ? accents[tone] : ""
        }`}
      >
        {title}
        {accent && (
          <>
            <br />
            <span className={accents[tone]}>{accent}</span>
          </>
        )}
      </Display>

      {lead && (
        <p
          /* `/60` et non `/50` : sur le jour l'ivoire est l'encre, et à 50 %
             elle ne tenait que 3,63:1 sur le blanc de la marque — sous le
             plancher de la maison. À 60 % elle y monte à 5,18:1, et sur la
             nuit elle reste dans sa marge (6,4:1 au lieu de 4,9).

             LOI DU 2026-10-22 : le titre rogne (88 → 66 px à 1440), le propos
             monte (14/28 → 16/32). Même pas que dans `PageHero`. */
          className={`mt-7 text-base leading-8 text-ivoire/60 ${
            align === "center" ? "mx-auto max-w-xl" : "max-w-lg"
          }`}
        >
          {enMarque(lead)}
        </p>
      )}
    </div>
  );
}

/* --- Bandeau final : la sortie de page ---

   Il s'appelait « bandeau de réservation » et disait `Réserver` sur les
   treize pages — le mot revenait six fois par page (deux dans le chrome du
   haut, deux dans le pied, un dans le hero, ici). La réservation EST déjà
   dans le header et dans le pied, sur toute l'application : la sortie d'une
   page n'a donc plus à la répéter, elle ouvre la porte qui tient au sujet de
   la page. D'où `cta` et `ctaHref`, laissés à leur valeur d'origine par
   défaut pour que les pages non encore remaniées ne bougent pas. */

