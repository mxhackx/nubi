import { Cta, Eyebrow } from "../components/nubi-ui";

/* La carte est servie par /api/menu : une référence supprimée côté
   administration doit rester propre côté visiteur. */
export function CarteIntrovable({
  title,
  accent,
  lead,
}: {
  title: string;
  accent: string;
  lead: string;
}) {
  return (
    <main className="nubi-jour bg-blanc text-encre">
      <section className="px-6 py-40 md:px-10 md:py-56">
        <div className="nubi-shell">
          <Eyebrow className="mb-8">La carte</Eyebrow>

          <h1 className="font-revolve text-[min(clamp(3rem,8vw,7rem),var(--nubi-plainte))] leading-[0.9] tracking-[-0.03em] text-ivoire">
            {title} <span className="text-or">{accent}</span>
          </h1>

          <p className="mt-8 max-w-md text-sm leading-7 text-ivoire/50">{lead}</p>

          <Cta href="/carte" variant="outline" className="mt-12">
            Voir la carte
          </Cta>
        </div>
      </section>
    </main>
  );
}
