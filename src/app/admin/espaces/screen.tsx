"use client";

/* -------------------------------------------------------------------------- */
/*                        CONSOLE — ÉCRAN ESPACES                             */
/* -------------------------------------------------------------------------- */
/*
 * Les trois espaces de la maison, et le seul endroit où se règle l'argent
 * demandé à l'arrivée : `Space.depositAmount`.
 *
 * La règle, écrite une fois ici parce qu'elle est souvent mal comprise :
 * l'acompte est **copié** sur la réservation au moment où elle naît
 * (`POST /api/reservations` lit l'espace, jamais le visiteur). Changer 10 000
 * en 15 000 ne rattrape pas les lignes déjà prises — elles gardent le montant
 * pour lequel on leur a fait payer l'acompte, et c'est ce montant que le
 * paiement relit. L'écran le dit avant l'écriture.
 *
 * Deux gardes viennent de la base, pas de l'écran :
 *   - `type` est une colonne unique : il ne peut y avoir qu'un Terrasse,
 *     qu'un Restaurant, qu'une Boîte. Un quatrième espace se refuse par 409.
 *   - `DELETE /api/spaces/[id]` refuse dès qu'une ligne est rattachée. La
 *     console ne propose donc pas de suppression : on désactive un espace.
 */

import { Plus, RefreshCw } from "lucide-react";
import { useState } from "react";

import {
  CONSOLE_ROUTES,
  formatMoney,
  spaceLabel,
  type ConsoleSpace,
} from "@/lib/admin/console";
import { useConsoleTable } from "@/lib/admin/use-console-table";
import type { ReservationReport } from "@/lib/admin/use-reservation-list";
import { SPACE_LABELS, type SpaceType } from "@/lib/nubi/api";
import {
  Badge,
  Button,
  Cell,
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
  Table,
  Textarea,
} from "../ui";
import { UploadControl, type MediaValue } from "../upload";

const SPACES = CONSOLE_ROUTES.spaces;

const TYPE_OPTIONS: SpaceType[] = ["TERRASSE", "RESTAURANT", "BOITE"];

/* Les bornes de `parseDeposit` (`src/lib/validation/deposit.ts`) : les
   rappeler ici évite un aller-retour pour un nombre hors plage, mais la
   route reste la seule à décider. */
const DEPOSIT_CEILING = 10000000;
const DEPOSIT_DEFAULT = 10000;

type Draft = { mode: "create" } | { mode: "edit"; space: ConsoleSpace };

type FormState = {
  name: string;
  slug: string;
  type: SpaceType;
  shortDescription: string;
  description: string;
  location: string;
  capacity: string;
  depositAmount: string;
  position: string;
  isActive: boolean;
  media: MediaValue | null;
};

function formFrom(space: ConsoleSpace): FormState {
  return {
    name: space.name,
    slug: space.slug,
    type: space.type,
    shortDescription: space.shortDescription ?? "",
    description: space.description ?? "",
    location: space.location ?? "",
    capacity: space.capacity === null ? "" : String(space.capacity),
    depositAmount: String(space.depositAmount),
    position: String(space.position),
    isActive: space.isActive,
    media: space.image
      ? {
          id: space.image.id,
          url: space.image.url,
          alt: space.image.alt,
        }
      : null,
  };
}

const EMPTY_FORM: FormState = {
  name: "",
  slug: "",
  type: "TERRASSE",
  shortDescription: "",
  description: "",
  location: "",
  capacity: "",
  depositAmount: String(DEPOSIT_DEFAULT),
  position: "0",
  isActive: true,
  media: null,
};

/* ============================================================
   ÉCRAN
   ============================================================ */

export function EspacesScreen() {
  const [draft, setDraft] = useState<Draft | null>(null);

  const { rows, isLoading, loadError, busyId, report, reload, patch, create } =
    useConsoleTable<ConsoleSpace>(SPACES);

  return (
    <>
      <PageHeader
        title="Espaces"
        note={
          isLoading
            ? "Lecture des espaces…"
            : `${rows.length} espace${rows.length > 1 ? "s" : ""} en base · ${
                rows.filter((space) => space.isActive).length
              } ouvert${
                rows.filter((space) => space.isActive).length > 1 ? "s" : ""
              } à la réservation`
        }
        actions={
          <>
            <Button onClick={reload} disabled={isLoading}>
              <RefreshCw size={14} strokeWidth={1.8} />
              Actualiser
            </Button>

            <Button
              variant="primary"
              onClick={() => setDraft({ mode: "create" })}
            >
              <Plus size={14} strokeWidth={1.9} />
              Nouvel espace
            </Button>
          </>
        }
      />

      <ReportStrip report={report} />

      <Panel>
        {isLoading ? (
          <Skeleton rows={3} />
        ) : loadError ? (
          <ErrorNote>{loadError}</ErrorNote>
        ) : rows.length === 0 ? (
          <EmptyState
            title="Aucun espace en base"
            note="La réservation a besoin d'un espace pour exister : créez-en un."
          />
        ) : (
          <Table
            head={[
              "Espace",
              "Acompte à l'arrivée",
              "Capacité",
              "Réservations",
              "Ordre",
              "État",
              "",
            ]}
          >
            {rows.map((space) => (
              <Row
                key={space.id}
                onClick={() => setDraft({ mode: "edit", space })}
              >
                <Cell>
                  <span className="block font-medium">{space.name}</span>

                  <span className="block truncate text-[12px] text-console-note">
                    /{space.slug}
                  </span>
                </Cell>

                <Cell className="whitespace-nowrap tabular-nums">
                  {formatMoney(space.depositAmount)}
                </Cell>

                <Cell className="whitespace-nowrap tabular-nums">
                  {space.capacity ?? <Note>non renseignée</Note>}
                </Cell>

                <Cell className="whitespace-nowrap tabular-nums">
                  {space._count?.reservations ?? 0}
                </Cell>

                <Cell className="whitespace-nowrap tabular-nums">
                  {space.position}
                </Cell>

                <Cell className="whitespace-nowrap">
                  <Badge tone={space.isActive ? "vert" : "neutre"}>
                    {space.isActive ? "Actif" : "Désactivé"}
                  </Badge>
                </Cell>

                <Cell className="w-24 whitespace-nowrap">
                  <span className="text-[12px] text-console-accent">Modifier</span>
                </Cell>
              </Row>
            ))}
          </Table>
        )}
      </Panel>

      <p className="mt-3 text-[12px] leading-5 text-console-note">
        Le type d&apos;un espace est unique en base : la maison ne peut tenir
        qu&apos;une Terrasse, un Restaurant et une Boîte. Un espace qui a déjà
        des réservations, des sections de carte ou des albums ne se supprime
        pas — il se désactive.
      </p>

      {draft ? (
        <SpaceForm
          key={draft.mode === "edit" ? draft.space.id : "new"}
          draft={draft}
          report={report}
          isBusy={busyId !== null}
          onClose={() => setDraft(null)}
          onSubmit={async (body) =>
            draft.mode === "create"
              ? create(body, "Espace créé")
              : patch(draft.space.id, body, "Espace enregistré")
          }
        />
      ) : null}
    </>
  );
}

/* ============================================================
   FICHE LATÉRALE
   ============================================================ */

function SpaceForm({
  draft,
  report,
  isBusy,
  onClose,
  onSubmit,
}: {
  draft: Draft;
  /* Le refus de la route (slug déjà pris, type déjà occupé) s'écrit dans le
     rapport du crochet — et le bandeau d'écran est derrière la fiche. */
  report: ReservationReport;
  isBusy: boolean;
  onClose: () => void;
  onSubmit: (body: Record<string, unknown>) => Promise<ConsoleSpace | null>;
}) {
  const space = draft.mode === "edit" ? draft.space : null;

  const [form, setForm] = useState<FormState>(
    space ? formFrom(space) : EMPTY_FORM
  );
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function wholeNumber(value: string) {
    const parsed = Number(value.trim());

    return value.trim() !== "" && Number.isInteger(parsed) && parsed >= 0
      ? parsed
      : undefined;
  }

  const deposit = wholeNumber(form.depositAmount);

  async function submit() {
    setError(null);

    if (!form.name.trim()) {
      setError("Le nom de l'espace est obligatoire.");

      return;
    }

    if (!form.slug.trim()) {
      setError("Le slug est obligatoire : c'est l'adresse de l'espace.");

      return;
    }

    if (deposit === undefined || deposit > DEPOSIT_CEILING) {
      setError(
        "L'acompte doit être un nombre entier de francs CFA, entre 0 et 10 000 000."
      );

      return;
    }

    const position = wholeNumber(form.position);

    if (position === undefined) {
      setError("L'ordre d'affichage doit être un entier positif ou nul.");

      return;
    }

    const capacity =
      form.capacity.trim() === "" ? null : wholeNumber(form.capacity);

    if (form.capacity.trim() !== "" && capacity === undefined) {
      setError("La capacité doit être un entier positif ou nul.");

      return;
    }

    const body = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      type: form.type,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      capacity,
      depositAmount: deposit,
      position,
      isActive: form.isActive,
      /* Un média ne se pose qu'une fois : `null` détache l'image, et la
         remise en place passe par un nouvel envoi. */
      mediaId: form.media?.id ?? null,
    };

    /* La route a le dernier mot : un slug déjà pris ou un type déjà occupé
       revient en refus, et le crochet l'écrit dans son rapport — que la
       fiche affiche, car le bandeau d'écran est derrière elle. */
    const saved = await onSubmit(body);

    if (saved) onClose();
  }

  return (
    <Drawer
      open
      title={space ? space.name : "Nouvel espace"}
      note={
        space
          ? `${spaceLabel(space.type)} · /${space.slug}`
          : "Un espace de plus dans la maison"
      }
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] leading-4 text-console-note-claire">
            {space
              ? "Les réservations déjà prises gardent leur acompte."
              : "Le type choisi doit être libre en base."}
          </span>

          <Button variant="primary" disabled={isBusy} onClick={submit}>
            {space ? "Enregistrer" : "Créer l'espace"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <ErrorNote>
          {error ?? (report?.kind === "err" ? report.text : null)}
        </ErrorNote>

        <Field label="Nom" htmlFor="space-name">
          <Input
            id="space-name"
            value={form.name}
            onChange={(event) => set("name", event.target.value)}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Slug" htmlFor="space-slug" hint="Adresse : /restaurant">
            <Input
              id="space-slug"
              value={form.slug}
              onChange={(event) => set("slug", event.target.value)}
            />
          </Field>

          <Field label="Type" htmlFor="space-type">
            <Select
              id="space-type"
              value={form.type}
              onChange={(event) =>
                set("type", event.target.value as SpaceType)
              }
            >
              {TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {SPACE_LABELS[type]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field
          label="Acompte à l'arrivée"
          htmlFor="space-deposit"
          hint={`Montant copié sur chaque nouvelle réservation, en francs CFA. Actuellement ${formatMoney(
            deposit ?? 0
          )}.`}
        >
          <Input
            id="space-deposit"
            type="number"
            min={0}
            step={500}
            value={form.depositAmount}
            onChange={(event) => set("depositAmount", event.target.value)}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Capacité" htmlFor="space-capacity">
            <Input
              id="space-capacity"
              type="number"
              min={0}
              value={form.capacity}
              onChange={(event) => set("capacity", event.target.value)}
            />
          </Field>

          <Field label="Ordre d'affichage" htmlFor="space-position">
            <Input
              id="space-position"
              type="number"
              min={0}
              value={form.position}
              onChange={(event) => set("position", event.target.value)}
            />
          </Field>
        </div>

        <Field label="Accroche" htmlFor="space-short">
          <Input
            id="space-short"
            value={form.shortDescription}
            onChange={(event) => set("shortDescription", event.target.value)}
          />
        </Field>

        <Field label="Description" htmlFor="space-description">
          <Textarea
            id="space-description"
            rows={5}
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </Field>

        <Field label="Lieu" htmlFor="space-location">
          <Input
            id="space-location"
            value={form.location}
            onChange={(event) => set("location", event.target.value)}
          />
        </Field>

        <UploadControl
          category="spaces"
          label="Illustration"
          value={form.media}
          onChange={(media) => set("media", media)}
        />

        <label className="flex items-start gap-2.5 rounded-lg border border-console-line bg-console-fond px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => set("isActive", event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-console-accent"
          />

          <span className="text-[12px] leading-5 text-console-note">
            Espace proposé à la réservation. Décoché, il reste en base et
            garde son historique, mais il disparaît des espaces ouverts du
            site.
          </span>
        </label>
      </div>
    </Drawer>
  );
}
