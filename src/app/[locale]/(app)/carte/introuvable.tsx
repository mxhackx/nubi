"use client";

import { Cta, Display, Eyebrow } from "@/components/nubi-ui";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";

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
  const { t } = useI18n();

  return (
    <main className="bg-noir text-ivoire">
      <section className="py-40 md:py-56">
        <div className="nubi-shell">
          <Eyebrow className="mb-8">{t.carte.heroEyebrow}</Eyebrow>

          <Display as="h1" className="text-[clamp(3rem,8vw,7rem)]">
            {title} <span className="text-feu">{accent}</span>
          </Display>

          <p className="mt-8 max-w-md text-sm leading-7 text-mauve-clair/75">
            {lead}
          </p>

          <Cta href="/carte" variant="outline" className="mt-12">
            {t.carte.viewCarte}
          </Cta>
        </div>
      </section>
    </main>
  );
}
