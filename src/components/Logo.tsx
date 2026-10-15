/* Le lockup NUBI : Revolve pour le nom, Instrument Sans pour la baseline.
   Utilisé tel quel dans l’intro, l’en-tête et le pied de page.

   Le violet de marque est calibré pour le blanc : posé sur l’encre d’une
   barre de nuit, il s’éteint. `ton="nuit"` bascule donc le lockup sur
   `lueur`, le même parent à 280° que le reste de la nuit. */

export default function Logo({
  size = "md",
  withBaseline = true,
  ton = "jour",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  withBaseline?: boolean;
  ton?: "jour" | "nuit";
  className?: string;
}) {
  const couleur = ton === "nuit" ? "text-lueur" : "text-brand";

  return (
    <span
      className={`inline-flex flex-col items-center leading-none select-none ${className}`}
      aria-hidden="true"
    >
      <span
        className={`font-[family-name:var(--font-logo)] ${couleur}`}
        style={{
          fontSize: size === "lg" ? "clamp(3.5rem, 13vw, 8.5rem)" : size === "md" ? "1.65rem" : "1.25rem",
          letterSpacing: size === "lg" ? "0.02em" : "0.06em",
          lineHeight: 0.9,
        }}
      >
        NUBI
      </span>
      {withBaseline && (
        <span
          className={`mt-[0.45em] flex items-center gap-[0.7em] ${couleur}`}
          style={{
            fontSize: size === "lg" ? "clamp(0.7rem, 1.6vw, 1rem)" : "0.5rem",
            letterSpacing: "0.42em",
            textTransform: "uppercase",
            fontWeight: 500,
          }}
        >
          <i className={`block h-px w-[2.4em] ${ton === "nuit" ? "bg-lueur/70" : "bg-brand/70"}`} />
          Bar &amp; Restaurant
          <i className={`block h-px w-[2.4em] ${ton === "nuit" ? "bg-lueur/70" : "bg-brand/70"}`} />
        </span>
      )}
    </span>
  );
}
