"use client";

/* -------------------------------------------------------------------------- */
/*                    CONSOLE — ÉCRAN AVIS (MODÉRATION)                       */
/* -------------------------------------------------------------------------- */
/*
 * La file de modération. Un visiteur écrit un avis depuis le site, il naît
 * `PENDING` (`POST /api/reviews` n'écrit jamais autre chose), et il ne devient
 * visible qu'après un geste d'ici.
 *
 * Trois jetons, pas un de plus : `PENDING`, `PUBLISHED`, `HIDDEN`. La base
 * n'a pas de statut « rejeté » — un avis qu'on ne veut pas montrer se masque,
 * il ne se supprime pas, et son auteur gardera la trace de sa démarche.
 *
 * Deux effets de bord viennent du serveur et l'écran les montre plutôt que
 * de les simuler : `publishedAt` se pose à la première publication et repart
 * à `null` dès que l'avis quitte `PUBLISHED`. Une correction de texte sur un
 * avis publié ne touche pas cette date.
 *
 * La route ne sait ni chercher ni paginer : le filtre d'état se fait chez
 * elle (`?status=`), la recherche libre dans les lignes déjà lues.
 */

import { RefreshCw, Search, Star } from "lucide-react";
import { useMemo, useState } from "react";

import {
  CONSOLE_ROUTES,
  formatDateTime,
  type ConsoleReview,
  type ConsoleSpace,
} from "@/lib/admin/console";
import { useConsoleTable } from "@/lib/admin/use-console-table";
import type { ReservationReport } from "@/lib/admin/use-reservation-list";
import {
  Badge,
  Button,
  Cell,
  Definition,
  Drawer,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  Note,
  PageHeader,
  Panel,
  ReportStrip,
  Row,
  Select,
  Skeleton,
  StatusBadge,
  Table,
  Textarea,
} from "../ui";

const REVIEWS = CONSOLE_ROUTES.reviews;
const SPACES = CONSOLE_ROUTES.spaces;

const VIEWS = [
  { key: "PENDING", label: "À modérer" },
  { key: "PUBLISHED", label: "Publiés" },
  { key: "HIDDEN", label: "Masqués" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

type ReviewStatus = ConsoleReview["status"];

/* Le geste principal dépend de l'état courant : on ne propose jamais de
   publier ce qui est déjà publié. */
const GESTURES: { status: ReviewStatus; label: string; variant: "primary" | "secondary" | "ghost" }[] = [
  { status: "PUBLISHED", label: "Publier", variant: "primary" },
  { status: "HIDDEN", label: "Masquer", variant: "secondary" },
  { status: "PENDING", label: "Remettre en attente", variant: "ghost" },
];

function spaceName(review: ConsoleReview) {
  return review.space?.name ?? null;
}

/* ============================================================
   ÉCRAN
   ============================================================ */

export function AvisScreen() {
  const [view, setView] = useState<ViewKey>("PENDING");
  const [term, setTerm] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const {
    rows,
    isLoading,
    loadError,
    busyId,
    report,
    reload,
    patch,
  } = useConsoleTable<ConsoleReview>(REVIEWS, { status: view });

  /* Les espaces servent à ranger un avis : la liste vient de la même
     console que l'écran Espaces, avec les mêmes identifiants. */
  const { rows: spaces } = useConsoleTable<ConsoleSpace>(SPACES);

  const shown = useMemo(() => {
    const needle = term.trim().toLowerCase();

    if (!needle) return rows;

    return rows.filter((review) =>
      [review.name, review.title ?? "", review.content]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [rows, term]);

  const selected = rows.find((row) => row.id === selectedId) ?? null;

  return (
    <>
      <PageHeader
        title="Avis"
        note={
          isLoading
            ? "Lecture de la file…"
            : `${shown.length} avis${
                shown.length > 1 ? "s" : ""
              } · vue « ${VIEWS.find((item) => item.key === view)?.label} »`
        }
        actions={
          <Button onClick={reload} disabled={isLoading}>
            <RefreshCw size={14} strokeWidth={1.8} />
            Actualiser
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-console-line bg-console-fond p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {VIEWS.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={view === item.key}
              onClick={() => setView(item.key)}
              className={`h-8 rounded-md px-3 text-[12px] font-medium transition-colors ${
                view === item.key
                  ? "bg-console-accent-pale text-console-accent-fonce"
                  : "text-console-note hover:bg-console-nuage hover:text-console-encre"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative ml-auto w-full sm:w-[260px]">
          <Search
            size={15}
            strokeWidth={1.7}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-console-note-claire"
          />

          <Input
            value={term}
            aria-label="Rechercher dans les avis"
            placeholder="Auteur, titre, texte…"
            className="pl-9"
            onChange={(event) => setTerm(event.target.value)}
          />
        </div>
      </div>

      <ReportStrip report={report} />

      <Panel>
        {isLoading ? (
          <Skeleton rows={6} />
        ) : loadError ? (
          <ErrorNote>{loadError}</ErrorNote>
        ) : shown.length === 0 ? (
          <EmptyState
            title={
              term
                ? "Aucun avis ne porte ces mots"
                : "Cette file est vide"
            }
            note={
              view === "PENDING"
                ? "Rien à modérer : les avis du site sont tous passés."
                : "Changez de vue ou videz la recherche."
            }
          />
        ) : (
          <Table
            head={["Note", "Avis", "Espace", "Reçu", "État", ""]}
            foot={
              <Note>
                Publier écrit la date de publication du serveur ; masquer la
                remet à zéro.
              </Note>
            }
          >
            {shown.map((review) => (
              <Row
                key={review.id}
                active={review.id === selectedId}
                onClick={() => setSelectedId(review.id)}
              >
                <Cell className="whitespace-nowrap">
                  <span className="flex items-center gap-1 font-medium tabular-nums">
                    <Star
                      size={13}
                      strokeWidth={1.8}
                      className="text-console-orange"
                    />

                    {review.rating ?? "—"}
                  </span>
                </Cell>

                <Cell>
                  <span className="block truncate font-medium">
                    {review.title ?? review.name}
                  </span>

                  <span className="block truncate text-[12px] text-console-note">
                    {review.content}
                  </span>
                </Cell>

                <Cell className="whitespace-nowrap">
                  {spaceName(review) ?? (
                    <Note>aucun espace</Note>
                  )}
                </Cell>

                <Cell className="whitespace-nowrap tabular-nums">
                  {formatDateTime(review.createdAt)}
                </Cell>

                <Cell className="whitespace-nowrap">
                  <StatusBadge kind="review" value={review.status} />
                </Cell>

                <Cell className="w-8">
                  <span className="text-[12px] text-console-accent">
                    Ouvrir
                  </span>
                </Cell>
              </Row>
            ))}
          </Table>
        )}
      </Panel>

      {selected ? (
        <ReviewDrawer
          key={selected.id}
          review={selected}
          spaces={spaces}
          report={report}
          isBusy={busyId !== null}
          onClose={() => setSelectedId(null)}
          onStatus={(status) =>
            patch(
              selected.id,
              { status },
              status === "PUBLISHED"
                ? "Avis publié"
                : status === "HIDDEN"
                  ? "Avis masqué"
                  : "Avis remis en attente"
            )
          }
          onSave={(body) => patch(selected.id, body, "Avis enregistré")}
        />
      ) : null}
    </>
  );
}

/* ============================================================
   FICHE LATÉRALE
   ============================================================ */

function ReviewDrawer({
  review,
  spaces,
  report,
  isBusy,
  onClose,
  onStatus,
  onSave,
}: {
  review: ConsoleReview;
  spaces: ConsoleSpace[];
  report: ReservationReport;
  isBusy: boolean;
  onClose: () => void;
  onStatus: (status: ReviewStatus) => Promise<ConsoleReview | null>;
  onSave: (body: Record<string, unknown>) => Promise<ConsoleReview | null>;
}) {
  const [form, setForm] = useState({
    name: review.name,
    rating: String(review.rating ?? 5),
    title: review.title ?? "",
    content: review.content,
    spaceId: review.spaceId ?? review.space?.id ?? "",
  });

  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setError(null);

    const rating = Number(form.rating);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError("La note doit être un entier de 1 à 5.");

      return;
    }

    if (!form.name.trim()) {
      setError("Le nom de l'auteur est obligatoire.");

      return;
    }

    if (!form.content.trim()) {
      setError("Le texte de l'avis est obligatoire.");

      return;
    }

    /* `spaceId: null` détache l'avis de l'espace ; la route accepte la
       valeur nulle et refuse une chaîne vide. */
    const saved = await onSave({
      name: form.name.trim(),
      rating,
      title: form.title.trim(),
      content: form.content.trim(),
      spaceId: form.spaceId || null,
    });

    if (saved) onClose();
  }

  return (
    <Drawer
      open
      title={review.title ?? review.name}
      note={`Reçu le ${formatDateTime(review.createdAt)}`}
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center gap-2">
          {GESTURES.filter((gesture) => gesture.status !== review.status).map(
            (gesture) => (
              <Button
                key={gesture.status}
                variant={gesture.variant}
                size="sm"
                disabled={isBusy}
                onClick={() => onStatus(gesture.status)}
              >
                {gesture.label}
              </Button>
            )
          )}

          <span className="ml-auto">
            <Button size="sm" disabled={isBusy} onClick={save}>
              Enregistrer la fiche
            </Button>
          </span>
        </div>
      }
    >
      <div className="space-y-4">
        <ErrorNote>
          {error ?? (report?.kind === "err" ? report.text : null)}
        </ErrorNote>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge kind="review" value={review.status} />

          {review.publishedAt ? (
            <Badge tone="accent">
              En ligne depuis {formatDateTime(review.publishedAt)}
            </Badge>
          ) : (
            <Badge>Jamais publié</Badge>
          )}

          {review.image?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={review.image.url}
              alt={review.image.alt ?? ""}
              className="ml-auto h-12 w-12 rounded-md border border-console-line object-cover"
            />
          ) : null}
        </div>

        <Definition
          items={[
            { label: "Auteur", value: review.name },
            {
              label: "Espace",
              value: spaceName(review) ?? "—",
            },
            { label: "Note", value: `${review.rating ?? "—"} / 5` },
            { label: "Reçu", value: formatDateTime(review.createdAt) },
          ]}
        />

        <Field label="Nom de l'auteur" htmlFor="review-name">
          <Input
            id="review-name"
            value={form.name}
            onChange={(event) => set("name", event.target.value)}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Note" htmlFor="review-rating">
            <Select
              id="review-rating"
              value={form.rating}
              onChange={(event) => set("rating", event.target.value)}
            >
              {[5, 4, 3, 2, 1].map((step) => (
                <option key={step} value={String(step)}>
                  {step} sur 5
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Espace" htmlFor="review-space">
            <Select
              id="review-space"
              value={form.spaceId}
              onChange={(event) => set("spaceId", event.target.value)}
            >
              <option value="">Aucun espace</option>

              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Titre" htmlFor="review-title">
          <Input
            id="review-title"
            value={form.title}
            onChange={(event) => set("title", event.target.value)}
          />
        </Field>

        <Field
          label="Texte"
          htmlFor="review-content"
          hint="Le texte se corrige sans changer la date de publication."
        >
          <Textarea
            id="review-content"
            rows={6}
            value={form.content}
            onChange={(event) => set("content", event.target.value)}
          />
        </Field>

        <p className="text-[12px] leading-5 text-console-note">
          Une image jointe à l&apos;avis ne se remplace pas ici : elle est
          attachée au média unique du visiteur.
        </p>
      </div>
    </Drawer>
  );
}
