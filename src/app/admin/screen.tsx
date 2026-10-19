"use client";

/* -------------------------------------------------------------------------- */
/*                     CONSOLE — TABLEAU DE BORD                              */
/* -------------------------------------------------------------------------- */
/*
 * Une seule lecture : `GET /api/admin/dashboard`, qui agrège compteurs,
 * espaces, répartitions et dernières lignes écrites. L'écran ne décide rien —
 * tout geste d'écriture se fait sur l'écran de la rubrique, et chaque bloc
 * d'ici porte le lien de la porte correspondante.
 *
 * Ce que la route mesure, écrit sur la page plutôt que laissé deviner :
 *
 *   - « Aujourd'hui » compte les tables dont la date tombe ce jour ; « en
 *     attente », « confirmées », « terminées », « annulées » comptent l'état
 *     de toutes les lignes en base, sans horizon de date.
 *   - Les trois répartitions du bas portent sur les trente derniers jours
 *     (sauf les notes d'avis, prises sur les avis publiés).
 *   - `activity` mélange réservations, messages, avis et actualités par date
 *     de création — ce n'est pas l'ordre du service.
 *
 * L'acompte par espace se lit ici mais se règle sur `Espaces` : c'est le
 * nombre qui sera copié sur chaque nouvelle réservation, et donc le nombre
 * que le visiteur paie vraiment.
 */

import { ChevronRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  fetchDashboard,
  formatDateTime,
  formatDay,
  formatMoney,
  messageFrom,
  spaceLabel,
  type ConsoleDashboard,
} from "@/lib/admin/console";
import {
  Badge,
  Button,
  Cell,
  ErrorNote,
  Note,
  PageHeader,
  Panel,
  Row,
  Skeleton,
  StatCard,
  StatusBadge,
  Table,
} from "./ui";

/* Le dernier geste de la route : `generatedAt` arrive en ISO, l'écran le
   montre à la minute. */
function readTime(iso: string) {
  return iso.slice(11, 16);
}

const ACTIVITY_LABELS: Record<ConsoleDashboard["activity"][number]["type"], string> =
  {
    reservation: "Réservation",
    contact: "Message",
    review: "Avis",
    news: "Actualité",
  };

export function TableauDeBordScreen() {
  const [data, setData] = useState<ConsoleDashboard | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  /* Comme les listes : l'état de lecture se déduit de la clé courante, il ne
     se pose pas à la main. Un écran qui oublierait de le redescendre resterait
     figé sur son squelette. */
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const isLoading = settledKey !== `dashboard#${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const payload = await fetchDashboard();

        if (cancelled) return;

        setData(payload);
        setLoadError(null);
      } catch (error) {
        if (cancelled) return;

        setData(null);
        setLoadError(messageFrom(error));
      } finally {
        if (!cancelled) setSettledKey(`dashboard#${reloadKey}`);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        note={
          isLoading
            ? "Lecture de la maison…"
            : data
              ? `Chiffrés à ${readTime(data.generatedAt)} · les écritures se font rubrique par rubrique`
              : "Aucune lecture en cours"
        }
        actions={
          <Button
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={isLoading}
          >
            <RefreshCw size={14} strokeWidth={1.8} />
            Actualiser
          </Button>
        }
      />

      {loadError ? (
        <Panel>
          <ErrorNote>{loadError}</ErrorNote>

          <p className="mt-3 text-[12px] leading-5 text-console-note">
            La route <code className="text-console-encre">/api/admin/dashboard</code>{" "}
            répond en 401 sans session valide : si la page de connexion vient
            d&apos;être passée, rechargez la console.
          </p>
        </Panel>
      ) : isLoading || !data ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((key) => (
              <div
                key={key}
                className="h-[86px] animate-pulse rounded-lg border border-console-line bg-console-fond"
              />
            ))}
          </div>

          <Panel>
            <Skeleton rows={5} />
          </Panel>
        </div>
      ) : (
        <DashboardBody data={data} />
      )}
    </>
  );
}

/* ============================================================
   CORPS DE LA PAGE
   ============================================================ */

function DashboardBody({ data }: { data: ConsoleDashboard }) {
  const { overview, analytics, spaces, recent, activity } = data;

  const queue = [
    {
      label: "Avis à modérer",
      value: overview.reviews.pending,
      href: "/admin/avis",
      note: "Publier, masquer ou remettre en attente se fait là.",
    },
    {
      label: "Messages nouveaux",
      value: overview.contacts.new,
      href: "/admin/contacts",
      note: "La console lit et marque ; elle n'envoie rien.",
    },
    {
      label: "Actualités en brouillon",
      value: overview.news.drafts,
      href: "/admin/news",
      note: "Rien ne paraît avant publication.",
    },
    {
      label: "Tables en attente de réponse",
      value: overview.reservations.pending,
      href: "/admin/reservations",
      note: "Confirmer, annuler ou marquer terminée.",
    },
  ];

  const thirtyMax = Math.max(
    1,
    ...analytics.reservationsBySpace.map((item) => item.count),
    ...analytics.reservationsByStatus.map((item) => item.count)
  );

  const ratingMax = Math.max(
    1,
    ...analytics.reviewsByRating.map((item) => item.count)
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tables aujourd'hui"
          value={overview.reservations.today}
          note="Date du service tombant ce jour"
          tone={overview.reservations.today > 0 ? "accent" : "neutre"}
        />

        <StatCard
          label="En attente de réponse"
          value={overview.reservations.pending}
          note="Toutes dates confondues"
          tone={overview.reservations.pending > 0 ? "orange" : "neutre"}
        />

        <StatCard
          label="Confirmées"
          value={overview.reservations.confirmed}
          note={`${overview.reservations.completed} terminées · ${overview.reservations.cancelled} annulées`}
          tone="vert"
        />

        <StatCard
          label="Trente derniers jours"
          value={overview.reservations.last30Days}
          note={`Avis en ligne : ${overview.reviews.published}`}
        />
      </div>

      <Panel
        title="À traiter"
        note="Un chiffre à zéro est une porte fermée ; la ligne reste, pour ne pas chercher deux fois."
      >
        <ul className="divide-y divide-console-line-pale">
          {queue.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex items-center gap-3 px-1 py-2.5 transition-colors hover:bg-console-nuage"
              >
                <span className="w-10 shrink-0 text-right text-[18px] font-semibold tabular-nums text-console-encre">
                  {item.value}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium text-console-encre">
                    {item.label}
                  </span>

                  <span className="block truncate text-[12px] text-console-note">
                    {item.note}
                  </span>
                </span>

                <ChevronRight
                  size={15}
                  strokeWidth={1.7}
                  className="shrink-0 text-console-note-claire"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Dernières tables écrites"
          note="Tri par date de création, huit lignes — le service du jour se lit sur le planning."
          actions={
            <Link
              href="/admin/planning"
              className="text-[12px] font-medium text-console-accent hover:underline"
            >
              Planning
            </Link>
          }
        >
          {recent.reservations.length === 0 ? (
            <p className="text-[13px] text-console-note">
              Aucune réservation en base.
            </p>
          ) : (
            <Table head={["Référence", "Client", "Table", "Espace", "État"]}>
              {recent.reservations.map((reservation) => (
                <Row key={reservation.id}>
                  <Cell className="whitespace-nowrap font-medium">
                    <Link
                      href="/admin/reservations"
                      className="hover:text-console-accent"
                    >
                      {reservation.reference}
                    </Link>
                  </Cell>

                  <Cell className="min-w-[160px]">
                    <span className="block truncate">{reservation.name}</span>

                    <span className="block truncate text-[12px] text-console-note">
                      {reservation.guests} couverts
                    </span>
                  </Cell>

                  <Cell className="whitespace-nowrap tabular-nums">
                    {formatDay(reservation.date)}

                    <span className="text-console-note"> · {reservation.time}</span>
                  </Cell>

                  <Cell className="whitespace-nowrap">
                    {spaceLabel(reservation.space)}
                  </Cell>

                  <Cell className="whitespace-nowrap">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge
                        kind="reservation"
                        value={reservation.status}
                      />

                      <StatusBadge
                        kind="payment"
                        value={reservation.paymentStatus}
                      />
                    </span>
                  </Cell>
                </Row>
              ))}
            </Table>
          )}
        </Panel>

        <Panel
          title="Activité"
          note="Quinze dernières écritures, tous tiroirs mêlés."
        >
          {activity.length === 0 ? (
            <p className="text-[13px] text-console-note">
              Rien n&apos;est encore arrivé dans la maison.
            </p>
          ) : (
            <ul className="divide-y divide-console-line-pale">
              {activity.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 py-2.5">
                  <Badge tone="neutre">{ACTIVITY_LABELS[entry.type]}</Badge>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-console-encre">
                      {entry.title}
                    </span>

                    <span className="block truncate text-[12px] text-console-note">
                      {entry.description}
                    </span>
                  </span>

                  <span className="shrink-0 text-[11px] tabular-nums text-console-note-claire">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Les trois espaces"
        note="Compteurs depuis la création. L'acompte se règle sur l'écran Espaces ; il est copié sur chaque nouvelle réservation."
        actions={
          <Link
            href="/admin/espaces"
            className="text-[12px] font-medium text-console-accent hover:underline"
          >
            Régler
          </Link>
        }
      >
        <Table head={["Espace", "Acompte", "État", "Tables", "Carte", "Albums", "Avis"]}>
          {spaces.map((space) => (
            <Row key={space.id}>
              <Cell className="whitespace-nowrap font-medium">
                {space.name}

                <span className="block text-[12px] font-normal text-console-note">
                  {spaceLabel(space.type)}
                  {space.capacity ? ` · ${space.capacity} places` : ""}
                </span>
              </Cell>

              <Cell className="whitespace-nowrap tabular-nums">
                {formatMoney(space.depositAmount ?? null)}
              </Cell>

              <Cell className="whitespace-nowrap">
                <Badge tone={space.isActive ? "vert" : "neutre"}>
                  {space.isActive ? "Ouvert" : "Fermé"}
                </Badge>
              </Cell>

              <Cell className="tabular-nums">
                {space._count.reservations}
              </Cell>

              <Cell className="tabular-nums">
                {space._count.menuSections}
                <Note> sections</Note>
              </Cell>

              <Cell className="tabular-nums">
                {space._count.galleryAlbums}
              </Cell>

              <Cell className="tabular-nums">{space._count.reviews}</Cell>
            </Row>
          ))}
        </Table>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Tables par espace" note="Trente derniers jours.">
          <div className="space-y-3">
            {analytics.reservationsBySpace.length === 0 ? (
              <p className="text-[13px] text-console-note">
                Aucune table prise sur la période.
              </p>
            ) : (
              analytics.reservationsBySpace.map((item) => (
                <Bar
                  key={item.space ?? "sans-espace"}
                  label={spaceLabel(item.space)}
                  value={item.count}
                  max={thirtyMax}
                />
              ))
            )}
          </div>
        </Panel>

        <Panel title="Tables par état" note="Trente derniers jours.">
          <div className="space-y-3">
            {analytics.reservationsByStatus.length === 0 ? (
              <p className="text-[13px] text-console-note">
                Aucune table prise sur la période.
              </p>
            ) : (
              analytics.reservationsByStatus.map((item) => (
                <Bar
                  key={item.status}
                  label={statusWord(item.status)}
                  value={item.count}
                  max={thirtyMax}
                />
              ))
            )}
          </div>
        </Panel>

        <Panel title="Notes des avis publiés" note="Toutes périodes.">
          <div className="space-y-3">
            {analytics.reviewsByRating.length === 0 ? (
              <p className="text-[13px] text-console-note">
                Aucun avis en ligne.
              </p>
            ) : (
              analytics.reviewsByRating
                .slice()
                .sort((left, right) => right.rating - left.rating)
                .map((item) => (
                  <Bar
                    key={item.rating}
                    label={`${item.rating} sur 5`}
                    value={item.count}
                    max={ratingMax}
                  />
                ))
            )}
          </div>
        </Panel>
      </div>

      <Panel title="Contenu de la maison">
        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <Figure label="Sections de carte" value={overview.menu.sections} />
          <Figure label="Plats à la carte" value={overview.menu.items} />
          <Figure label="Albums visibles" value={overview.gallery.albums} />
          <Figure label="Photos visibles" value={overview.gallery.images} />
          <Figure label="Actualités publiées" value={overview.news.published} />
          <Figure label="Avis en ligne" value={overview.reviews.published} />
        </div>
      </Panel>
    </div>
  );
}

/* ============================================================
   MORCEAUX
   ============================================================ */

function Bar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const share = max > 0 ? Math.round((value / max) * 100) : 0;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate text-[12px] text-console-note">{label}</span>

        <span className="shrink-0 text-[12px] font-medium tabular-nums text-console-encre">
          {value}
        </span>
      </div>

      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-console-line-pale">
        <div
          className="h-full rounded-full bg-console-accent/70"
          style={{ width: `${share}%` }}
        />
      </div>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-console-line bg-console-fond px-3 py-2.5">
      <p className="text-[18px] font-semibold tabular-nums text-console-encre">
        {value}
      </p>

      <p className="mt-0.5 text-[11px] leading-4 text-console-note">{label}</p>
    </div>
  );
}

/* Les mots d'état de la réservation, dans la langue des jetons de `ui.tsx`,
   pour que la répartition et les listes ne disent pas deux choses. */
function statusWord(status: string) {
  const words: Record<string, string> = {
    PENDING: "En attente",
    CONFIRMED: "Confirmée",
    CANCELLED: "Annulée",
    COMPLETED: "Terminée",
    NO_SHOW: "No-show",
  };

  return words[status] ?? status;
}
