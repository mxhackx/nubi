/* Le lockup NUBI : Revolve pour le nom, Instrument Sans pour la baseline.
   Utilisé tel quel dans l’intro, l’en-tête et le pied de page. */

export default function Logo({
  size = "md",
  withBaseline = true,
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  withBaseline?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex flex-col items-center leading-none select-none ${className}`}
      aria-hidden="true"
    >
      <span
        className="font-[family-name:var(--font-logo)] text-brand"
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
          className="mt-[0.45em] flex items-center gap-[0.7em] text-brand"
          style={{
            fontSize: size === "lg" ? "clamp(0.7rem, 1.6vw, 1rem)" : "0.5rem",
            letterSpacing: "0.42em",
            textTransform: "uppercase",
            fontWeight: 500,
          }}
        >
          <i className="block h-px w-[2.4em] bg-brand/70" />
          Bar &amp; Restaurant
          <i className="block h-px w-[2.4em] bg-brand/70" />
        </span>
      )}
    </span>
  );
}
