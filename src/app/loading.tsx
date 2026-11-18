import { Grain } from "./(app)/components/nubi-ui";

/* L'attente */

export default function LoadingPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-9 overflow-hidden bg-noir text-ivoire">
      <Grain />

      <div className="relative">

        <span className="font-enseigne block select-none text-[clamp(3.4rem,11vw,8rem)] leading-[0.86] tracking-[0.1em] text-ivoire/20">
          NUBI
        </span>

        {/* Le même nom, allumé par la bande qui traverse. */}
        <span
          aria-hidden="true"
          className="nubi-eclaire font-enseigne pointer-events-none absolute inset-0 block select-none text-[clamp(3.4rem,11vw,8rem)] leading-[0.86] tracking-[0.1em]"
        >
          NUBI
        </span>
      </div>

      <span className="nubi-attente" aria-hidden="true" />

      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ivoire/70">
        Chargement
      </p>
    </main>
  );
}
