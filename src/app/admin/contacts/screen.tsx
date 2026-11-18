"use client";

/*                        CONSOLE — ÉCRAN CONTACTS                            */

import { Mail, Phone, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";

import {
  CONSOLE_ROUTES,
  formatDateTime,
  type ConsoleContact,
} from "@/lib/admin/console";
import { useConsoleTable } from "@/lib/admin/use-console-table";
import type { ReservationReport } from "@/lib/admin/use-reservation-list";
import {
  Button,
  Cell,
  Definition,
  Drawer,
  EmptyState,
  ErrorNote,
  Input,
  Note,
  PageHeader,
  Panel,
  ReportStrip,
  Row,
  Skeleton,
  StatusBadge,
  Table,
} from "../ui";

const CONTACTS = CONSOLE_ROUTES.contacts;

const VIEWS = [
  { key: "NEW", label: "Nouveaux" },
  { key: "READ", label: "Lus" },
  { key: "REPLIED", label: "Répondus" },
  { key: "ARCHIVED", label: "Archivés" },
  { key: "", label: "Toute la boîte" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const NEXT_STEPS: {
  status: ConsoleContact["status"];
  label: string;
  variant: "primary" | "secondary";
}[] = [
  { status: "READ", label: "Marquer lu", variant: "secondary" },
  { status: "REPLIED", label: "Marquer répondu", variant: "primary" },
  { status: "ARCHIVED", label: "Archiver", variant: "secondary" },
];

/* Écran */

export function ContactsScreen() {
  const [view, setView] = useState<ViewKey>("NEW");
  const [term, setTerm] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { rows, isLoading, loadError, busyId, report, reload, patch } =
    useConsoleTable<ConsoleContact>(CONTACTS, { status: view || undefined });

  const shown = useMemo(() => {
    const needle = term.trim().toLowerCase();

    if (!needle) return rows;

    return rows.filter((contact) =>
      [contact.name, contact.email, contact.phone, contact.message]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [rows, term]);

  const selected = rows.find((row) => row.id === selectedId) ?? null;

  const isBusy = busyId !== null;

  return (
    <>
      <PageHeader
        title="Contacts"
        note={
          isLoading
            ? "Lecture de la messagerie…"
            : `${shown.length} message${
                shown.length > 1 ? "s" : ""
              } affiché${shown.length > 1 ? "s" : ""}`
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
              key={item.label}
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
            aria-label="Rechercher dans les messages"
            placeholder="Nom, e-mail, texte…"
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
                ? "Aucun message ne porte ces mots"
                : "Rien dans cette corbeille"
            }
            note={
              term
                ? "Videz la recherche, ou changez d'état : le message est peut-être déjà rangé."
                : "Les messages du formulaire de contact arrivent ici."
            }
          />
        ) : (
          <Table
            head={["Reçu", "De", "Message", "État", ""]}
            foot={
              <Note>
                Un message se range à la main : la console ne marque rien
                comme lu.
              </Note>
            }
          >
            {shown.map((contact) => (
              <Row
                key={contact.id}
                active={contact.id === selectedId}
                onClick={() => setSelectedId(contact.id)}
              >
                <Cell className="whitespace-nowrap">
                  <span className="block font-medium tabular-nums">
                    {formatDateTime(contact.createdAt)}
                  </span>
                </Cell>

                <Cell className="whitespace-nowrap">
                  <span className="block truncate font-medium">
                    {contact.name}
                  </span>

                  <span className="block truncate text-[12px] text-console-note">
                    {contact.phone || contact.email}
                  </span>
                </Cell>

                <Cell>
                  <span className="block truncate">{contact.message}</span>
                </Cell>

                <Cell className="whitespace-nowrap">
                  <StatusBadge kind="contact" value={contact.status} />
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
        <ContactDrawer
          key={selected.id}
          contact={selected}
          report={report}
          isBusy={isBusy}
          onClose={() => setSelectedId(null)}
          onStatus={(status) =>
            patch(
              selected.id,
              { status },
              `Message ${status.toLowerCase()}`
            )
          }
        />
      ) : null}
    </>
  );
}

/* Fiche latérale */

function ContactDrawer({
  contact,
  report,
  isBusy,
  onClose,
  onStatus,
}: {
  contact: ConsoleContact;

  report: ReservationReport;
  isBusy: boolean;
  onClose: () => void;
  onStatus: (
    status: ConsoleContact["status"]
  ) => Promise<ConsoleContact | null>;
}) {
  return (
    <Drawer
      open
      title={contact.name}
      note={`Reçu le ${formatDateTime(contact.createdAt)}`}
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center gap-2">
          {NEXT_STEPS.filter((step) => step.status !== contact.status).map(
            (step) => (
              <Button
                key={step.status}
                variant={step.variant}
                size="sm"
                disabled={isBusy}
                onClick={() => onStatus(step.status)}
              >
                {step.label}
              </Button>
            )
          )}

          {contact.status !== "NEW" ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onClick={() => onStatus("NEW")}
            >
              Revenir à nouveau
            </Button>
          ) : null}
        </div>
      }
    >
      <div className="space-y-4">
        <ErrorNote>{report?.kind === "err" ? report.text : null}</ErrorNote>

        <Definition
          items={[
            { label: "Nom", value: contact.name },
            {
              label: "E-mail",
              value: (
                <a
                  href={`mailto:${contact.email}?subject=NUBI%20—%20votre%20message`}
                  className="text-console-accent hover:underline"
                >
                  {contact.email}
                </a>
              ),
            },
            {
              label: "Téléphone",
              value: contact.phone ? (
                <a
                  href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
                  className="text-console-accent hover:underline"
                >
                  {contact.phone}
                </a>
              ) : (
                <Note>non renseigné</Note>
              ),
            },
            {
              label: "État",
              value: <StatusBadge kind="contact" value={contact.status} />,
            },
            { label: "Dernière écriture", value: formatDateTime(contact.updatedAt) },
          ]}
        />

        <section>
          <p className="mb-1.5 text-[12px] font-medium text-console-note">
            Message
          </p>

          <div className="rounded-lg border border-console-line bg-console-fond px-4 py-3">
            <p className="whitespace-pre-line text-[13px] leading-6 text-console-encre">
              {contact.message}
            </p>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-2 text-[12px] text-console-note">
          <Mail size={14} strokeWidth={1.7} />

          <span>
            La réponse part de la session de la personne assise ici : la
            console n&apos;envoie rien elle-même.
          </span>

          <Phone size={14} strokeWidth={1.7} />

          <span>Le lien téléphone ouvre le composeur du poste.</span>
        </div>
      </div>
    </Drawer>
  );
}
