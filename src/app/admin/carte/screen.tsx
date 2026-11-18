"use client";

/*                        CONSOLE — ÉCRAN CARTE                               */

import { Plus, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";

import {
  CONSOLE_ROUTES,
  formatMoney,
  messageFrom,
  patchConsoleRow,
  createConsoleRow,
  type ConsoleListPath,
  type ConsoleMenuItem,
  type ConsoleMenuSection,
  type ConsoleSpace,
} from "@/lib/admin/console";
import { useConsoleTable } from "@/lib/admin/use-console-table";
import { SPACE_LABELS, type SpaceType } from "@/lib/nubi/api";
import {
  Badge,
  Button,
  EmptyState,
  ErrorNote,
  PageHeader,
  Panel,
  ReportStrip,
  Skeleton,
} from "../ui";
import { ItemForm, SectionForm } from "./forms";

const SECTIONS = CONSOLE_ROUTES.menuSections;
const ITEMS = CONSOLE_ROUTES.menuItems;
const SPACES = CONSOLE_ROUTES.spaces;

const SPACE_FILTERS: { key: SpaceType | ""; label: string }[] = [
  { key: "", label: "Les trois espaces" },
  { key: "TERRASSE", label: SPACE_LABELS.TERRASSE },
  { key: "RESTAURANT", label: SPACE_LABELS.RESTAURANT },
  { key: "BOITE", label: SPACE_LABELS.BOITE },
];

type Editing =
  | { kind: "section-new" }
  | { kind: "section"; section: ConsoleMenuSection }
  | { kind: "item-new"; section: ConsoleMenuSection }
  | { kind: "item"; item: ConsoleMenuItem };

export function CarteScreen() {
  const [spaceFilter, setSpaceFilter] = useState<SpaceType | "">("");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [isWriting, setIsWriting] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);

  const {
    rows: sections,
    isLoading,
    loadError,
    busyId,
    report,
    setReport,
    reload,
  } = useConsoleTable<ConsoleMenuSection>(SECTIONS);

  const { rows: spaces } = useConsoleTable<ConsoleSpace>(SPACES);

  const shown = useMemo(
    () =>
      spaceFilter
        ? sections.filter((section) => section.space?.type === spaceFilter)
        : sections,
    [sections, spaceFilter]
  );

  const dishCount = shown.reduce(
    (total, section) => total + section.items.length,
    0
  );

  const isBusy = isWriting || busyId !== null;

  function openForm(next: Editing) {
    setFormError(null);
    setEditing(next);
  }

  async function save<Row extends { id: string; name?: string; title?: string }>(
    route: ConsoleListPath,
    body: Record<string, unknown>,
    id: string | null,
    label: string
  ): Promise<Row | null> {
    setIsWriting(true);
    setFormError(null);

    try {
      const row = id
        ? await patchConsoleRow<Row>(route, id, body)
        : await createConsoleRow<Row>(route, body);

      reload();
      setReport({
        kind: "ok",
        text: `${label} · ${row.name ?? row.title ?? "ligne"}`,
      });

      return row;
    } catch (error) {
      setFormError(messageFrom(error));

      return null;
    } finally {
      setIsWriting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Carte"
        note={
          isLoading
            ? "Lecture de la carte…"
            : `${shown.length} section${
                shown.length > 1 ? "s" : ""
              } · ${dishCount} plat${dishCount > 1 ? "s" : ""}`
        }
        actions={
          <>
            <Button onClick={reload} disabled={isLoading}>
              <RefreshCw size={14} strokeWidth={1.8} />
              Actualiser
            </Button>

            <Button
              variant="primary"
              disabled={spaces.length === 0}
              onClick={() => openForm({ kind: "section-new" })}
            >
              <Plus size={14} strokeWidth={1.9} />
              Nouvelle section
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-console-line bg-console-fond p-3">
        {SPACE_FILTERS.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={spaceFilter === item.key}
            onClick={() => setSpaceFilter(item.key)}
            className={`h-8 rounded-md px-3 text-[12px] font-medium transition-colors ${
              spaceFilter === item.key
                ? "bg-console-accent-pale text-console-accent-fonce"
                : "text-console-note hover:bg-console-nuage hover:text-console-encre"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ReportStrip report={report} />

      {isLoading ? (
        <Panel>
          <Skeleton rows={6} />
        </Panel>
      ) : loadError ? (
        <Panel>
          <ErrorNote>{loadError}</ErrorNote>
        </Panel>
      ) : shown.length === 0 ? (
        <Panel>
          <EmptyState
            title={
              spaceFilter ? "Aucune section pour cet espace" : "La carte est vide"
            }
            note="Une section range les plats d'un espace ; sans elle, la page carte du site n'a rien à afficher."
            action={
              spaces.length > 0 ? (
                <Button
                  variant="primary"
                  onClick={() => openForm({ kind: "section-new" })}
                >
                  <Plus size={14} strokeWidth={1.9} />
                  Nouvelle section
                </Button>
              ) : null
            }
          />
        </Panel>
      ) : (
        <div className="space-y-4">
          {shown.map((section) => (
            <SectionPanel
              key={section.id}
              section={section}
              onEdit={() => openForm({ kind: "section", section })}
              onNewDish={() => openForm({ kind: "item-new", section })}
              onEditDish={(item) => openForm({ kind: "item", item })}
            />
          ))}
        </div>
      )}

      <p className="mt-3 text-[12px] leading-5 text-console-note">
        Retirer un plat de la carte se fait par la disponibilité, retirer une
        section par son activation : la console ne supprime aucune ligne de la
        carte, elle les éteint.
      </p>

      {editing ? (
        <EditingForm
          editing={editing}
          sections={sections}
          spaces={spaces}
          error={formError}
          isBusy={isBusy}
          onClose={() => setEditing(null)}
          onSaveSection={(body, section) =>
            save<ConsoleMenuSection>(
              SECTIONS,
              body,
              section ? section.id : null,
              section ? "Section enregistrée" : "Section créée"
            )
          }
          onSaveItem={(body, id) =>
            save<ConsoleMenuItem>(
              ITEMS,
              body,
              id,
              id ? "Plat enregistré" : "Plat créé"
            )
          }
        />
      ) : null}
    </>
  );
}

/* Panel d'une section */

function SectionPanel({
  section,
  onEdit,
  onNewDish,
  onEditDish,
}: {
  section: ConsoleMenuSection;
  onEdit: () => void;
  onNewDish: () => void;
  onEditDish: (item: ConsoleMenuItem) => void;
}) {
  return (
    <Panel
      title={
        <>
          {section.number ? (
            <span className="mr-1.5 text-console-note-claire tabular-nums">
              {section.number}
            </span>
          ) : null}

          {section.title}
        </>
      }
      note={`${section.space?.name ?? "Aucun espace"} · ${
        section.items.length
      } plat${section.items.length > 1 ? "s" : ""}`}
      actions={
        <>
          {section.isActive ? null : <Badge tone="neutre">Section masquée</Badge>}

          <Button size="sm" onClick={onNewDish}>
            <Plus size={13} strokeWidth={1.9} />
            Plat
          </Button>

          <Button size="sm" onClick={onEdit}>
            Modifier
          </Button>
        </>
      }
    >
      {section.items.length === 0 ? (
        <p className="text-[13px] text-console-note">
          Aucun plat dans cette section.
        </p>
      ) : (
        <ul className="divide-y divide-console-line-pale">
          {section.items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onEditDish(item)}
                className="flex w-full items-start gap-3 rounded-md px-2 py-2.5 text-left transition-colors hover:bg-console-nuage"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-console-encre">
                    {item.name}
                  </span>

                  <span className="block truncate text-[12px] text-console-note">
                    {item.description}
                  </span>
                </span>

                {item.family ? <Badge>{item.family}</Badge> : null}

                <span className="w-[120px] shrink-0 text-right text-[13px] tabular-nums text-console-encre">
                  {item.price === null
                    ? "Sur demande"
                    : formatMoney(item.price, item.currency)}
                </span>

                <span className="w-[92px] shrink-0 text-right">
                  <Badge tone={item.isAvailable ? "vert" : "neutre"}>
                    {item.isAvailable ? "À la carte" : "Retiré"}
                  </Badge>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* Fiche d'édition */

function EditingForm({
  editing,
  sections,
  spaces,
  error,
  isBusy,
  onClose,
  onSaveSection,
  onSaveItem,
}: {
  editing: Editing;
  sections: ConsoleMenuSection[];
  spaces: ConsoleSpace[];
  error: string | null;
  isBusy: boolean;
  onClose: () => void;
  onSaveSection: (
    body: Record<string, unknown>,
    section: ConsoleMenuSection | null
  ) => Promise<ConsoleMenuSection | null>;
  onSaveItem: (
    body: Record<string, unknown>,
    id: string | null,
    label: string
  ) => Promise<ConsoleMenuItem | null>;
}) {
  if (editing.kind === "item" || editing.kind === "item-new") {
    return (
      <ItemForm
        key={editing.kind === "item" ? editing.item.id : `new-${editing.section.id}`}
        item={editing.kind === "item" ? editing.item : null}
        sections={sections}
        preset={editing.kind === "item-new" ? editing.section : null}
        error={error}
        isBusy={isBusy}
        onClose={onClose}
        onSubmit={(body, id) =>
          onSaveItem(body, id, id ? "Plat enregistré" : "Plat créé")
        }
      />
    );
  }

  return (
    <SectionForm
      key={editing.kind === "section" ? editing.section.id : "section-new"}
      section={editing.kind === "section" ? editing.section : null}
      spaces={spaces}
      error={error}
      isBusy={isBusy}
      onClose={onClose}
      onSubmit={(body, section) => onSaveSection(body, section)}
    />
  );
}
