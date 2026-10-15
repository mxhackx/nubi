import Image from "next/image";

/* =========================================================
   LE HEROS DE L'AGENDA

   La forme vient de la page d'événements de nubi : la photo du lieu
   jusqu'aux bords de la page, une nappe qui fonce vers le bas, le
   titre en Revolve et sa seconde ligne rendue à la couleur du jour,
   la ligne de pied qui dit la saison et l'adresse.

   Ici, la photo tient dans un cadre bordé comme le reste du site :
   le blanc de la page doit rester la règle, l'image une exception
   posée dessus. Le fond de l'écran reste noir sous l'écriture — c'est
   la seule surface sombre avant la bande de filtres.
========================================================= */

export default function AgendaHero({
  image,
  alt,
  eyebrow,
  title,
  accent,
  lede,
  saison,
  adresse,
  children,
}: {
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  /** Le mot d'appel, rendu à la couleur claire du lieu. */
  accent: string;
  lede: string;
  saison: string;
  adresse: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="pt-28 sm:pt-32">
      <div className="shell">
        <div className="argent relative overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)]">
          <Image
            src={image}
            alt={alt}
            fill
            priority
            sizes="(max-width: 1023px) 92vw, 88vw"
            className="object-cover"
            style={{ objectPosition: "50% 62%" }}
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, var(--veil-2) 0%, var(--veil-1) 34%, var(--veil-6) 82%, var(--veil-7))",
            }}
          />

          <div className="relative flex min-h-[420px] flex-col justify-end px-7 pb-8 pt-24 sm:min-h-[500px] sm:px-12 sm:pb-10 lg:px-14">
            <p className="text-[0.625rem] font-medium uppercase tracking-[0.22em] text-brand-soft">
              {eyebrow}
            </p>

            <h1 className="face-display mt-6 max-w-3xl text-[clamp(2.5rem,7vw,4.6rem)] leading-[0.98] text-canvas">
              {title}{" "}
              <span className="text-brand-soft">{accent}</span>
            </h1>

            <p className="mt-6 max-w-xl leading-relaxed text-canvas/80">{lede}</p>

            {children && (
              <div className="mt-9 flex flex-wrap items-center gap-3">{children}</div>
            )}

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-canvas/15 pt-5 text-[0.625rem] uppercase tracking-[0.22em] text-canvas/60">
              <span>{saison}</span>
              <span>{adresse}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
