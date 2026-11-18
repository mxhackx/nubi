"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
} from "lucide-react";
import { fetchNews, type ApiNews, type SpaceType } from "@/lib/nubi/api";

import { Photo } from "@/components/photo";
const LIMITE = 3;

const FUSEAU = "Africa/Porto-Novo";

const quantieme = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  day: "2-digit",
});

const mois = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  month: "short",
});

const heure = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/* --- Les rendez-vous du lieu --- */

const estVenue = (news: ApiNews) => {
  const fin = news.eventEndAt ?? news.eventStartAt;

  if (!fin) return false;

  return new Date(fin).getTime() < Date.now();
};

const dateDuRendezVous = (news: ApiNews) => {
  const instant = news.eventStartAt ?? news.publishedAt;

  if (!instant) return "";

  const date = new Date(instant);

  const debut = news.eventStartAt ? heure.format(date) : "";

  return [
    `${quantieme.format(date)} ${mois.format(date).replace(".", "").toUpperCase()}`,
    debut,
  ]
    .filter(Boolean)
    .join(" · ");
};

export function RendezVousDuLieu({
  space,
  limit = LIMITE,
  enTraversee = false,
  enCarte = false,
  horsSlug,
}: {
  space: SpaceType;
  limit?: number;

  enTraversee?: boolean;

  enCarte?: boolean;

  horsSlug?: string;
}) {
  const [news, setNews] = useState<ApiNews[] | null>(null);

  useEffect(() => {
    let annule = false;

    fetchNews(space)
      .then((result) => {
        if (!annule) setNews(result);
      })
      .catch(() => {
        if (!annule) setNews([]);
      });

    return () => {
      annule = true;
    };
  }, [space]);

  const rangee = [...(news ?? [])]
    .filter((item) => item.slug !== horsSlug)
    .sort((left, right) => {
      const gauche = estVenue(left);
      const droite = estVenue(right);

      if (gauche !== droite) return gauche ? 1 : -1;

      const temps =
        time(right.eventStartAt ?? right.publishedAt) -
        time(left.eventStartAt ?? left.publishedAt);

      return temps;
    })
    .slice(0, limit);

  if (rangee.length === 0) return null;

  if (enCarte) {
    return (
      <ul className="mt-16 grid gap-y-10 md:mt-20">
        {rangee.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/events/${item.slug}`}
              className="
                group grid overflow-hidden border border-ivoire/15
                bg-noir-profond transition-colors duration-500
                hover:border-or/60 md:grid-cols-[1.1fr_1fr]
              "
            >
              <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[340px]">
                {item.image?.url && (
                  <Photo
                    src={item.image.url}
                    alt={item.image.alt ?? item.title}
                    className="absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.03]"
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                )}
              </div>

              <div className="flex flex-col justify-between p-7 sm:p-9 lg:p-10">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-[12px] uppercase tracking-[0.14em] text-metal">
                      {dateDuRendezVous(item)}
                    </p>

                    {item.category && (
                      <span className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
                        {item.category}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-6 font-revolve text-[min(clamp(1.9rem,4vw,2.9rem),var(--nubi-plainte))] leading-[0.95] text-ivoire">
                    {item.title}
                  </h3>

                  {item.excerpt && (
                    <p className="mt-4 line-clamp-3 max-w-[480px] text-sm leading-7 text-metal">
                      {item.excerpt}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between gap-4 border-t border-ivoire/10 pt-5">
                  <span className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70 transition-colors group-hover:text-or">
                    Le rendez-vous
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center border border-ivoire/20 transition-colors duration-300 group-hover:border-or group-hover:text-or">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  const traverse = enTraversee || rangee.length === 1;

  return (
    <ul
      className={
        traverse
          ? "grid gap-y-10"
          : "grid gap-x-8 gap-y-12 md:grid-cols-3"
      }
    >
      {rangee.map((item) => (
        <li key={item.slug}>
          <Link
            href={`/events/${item.slug}`}
            className={`group block ${
              traverse ? "md:grid md:grid-cols-2 md:items-start md:gap-12" : ""
            }`}
          >
            <div
              className={`relative block w-full overflow-hidden border border-ivoire/15 ${
                traverse ? "aspect-[16/10] md:aspect-[4/3]" : "aspect-[16/10]"
              }`}
            >
              {item.image?.url && (
                <Photo
                  src={item.image.url}
                  alt={item.title}
                  className="h-full w-full object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.03]"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              )}
            </div>

            <div className={traverse ? "md:-mt-5" : ""}>
              <p className="mt-5 text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
                {dateDuRendezVous(item)}
              </p>

              <h3 className="mt-2 font-revolve text-2xl leading-tight text-ivoire">
                {item.title}
              </h3>

              {item.excerpt && (
                <p className="mt-2 line-clamp-2 max-w-[460px] text-sm leading-6 text-metal">
                  {item.excerpt}
                </p>
              )}

              <span className="mt-4 inline-flex items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-ivoire/70 transition-colors group-hover:text-or">
                Le rendez-vous

                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const time = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);
