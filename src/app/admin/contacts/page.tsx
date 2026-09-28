"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Archive,
  ArchiveRestore,
  CheckCheck,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import {
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  AdminButton,
  Field,
  IconButton,
  Select,
} from "@/app/admin/components/admin-fields";
import {
  Chip,
  ConfirmDialog,
  EmptyState,
  Modal,
  Notice,
  PageHeader,
  StatGroup,
  useFlash,
} from "@/app/admin/components/admin-ui";

/* ============================================================
   TYPES — moulés sur le modèle Contact (prisma/schema.prisma)
   et sur ce que renvoient réellement /api/contact et
   /api/contact/[id].
============================================================ */

const CONTACT_STATUSES = [
  "NEW",
  "READ",
  "REPLIED",
  "ARCHIVED",
] as const;

type ContactStatus = (typeof CONTACT_STATUSES)[number];

type ContactRow = {
  id: string;
  name: string;
  email: string;
  /* Le schéma impose phone ; le dashboard, lui, l'a déjà renvoyé
     absent. On le traite donc comme nullable. */
  phone: string | null;
  message: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type ContactsPayload = { contacts?: ContactRow[] };
type ContactPayload = { contact?: ContactRow };

type StatusStyle = {
  label: string;
  dot: string;
  chip: "neutral" | "gold" | "muted" | "danger";
};

const statusStyles: Record<string, StatusStyle> = {
  NEW: {
    label: "Nouveau",
    dot: "bg-or",
    chip: "gold",
  },
  READ: {
    label: "Lu",
    dot: "bg-vert",
    chip: "neutral",
  },
  REPLIED: {
    label: "Répondu",
    dot: "bg-[#3A8B52]",
    chip: "neutral",
  },
  ARCHIVED: {
    label: "Archivé",
    dot: "bg-black/20",
    chip: "muted",
  },
};

const unknownStyle: StatusStyle = {
  label: "Statut inconnu",
  dot: "bg-black/20",
  chip: "muted",
};

function styleOf(status: string): StatusStyle {
  return statusStyles[status] ?? unknownStyle;
}

/* Une valeur d'enum que la route n'enverrait pas aujourd'hui reste
   affichable : on la montre, on ne la force pas dans le sélecteur. */
function isKnownStatus(status: string): status is ContactStatus {
  return (CONTACT_STATUSES as readonly string[]).includes(status);
}

function isUnread(contact: ContactRow) {
  return contact.status === "NEW";
}

/* Les pastilles de filtre : exactement les statuts que la route accepte. */
const statusFilters: Array<{
  value: "all" | ContactStatus;
  label: string;
}> = [
  { value: "all", label: "Toute la boîte" },
  { value: "NEW", label: "Nouveaux" },
  { value: "READ", label: "Lus" },
  { value: "REPLIED", label: "Répondus" },
  { value: "ARCHIVED", label: "Archivés" },
];

/* ============================================================
   HELPERS DE RENDU
============================================================ */

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/* Aucun objet n'est stocké : le Contact ne porte que nom, email,
   téléphone et message. La première ligne non vide sert d'objet. */
function subjectOf(contact: ContactRow) {
  const line = (contact.message ?? "")
    .split(/\r?\n/)
    .find((candidate) => candidate.trim() !== "");

  return line?.trim() ?? "";
}

function displayName(contact: ContactRow) {
  return contact.name?.trim() || "Nom non indiqué";
}

function displayEmail(contact: ContactRow) {
  return contact.email?.trim() ?? "";
}

function displayPhone(contact: ContactRow) {
  return contact.phone?.trim() ?? "";
}

function toDate(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateTime(value: string | null | undefined) {
  const date = toDate(value);

  if (!date) {
    return "Date non enregistrée";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function listDate(value: string | null | undefined) {
  const date = toDate(value);

  if (!date) {
    return "—";
  }

  if (date.toDateString() === new Date().toDateString()) {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  const sameYear =
    date.getFullYear() === new Date().getFullYear();

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  })
    .format(date)
    .replace(".", "");
}

function formatRelative(value: string | null | undefined) {
  const date = toDate(value);

  if (!date) {
    return null;
  }

  const minutes = Math.floor(
    (Date.now() - date.getTime()) / 60000
  );

  if (minutes < 1) {
    return "à l'instant";
  }

  if (minutes < 60) {
    return `il y a ${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `il y a ${hours} h`;
  }

  const days = Math.floor(hours / 24);

  if (days < 30) {
    return `il y a ${days} j`;
  }

  return null;
}

function replyHref(contact: ContactRow) {
  const to = displayEmail(contact);
  const subject = `Re: ${subjectOf(contact) || "Votre message à NUBI"}`;
  const body = `Bonjour ${displayName(contact)},\n\n\n—\n\n${contact.message ?? ""}\n`;

  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [inbox, setInbox] = useState<ContactRow[]>([]);

  const [statusFilter, setStatusFilter] = useState<
    "all" | ContactStatus
  >("all");
  const [query, setQuery] = useState("");

  /* L'effet de chargement ne pose aucun état de façon synchrone : le
     squelette tient à `loaded`, les états se déclarent dans les
     gestionnaires et dans les callbacks de la promesse. */
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [selected, setSelected] = useState<ContactRow | null>(null);
  const [confirm, setConfirm] = useState<ContactRow | null>(null);
  const [confirming, setConfirming] = useState(false);

  const flash = useFlash();
  const loading = !loaded;

  /* ----------------------------------------------------------
      CHARGEMENT
  ----------------------------------------------------------
     GET /api/contact n'honore qu'un paramètre, `status` : le lu /
     non lu et l'archivage passent tous deux par ce statut, il n'existe
     pas de marqueur `read` ou `archived` séparé. On lance deux appels —
     la liste filtrée par le serveur et la boîte entière — pour que les
     compteurs décrivent tout le courrier même quand un filtre est posé. */
  const load = useCallback(() => {
    const path =
      statusFilter === "all"
        ? "/api/contact"
        : `/api/contact?status=${statusFilter}`;

    const rowsRequest = adminFetch<ContactsPayload>(path);

    const inboxRequest =
      statusFilter === "all"
        ? null
        : adminFetch<ContactsPayload>("/api/contact");

    return Promise.all([rowsRequest, inboxRequest])
      .then(([filtered, whole]) => {
        const rows = filtered.contacts ?? [];
        const full = whole?.contacts ?? rows;

        setLoadError(null);
        setContacts(rows);
        setInbox(full);

        /* La sélection suit les lignes chargées : un message qui
           quitte le filtre en cours referme la fenêtre. */
        setSelected((current) => {
          if (!current) {
            return null;
          }

          return rows.find((row) => row.id === current.id) ?? null;
        });
      })
      .catch((error) => setLoadError(errorMessage(error)))
      .finally(() => {
        setLoaded(true);
        setRefreshing(false);
      });
  }, [statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  function refresh() {
    setRefreshing(true);
    void load();
  }

  function filterByStatus(status: "all" | ContactStatus) {
    setLoaded(false);
    setStatusFilter(status);
  }

  /* ----------------------------------------------------------
      MUTATIONS
  ---------------------------------------------------------- */

  /* PATCH /api/contact/[id] accepte aussi name, email, phone et message :
     ces champs décrivent la demande du visiteur, la boîte en reste la
     copie — on n'y envoie donc que le statut. Pour un statut, la route
     n'admet que les quatre valeurs de l'enum ContactStatus. */
  async function patchContact(
    contact: ContactRow,
    body: Record<string, unknown>,
    successText: string
  ) {
    setBusyId(contact.id);

    try {
      const payload = await adminFetch<ContactPayload>(
        `/api/contact/${contact.id}`,
        { method: "PATCH", body }
      );

      setSelected((current) =>
        current?.id === contact.id && payload.contact
          ? { ...current, ...payload.contact }
          : current
      );

      await load();
      flash.setSuccess(successText);
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  function patchStatus(
    contact: ContactRow,
    status: ContactStatus,
    successText: string
  ) {
    return patchContact(contact, { status }, successText);
  }

  /* Seul /api/contact/[id] supprime : la route collecte n'expose que
     GET et POST (le POST du formulaire public). */
  async function deleteContact(contact: ContactRow) {
    setConfirming(true);

    try {
      await adminFetch(`/api/contact/${contact.id}`, {
        method: "DELETE",
      });

      flash.setSuccess(
        `Message de ${displayName(contact)} supprimé.`
      );

      setConfirm(null);
      setSelected(null);
      await load();
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setConfirming(false);
    }
  }

  /* ----------------------------------------------------------
      RECHERCHE
  ----------------------------------------------------------
     La route ne sait filtrer que par statut : la recherche de texte
     porte sur nom, email et objet (première ligne) entièrement côté
     client, sur les lignes déjà chargées. */
  const visible = useMemo(() => {
    const needle = normalize(query);

    if (!needle) {
      return contacts;
    }

    return contacts.filter((contact) =>
      [contact.name, contact.email, subjectOf(contact)]
        .map((value) => normalize(value ?? ""))
        .some((value) => value.includes(needle))
    );
  }, [contacts, query]);

  const counts = useMemo(() => {
    const base: Record<"all" | ContactStatus, number> = {
      all: inbox.length,
      NEW: 0,
      READ: 0,
      REPLIED: 0,
      ARCHIVED: 0,
    };

    for (const contact of inbox) {
      if (
        contact.status === "NEW" ||
        contact.status === "READ" ||
        contact.status === "REPLIED" ||
        contact.status === "ARCHIVED"
      ) {
        base[contact.status] += 1;
      }
    }

    return base;
  }, [inbox]);

  const handled = counts.READ + counts.REPLIED;

  /* ----------------------------------------------------------
      RENDU
  ---------------------------------------------------------- */

  if (loading) {
    return <ContactsSkeleton />;
  }

  if (loadError) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto flex min-h-[50vh] w-full max-w-[720px] flex-col items-center justify-center text-center">
          <h1 className="text-[22px] font-semibold tracking-[-0.03em]">
            La boîte de réception n’a pas pu être chargée
          </h1>

          <div className="mt-4 w-full">
            <Notice tone="error">{loadError}</Notice>
          </div>

          <button
            type="button"
            onClick={refresh}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-noir px-5 text-[11px] font-semibold text-ivoire"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1500px]">
        <PageHeader
          eyebrow={
            <>
              <MessageSquare
                size={13}
                strokeWidth={1.7}
              />

              <span>Administration</span>

              <span>/</span>

              <span>Contacts</span>
            </>
          }
          title="Messages reçus"
          description="Tout ce que le formulaire de contact a fait parvenir à NUBI. Un message se lit, se marque répondu, s'archive ou se supprime — la réponse elle-même s'écrit dehors, à l'adresse de l'expéditeur."
          actions={
            <AdminButton
              variant="outline"
              onClick={refresh}
            >
              <RefreshCw
                size={15}
                className={
                  refreshing || loading ? "animate-spin" : ""
                }
              />
              Actualiser
            </AdminButton>
          }
        />

        <StatGroup
          items={[
            {
              label: "Nouveaux",
              value: counts.NEW,
              detail: "à ouvrir",
            },
            {
              label: "Traités",
              value: handled,
              detail: `${counts.READ} lus · ${counts.REPLIED} répondus`,
            },
            {
              label: "Archivés",
              value: counts.ARCHIVED,
              detail: "hors de la boîte courante",
            },
            {
              label: "Total",
              value: counts.all,
              detail: "messages enregistrés",
            },
          ]}
        />

        {/* ------------------------------------------------------
            OUTILS
        ------------------------------------------------------ */}

        <div className="flex flex-col gap-3 border-b border-black/[0.07] py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto">
            {statusFilters.map((filter) => (
              <StatusPill
                key={filter.value}
                active={statusFilter === filter.value}
                onClick={() => filterByStatus(filter.value)}
                label={filter.label}
                count={counts[filter.value]}
              />
            ))}
          </div>

          <div className="relative w-full lg:max-w-[340px]">
            <Search
              size={16}
              strokeWidth={1.7}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/30"
            />

            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un nom, un email…"
              className="h-10 w-full rounded-full border border-black/[0.08] bg-white pl-10 pr-10 text-[12px] outline-none transition placeholder:text-black/30 focus:border-black/20"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black/30 transition hover:text-black/60"
              >
                <X size={15} strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>

        {flash.flash && (
          <div className="mt-5">
            <Notice
              tone={flash.flash.tone}
              onDismiss={flash.clear}
            >
              {flash.flash.text}
            </Notice>
          </div>
        )}

        {/* ------------------------------------------------------
            LISTE
        ------------------------------------------------------ */}

        {inbox.length === 0 ? (
          <div className="mt-7 rounded-[18px] border border-black/[0.07] bg-white">
            <EmptyState
              icon={Inbox}
              title="Aucun message pour le moment"
              text="Le formulaire de contact n'a encore rien fait parvenir à NUBI. Chaque envoi arrive ici, en haut de la liste, et reste la copie unique de la demande."
              action={
                <AdminButton
                  variant="outline"
                  size="sm"
                  onClick={refresh}
                >
                  <RefreshCw
                    size={14}
                    className={
                      refreshing || loading
                        ? "animate-spin"
                        : ""
                    }
                  />
                  Vérifier à nouveau
                </AdminButton>
              }
            />
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-7 rounded-[18px] border border-black/[0.07] bg-white">
            <EmptyState
              icon={Search}
              title="Rien ne correspond"
              text={
                query
                  ? "Aucun message de ce filtre ne porte la recherche en cours. Le nom, l'email et la première ligne du message sont comparés."
                  : "Ce statut est vide pour l'instant. Changez de filtre pour retrouver les autres messages."
              }
              action={
                <AdminButton
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    filterByStatus("all");
                  }}
                >
                  Tout afficher
                </AdminButton>
              }
            />
          </div>
        ) : (
          <div className="mt-7 overflow-hidden rounded-[18px] border border-black/[0.07] bg-white">
            <div className="divide-y divide-black/[0.06]">
              {visible.map((contact) => (
                <InboxRow
                  key={contact.id}
                  contact={contact}
                  busy={busyId === contact.id}
                  onOpen={() => setSelected(contact)}
                  onToggleRead={() =>
                    void patchStatus(
                      contact,
                      isUnread(contact) ? "READ" : "NEW",
                      isUnread(contact)
                        ? `« ${displayName(contact)} » marqué lu.`
                        : `« ${displayName(contact)} » remis parmi les nouveaux.`
                    )
                  }
                  onArchive={() =>
                    void patchStatus(
                      contact,
                      contact.status === "ARCHIVED"
                        ? "READ"
                        : "ARCHIVED",
                      contact.status === "ARCHIVED"
                        ? `« ${displayName(contact)} » est de nouveau dans la boîte.`
                        : `« ${displayName(contact)} » est archivé.`
                    )
                  }
                  onDelete={() => setConfirm(contact)}
                />
              ))}
            </div>

            <div className="flex flex-col gap-1 border-t border-black/[0.06] px-6 py-4 text-[11px] text-black/35 sm:flex-row sm:items-center sm:justify-between">
              <p>
                {visible.length}
                {visible.length > 1
                  ? " messages affichés"
                  : " message affiché"}
                {statusFilter !== "all" &&
                  " · filtre de statut appliqué par la route"}
              </p>

              <p>
                {counts.NEW} à lire sur {counts.all}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------
          MESSAGE
      ------------------------------------------------------ */}

      {selected && (
        <MessageModal
          contact={selected}
          busy={busyId === selected.id}
          onClose={() => setSelected(null)}
          onPatch={(body, successText) =>
            void patchContact(selected, body, successText)
          }
          onDelete={() => setConfirm(selected)}
        />
      )}

      <ConfirmDialog
        open={confirm !== null}
        title="Supprimer ce message"
        description="Le message et ses coordonnées disparaîtront définitivement de la boîte de réception."
        confirmLabel="Supprimer le message"
        details={
          confirm ? (
            <Notice tone="error">
              La route de suppression ne connaît pas de corbeille :
              «&nbsp;{displayName(confirm)}
              &nbsp;» envoyé le{" "}
              {formatDateTime(confirm.createdAt)} ne sera pas
              récupérable. Pour le sortir de la boîte sans le perdre,
              archivez-le à la place.
            </Notice>
          ) : null
        }
        busy={confirming}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm) {
            void deleteContact(confirm);
          }
        }}
      />
    </div>
  );
}

/* ============================================================
   LIGNE DE BOÎTE
============================================================ */

function InboxRow({
  contact,
  busy,
  onOpen,
  onToggleRead,
  onArchive,
  onDelete,
}: {
  contact: ContactRow;
  busy: boolean;
  onOpen: () => void;
  onToggleRead: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const unread = isUnread(contact);
  const archived = contact.status === "ARCHIVED";
  const style = styleOf(contact.status);

  const email = displayEmail(contact);
  const phone = displayPhone(contact);
  const subject = subjectOf(contact);
  const relative = formatRelative(contact.createdAt);

  return (
    <article
      className={`group flex items-start gap-4 px-5 py-5 transition sm:px-6 ${
        unread ? "bg-or/[0.05]" : "hover:bg-black/[0.012]"
      }`}
    >
      {/* Non lu : pastille d'or, allumée seulement sur NEW. */}
      <span
        aria-hidden
        className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${
          unread ? "bg-or" : "bg-black/[0.12]"
        }`}
      />

      <button
        type="button"
        onClick={onOpen}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex flex-wrap items-baseline gap-2">
          <span
            className={`text-[13px] tracking-[-0.01em] ${
              unread
                ? "font-semibold text-noir"
                : "font-medium text-black/65"
            }`}
          >
            {displayName(contact)}
          </span>

          <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-black/35">
            {style.label}
          </span>

          {archived && (
            <span className="text-[9px] uppercase tracking-[0.25em] text-black/25">
              hors boîte
            </span>
          )}
        </div>

        <p className="mt-1.5 truncate text-[11px] text-black/40">
          {email || "Email non indiqué"}
          {phone && ` · ${phone}`}
        </p>

        <p
          className={`mt-2 line-clamp-2 max-w-3xl text-[12px] leading-5 ${
            unread
              ? "text-black/60"
              : "text-black/40"
          }`}
        >
          {subject || "Message sans texte."}
        </p>
      </button>

      <div className="flex shrink-0 flex-col items-end gap-3">
        <span className="whitespace-nowrap text-[10px] text-black/30">
          {listDate(contact.createdAt)}
          {relative && (
            <span className="hidden sm:inline">
              {" "}
              · {relative}
            </span>
          )}
        </span>

        <div className="flex items-center gap-1.5">
          {busy && (
            <Loader2
              size={13}
              className="animate-spin text-black/25"
            />
          )}

          <IconButton
            label={
              unread
                ? "Marquer comme lu"
                : "Remarquer comme non lu"
            }
            disabled={busy}
            onClick={onToggleRead}
          >
            {unread ? (
              <CheckCheck size={14} strokeWidth={1.7} />
            ) : (
              <Undo2 size={14} strokeWidth={1.7} />
            )}
          </IconButton>

          <IconButton
            label={
              archived
                ? "Sortir des archives"
                : "Archiver ce message"
            }
            disabled={busy}
            onClick={onArchive}
          >
            {archived ? (
              <ArchiveRestore size={14} strokeWidth={1.7} />
            ) : (
              <Archive size={14} strokeWidth={1.7} />
            )}
          </IconButton>

          <IconButton
            label="Supprimer ce message"
            tone="danger"
            disabled={busy}
            onClick={onDelete}
          >
            <Trash2 size={14} strokeWidth={1.7} />
          </IconButton>

          <IconButton
            label="Ouvrir le message"
            tone="gold"
            onClick={onOpen}
          >
            <MessageSquare size={14} strokeWidth={1.7} />
          </IconButton>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   FENÊTRE MESSAGE
============================================================ */

function MessageModal({
  contact,
  busy,
  onClose,
  onPatch,
  onDelete,
}: {
  contact: ContactRow;
  busy: boolean;
  onClose: () => void;
  onPatch: (body: Record<string, unknown>, successText: string) => void;
  onDelete: () => void;
}) {
  const unread = isUnread(contact);
  const archived = contact.status === "ARCHIVED";
  const style = styleOf(contact.status);

  const email = displayEmail(contact);
  const phone = displayPhone(contact);
  const subject = subjectOf(contact);

  const changed =
    !!contact.updatedAt &&
    !!contact.createdAt &&
    contact.updatedAt !== contact.createdAt;

  return (
    <Modal
      open
      width="max-w-[680px]"
      title={displayName(contact)}
      description={
        subject || "Message sans objet enregistré"
      }
      onClose={onClose}
      footer={
        <>
          {email && (
            <a
              href={replyHref(contact)}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-semibold text-black/65 transition hover:border-black/20 hover:text-black"
            >
              <Mail size={14} strokeWidth={1.7} />
              Répondre par email
            </a>
          )}

          <AdminButton
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() =>
              onPatch(
                { status: unread ? "READ" : "NEW" },
                unread
                  ? `« ${displayName(contact)} » marqué lu.`
                  : `« ${displayName(contact)} » remis parmi les nouveaux.`
              )
            }
          >
            {unread ? (
              <CheckCheck size={14} strokeWidth={1.7} />
            ) : (
              <Undo2 size={14} strokeWidth={1.7} />
            )}
            {unread ? "Marquer lu" : "Marquer non lu"}
          </AdminButton>

          <AdminButton
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() =>
              onPatch(
                { status: archived ? "READ" : "ARCHIVED" },
                archived
                  ? `« ${displayName(contact)} » est de nouveau dans la boîte.`
                  : `« ${displayName(contact)} » est archivé.`
              )
            }
          >
            {archived ? (
              <ArchiveRestore size={14} strokeWidth={1.7} />
            ) : (
              <Archive size={14} strokeWidth={1.7} />
            )}
            {archived ? "Désarchiver" : "Archiver"}
          </AdminButton>

          <AdminButton
            variant="danger"
            size="sm"
            disabled={busy}
            onClick={onDelete}
          >
            <Trash2 size={14} strokeWidth={1.7} />
            Supprimer
          </AdminButton>
        </>
      }
    >
      <div className="space-y-7">
        {/* --------------------------------------------------
            STATUT
        -------------------------------------------------- */}

        <div className="flex flex-wrap items-center gap-2">
          <Chip tone={style.chip}>
            <span
              className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
            />
            {style.label}
          </Chip>

          <span className="text-[11px] text-black/40">
            Reçu le {formatDateTime(contact.createdAt)}
          </span>
        </div>

        <Field
          label="Statut"
          htmlFor="contact-status"
          hint="Nouveau, lu, répondu ou archivé"
        >
          {/* Une valeur hors enum (statut inconnu) ne peut pas être
              choisie : elle reste affichée en pastille, mais la liste ne
              propose que les quatre statuts que la route accepte. */}
          <Select
            id="contact-status"
            value={
              isKnownStatus(contact.status)
                ? contact.status
                : ""
            }
            disabled={busy}
            onChange={(event) => {
              const next = event.target.value as
                | ContactStatus
                | "";

              if (!next || next === contact.status) {
                return;
              }

              onPatch(
                { status: next },
                `« ${displayName(contact)} » — ${styleOf(next).label.toLowerCase()}.`
              );
            }}
          >
            {!isKnownStatus(contact.status) && (
              <option value="" disabled>
                {style.label}
              </option>
            )}

            {CONTACT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {styleOf(status).label}
              </option>
            ))}
          </Select>
        </Field>

        {/* --------------------------------------------------
            MESSAGE
        -------------------------------------------------- */}

        <div>
          <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.25em] text-black/35">
            Le message
          </p>

          <div className="rounded-[14px] border border-black/[0.07] bg-white px-5 py-5">
            <p className="whitespace-pre-line text-[13px] leading-7 text-black/70">
              {contact.message?.trim() ||
                "Ce message est arrivé sans texte."}
            </p>
          </div>
        </div>

        {/* --------------------------------------------------
            COORDONNÉES
        -------------------------------------------------- */}

        <div>
          <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.25em] text-black/35">
            Coordonnées
          </p>

          <div className="grid gap-px overflow-hidden rounded-[14px] border border-black/[0.07] bg-black/[0.06] sm:grid-cols-2">
            <DetailCell
              icon={Mail}
              label="Email"
              value={email}
              href={email ? `mailto:${email}` : undefined}
            />

            <DetailCell
              icon={Phone}
              label="Téléphone"
              value={phone}
              href={
                phone
                  ? `tel:${phone.replace(/\s/g, "")}`
                  : undefined
              }
            />

            <DetailCell
              label="Nom affiché"
              value={contact.name?.trim() ?? ""}
            />

            <DetailCell
              label="Première ligne"
              value={subject}
            />
          </div>
        </div>

        {/* --------------------------------------------------
            MÉTADONNÉES
        -------------------------------------------------- */}

        <div>
          <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.25em] text-black/35">
            Métadonnées
          </p>

          <div className="space-y-1.5 text-[11px] text-black/45">
            <p>
              Identifiant&nbsp;:{" "}
              <span className="text-black/60">
                {contact.id || "—"}
              </span>
            </p>

            <p>
              Enregistré le&nbsp;:{" "}
              <span className="text-black/60">
                {formatDateTime(contact.createdAt)}
              </span>
            </p>

            {changed && (
              <p>
                Modifié le&nbsp;:{" "}
                <span className="text-black/60">
                  {formatDateTime(contact.updatedAt)}
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function DetailCell({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon?: typeof Mail;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="bg-white px-5 py-4">
      <p className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.25em] text-black/30">
        {Icon && (
          <Icon size={11} strokeWidth={1.7} />
        )}

        {label}
      </p>

      {value ? (
        href ? (
          <a
            href={href}
            className="mt-2 block break-words text-[12px] font-medium text-black/70 transition hover:text-[#A27820]"
          >
            {value}
          </a>
        ) : (
          <p className="mt-2 break-words text-[12px] font-medium text-black/70">
            {value}
          </p>
        )
      ) : (
        <p className="mt-2 text-[12px] text-black/30">
          Non renseigné
        </p>
      )}
    </div>
  );
}

/* ============================================================
   PASTILLE DE STATUT
============================================================ */

function StatusPill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[11px] font-semibold transition ${
        active
          ? "bg-noir text-ivoire"
          : "border border-black/[0.08] bg-white text-black/55 hover:border-black/15 hover:text-black"
      }`}
    >
      {label}

      <span className={active ? "text-ivoire/45" : "text-black/30"}>
        {count}
      </span>
    </button>
  );
}

/* ============================================================
   SQUELETTE
============================================================ */

function ContactsSkeleton() {
  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1500px] animate-pulse">
        <div className="h-3 w-28 rounded bg-black/[0.06]" />

        <div className="mt-4 h-10 w-72 rounded bg-black/[0.07]" />

        <div className="mt-3 h-3 w-96 rounded bg-black/[0.05]" />

        <div className="mt-11 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-[92px] rounded-[14px] bg-white"
            />
          ))}
        </div>

        <div className="mt-7 space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-[104px] rounded-[18px] bg-white"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
