"use client";

import { Building2, UtensilsCrossed, MoonStar } from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Display, Eyebrow } from "../components/nubi-ui";
import { ESPACES_OUVERTS, type SpaceType } from "@/lib/nubi/reservation";

export type Step = 1 | 2 | 3 | 4 | 5 | 6;

export interface GuestInfo {
  name: string;
  telephone: string;
  occasion: string;
  notes: string;
}

const SPACE_ICONS: Record<SpaceType, typeof Building2> = {
  terrasse: Building2,
  gastro: UtensilsCrossed,
  boite: MoonStar,
};

export const SPACE_OPTIONS = ESPACES_OUVERTS.map((espace) => ({
  ...espace,
  icon: SPACE_ICONS[espace.id],
}));

export const OCCASIONS = [
 "Aucune occasion particulière",
 "Anniversaire",
 "Dîner romantique",
 "Dîner professionnel",
 "Réunion",
 "Autre",
];

const STEP_LABELS = [
  { id: 1, label: "Date" },
  { id: 2, label: "Espace" },
  { id: 3, label: "Heure" },
  { id: 4, label: "Invités" },
  { id: 5, label: "Informations" },
  { id: 6, label: "Confirmation" },
];

export const ORDRE_DES_ETAPES: Step[] = [4, 1, 2, 3, 5, 6];

export const rangDe = (step: Step) => ORDRE_DES_ETAPES.indexOf(step) + 1;

export const ETAPES_DANS_L_ORDRE = ORDRE_DES_ETAPES.map(
  (id) => STEP_LABELS.find((item) => item.id === id)!
);

export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

export function StepHeading({
  number,
  title,
  sub,
  centered = false,
}: {
  number: string;
  title: string;
  sub?: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mb-10 text-center" : "mb-10"}>
      <Eyebrow className={centered ? "justify-center" : ""}>{number}</Eyebrow>

      <Display className="mt-5 text-[min(clamp(2.2rem,5vw,3.4rem),var(--nubi-plainte))]">
        {title}
      </Display>

      {sub && (
        <p
          className={[
            "mt-4 max-w-xl text-sm leading-7 text-ivoire/60",
            centered ? "mx-auto" : "",
          ].join(" ")}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

export function LectureDuParcours({
  onChange,
}: {
  onChange: (parcours: "reservation" | "privatisation") => void;
}) {
  const params = useSearchParams();
  const demande = params.get("parcours") === "privatisation" ? "privatisation" : "reservation";

  useEffect(() => {
    onChange(demande);
  }, [demande, onChange]);

  return null;
}
