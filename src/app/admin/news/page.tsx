import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { mediaProjection } from "@/lib/media/reference";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  FileText,
  MoreHorizontal,
  Plus,
  Search,
} from "lucide-react";

/* Liste admin alimentée par la base à chaque requête. */
export const dynamic = "force-dynamic";

const statusConfig = {
  PUBLISHED: {
    label: "Publié",
    dot: "bg-[#3A8B52]",
    className: "bg-[#EAF4EC] text-[#28623A]",
  },
  DRAFT: {
    label: "Brouillon",
    dot: "bg-black/25",
    className: "bg-black/[0.045] text-black/45",
  },
  ARCHIVED: {
    label: "Archivé",
    dot: "bg-[#A27820]",
    className: "bg-[#FFF5DC] text-[#A27820]",
  },
} as const;

function formatDate(date: Date | null) {
  if (!date) return null;

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatEventDate(
  start: Date | null,
  end: Date | null
) {
  if (!start) return null;

  const startFormatted = formatDate(start);

  if (!end) {
    return startFormatted;
  }

  const endFormatted = formatDate(end);

  if (startFormatted === endFormatted) {
    return startFormatted;
  }

  return `${startFormatted} — ${endFormatted}`;
}

export default async function AdminNewsPage() {
  const news = await prisma.news.findMany({
    orderBy: [
      {
        eventStartAt: "desc",
      },
      {
        createdAt: "desc",
      },
    ],
    include: {
      space: true,
      image: mediaProjection,
    },
  });

  const total = news.length;

  const published = news.filter(
    (item) => item.status === "PUBLISHED"
  ).length;

  const drafts = news.filter(
    (item) => item.status === "DRAFT"
  ).length;

  const archived = news.filter(
    (item) => item.status === "ARCHIVED"
  ).length;

  const events = news.filter(
    (item) => item.eventStartAt !== null
  ).length;

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      {/* Header */}
      <div className="flex flex-col gap-6 border-b border-black/[0.07] pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
            <FileText size={13} strokeWidth={1.7} />

            <span>Administration</span>

            <span>/</span>

            <span>Actualités</span>
          </div>

          <h1 className="text-[30px] font-semibold tracking-[-0.035em] sm:text-[36px]">
            Actualités
          </h1>

          <p className="mt-2 max-w-xl text-[13px] leading-6 text-black/45">
            Gérez les actualités, événements et contenus éditoriaux de NUBI.
          </p>
        </div>

        <Link
          href="/admin/news/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#141312] px-5 text-[12px] font-semibold text-white transition hover:bg-black"
        >
          <Plus size={16} strokeWidth={1.8} />
          Nouvelle actualité
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 border-b border-black/[0.07] sm:grid-cols-4">
        <div className="border-r border-black/[0.07] px-5 py-6 first:pl-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/30">
            Total
          </p>

          <p className="mt-2 text-[25px] font-semibold tracking-[-0.03em]">
            {total}
          </p>
        </div>

        <div className="border-r border-black/[0.07] px-5 py-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/30">
            Publiés
          </p>

          <p className="mt-2 text-[25px] font-semibold tracking-[-0.03em]">
            {published}
          </p>
        </div>

        <div className="border-r border-black/[0.07] px-5 py-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/30">
            Événements
          </p>

          <p className="mt-2 text-[25px] font-semibold tracking-[-0.03em]">
            {events}
          </p>
        </div>

        <div className="px-5 py-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/30">
            Brouillons
          </p>

          <p className="mt-2 text-[25px] font-semibold tracking-[-0.03em]">
            {drafts}
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-black/[0.07] py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[360px]">
          <Search
            size={16}
            strokeWidth={1.7}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/30"
          />

          <input
            type="search"
            placeholder="Rechercher une actualité..."
            className="h-10 w-full rounded-full border border-black/[0.08] bg-white pl-10 pr-4 text-[12px] outline-none transition placeholder:text-black/30 focus:border-black/20"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto">
          <button
            type="button"
            className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#141312] px-4 text-[11px] font-semibold text-white"
          >
            Tous

            <span className="text-white/45">
              {total}
            </span>
          </button>

          <button
            type="button"
            className="h-10 shrink-0 rounded-full border border-black/[0.08] bg-white px-4 text-[11px] font-medium text-black/55 transition hover:border-black/15"
          >
            Publiés
          </button>

          <button
            type="button"
            className="h-10 shrink-0 rounded-full border border-black/[0.08] bg-white px-4 text-[11px] font-medium text-black/55 transition hover:border-black/15"
          >
            Brouillons
          </button>

          <button
            type="button"
            className="h-10 shrink-0 rounded-full border border-black/[0.08] bg-white px-4 text-[11px] font-medium text-black/55 transition hover:border-black/15"
          >
            Archivés
          </button>
        </div>
      </div>

      {/* News */}
      <div className="divide-y divide-black/[0.07]">
        {news.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.04]">
              <FileText
                size={20}
                strokeWidth={1.5}
                className="text-black/30"
              />
            </div>

            <h2 className="mt-5 text-[15px] font-semibold">
              Aucune actualité
            </h2>

            <p className="mt-2 max-w-sm text-[12px] leading-5 text-black/40">
              Les actualités que vous créerez apparaîtront ici.
            </p>

            <Link
              href="/admin/news/new"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#141312] px-4 text-[11px] font-semibold text-white"
            >
              <Plus size={14} />
              Nouvelle actualité
            </Link>
          </div>
        ) : (
          news.map((item) => {
            const status =
              statusConfig[
                item.status as keyof typeof statusConfig
              ];

            const eventDate = formatEventDate(
              item.eventStartAt,
              item.eventEndAt
            );

            const isEvent = item.eventStartAt !== null;

            return (
              <article
                key={item.id}
                className="group py-6 transition hover:bg-black/[0.012]"
              >
                <div className="grid gap-5 lg:grid-cols-[110px_minmax(0,1fr)_220px_120px_42px] lg:items-center">
                  {/* Image */}
                  <div className="relative h-[76px] w-[110px] overflow-hidden rounded-xl bg-black/[0.04]">
                    {item.image?.url ? (
                      <img
                        src={item.image.url}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <FileText
                          size={20}
                          strokeWidth={1.5}
                          className="text-black/20"
                        />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${status.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                        />

                        {status.label}
                      </span>

                      {isEvent && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[10px] font-medium text-black/50">
                          <CalendarDays
                            size={11}
                            strokeWidth={1.7}
                          />

                          Événement
                        </span>
                      )}

                      {item.space && (
                        <span className="rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[10px] font-medium text-black/50">
                          {item.space.name}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/admin/news/${item.slug}`}
                      className="mt-3 block w-fit text-[17px] font-semibold tracking-[-0.02em] transition group-hover:text-[#A27820]"
                    >
                      {item.title}
                    </Link>

                    {item.excerpt && (
                      <p className="mt-1.5 max-w-2xl truncate text-[12px] leading-5 text-black/40">
                        {item.excerpt}
                      </p>
                    )}
                  </div>

                  {/* Event / publication */}
                  <div>
                    {eventDate ? (
                      <>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/25">
                          Événement
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-[11px] font-medium text-black/60">
                          <CalendarDays
                            size={13}
                            strokeWidth={1.6}
                            className="text-black/35"
                          />

                          {eventDate}
                        </div>

                        {item.publishedAt && (
                          <div className="mt-1 flex items-center gap-2 text-[10px] text-black/35">
                            <Clock3
                              size={11}
                              strokeWidth={1.6}
                            />

                            Publié le {formatDate(item.publishedAt)}
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/25">
                          Publication
                        </p>

                        <p className="mt-2 text-[11px] font-medium text-black/60">
                          {item.publishedAt
                            ? formatDate(item.publishedAt)
                            : "Non publiée"}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Type */}
                  <div className="hidden lg:block">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/25">
                      Type
                    </p>

                    <p className="mt-2 text-[11px] font-medium text-black/60">
                      {isEvent ? "Événement" : "Actualité"}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-black/35 transition hover:border-black/20 hover:text-black/70"
                      aria-label={`Actions pour ${item.title}`}
                    >
                      <MoreHorizontal
                        size={17}
                        strokeWidth={1.7}
                      />
                    </button>
                  </div>
                </div>

                {/* Mobile */}
                <div className="mt-4 flex items-center justify-between lg:hidden">
                  <Link
                    href={`/admin/news/${item.slug}`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-black/50 transition hover:text-black"
                  >
                    Modifier

                    <ArrowUpRight
                      size={13}
                      strokeWidth={1.7}
                    />
                  </Link>

                  {item.space && (
                    <span className="text-[10px] text-black/35">
                      {item.space.name}
                    </span>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Footer */}
      {news.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-black/[0.07] py-6 text-[11px] text-black/35 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {total}{" "}
            {total > 1 ? "contenus" : "contenu"} au total
          </p>

          <Link
            href="/admin/news/new"
            className="inline-flex items-center gap-2 self-start rounded-full border border-black/[0.08] bg-white px-4 py-2.5 font-medium text-black/55 transition hover:border-black/15 hover:text-black"
          >
            Nouvelle actualité

            <Plus
              size={13}
              strokeWidth={1.7}
            />
          </Link>
        </div>
      )}
    </div>
  );
}
