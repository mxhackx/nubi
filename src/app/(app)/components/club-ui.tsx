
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
  const tones = {
    or: "text-metal",
    lumiere: "text-lumiere",
    rouge: "text-rouge",
    ivoire: "text-ivoire/60",
  };

  return (
    <div className={`flex items-center ${className}`}>
      <span
        className={`text-[12px] font-medium uppercase tracking-[0.14em] ${tones[tone]}`}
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

/* Bandeau final : la sortie de page */

