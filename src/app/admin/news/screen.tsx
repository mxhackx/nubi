"use client";

/* -------------------------------------------------------------------------- */
/*                     CONSOLE — ÉCRAN ACTUALITÉS                             */
/* -------------------------------------------------------------------------- */
/*
 * Les articles du blog et les rendez-vous de l'agenda : une seule table,
 * `News` dans la base, `/blog` et `/events/<slug>` sur le site.
 *
 * Quatre lois de la route gouvernent l'écran, et elles sont écrites sur la
 * page plutôt que laissées deviner :
 *
 *   - Une actualité s'adresse par son slug. `PATCH /api/news/<slug>` est la
 *     seule porte d'écriture ; `/api/news/<id>` de l'objet n'existe pas et
 *     répondrait 404. Le geste d'état écrit donc le slug, pas l'identifiant.
 *   - `publishedAt` n'est pas une case : elle se pose à la première
 *     publication et repart à `null` quand l'article la quitte. La fiche ne
 *     l'affiche qu'en lecture.
 *   - Un article n'est lisible sur le site que s'il est `PUBLISHED`. La vue
 *     « Tout écrire » de cette console montre les brouillons — le tableau de
 *     bord en compte, ici on les écrit.
 *   - `DELETE /api/news/<slug>` existe, mais la console ne l'appelle pas : un
 *     article se met en brouillon ou s'archive, il ne se supprime pas.
 *
 * La recherche est locale : la route ne sait ni chercher ni paginer, et une
 * recherche posée sur les lignes déjà lues ne relance aucune lecture.
 */

import { CalendarDays, Plus, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";

import {
  CONSOLE_ROUTES,
  createConsoleRow,
  eventWindow,
  formatDateTime,
  messageFrom,
  patchConsoleRow,
  type ConsoleNews,
  type ConsoleSpace,
  type NewsStatus,
} from "@/lib/admin/console";
import { useConsoleTable } from "@/lib/admin/use-console-table";
import {
  Badge,
  Button,
  Cell,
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
import { NewsForm } from "./forms";

const NEWS = CONSOLE_ROUTES.news;
const SPACES = CONSOLE_ROUTES.spaces;

const VIEWS = [
  { key: "ALL", label: "Tout écrire" },
  { key: "PUBLISHED", label: "En ligne" },
  { key: "DRAFT", label: "Brouillons" },
  { key: "ARCHIVED", label: "Archivés" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

/* Le mot que la console écrit après un geste d'état. `publishedAt` change
   avec lui, et c'est le serveur qui le dit — le rapport ne promet donc que
   ce que la route fait vraiment. */
const STATUS_REPORT: Record<NewsStatus, string> = {
  PUBLISHED: "Article publié",
  DRAFT: "Article remis en brouillon",
  ARCHIVED: "Article archivé",
};

export function NewsScreen() {
  const [view, setView] = useState<ViewKey>("ALL");
  const [term, setTerm] = useState("");

  /* La fiche garde l'article sur lequel elle travaille, et se recolle à la
     liste relue dès que la ligne y est encore : publier depuis la fiche peut
     la faire sortir de la vue courante (un brouillon publié quitte la vue
     « Brouillons »), et la fiche ne doit pas fermer pour si peu. */
  const [editing, setEditing] = useState<ConsoleNews | null>(null);

  const [isWriting, setIsWriting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    rows: articles,
    isLoading,
    loadError,
    report,
    setReport,
    reload,
  } = useConsoleTable<ConsoleNews>(NEWS, { status: view });

  const { rows: spaces } = useConsoleTable<ConsoleSpace>(SPACES);

  const shown = useMemo(() => {
    const needle = term.trim().toLowerCase();

    if (!needle) return articles;

    return articles.filter((article) =>
      [
        article.title,
        article.excerpt ?? "",
        article.category ?? "",
        article.content,
        article.slug,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [articles, term]);

  const current = editing
    ? articles.find((article) => article.id === editing.id) ?? editing
    : null;

  const isBusy = isWriting;

  function openForm(article: ConsoleNews | null) {
    setFormError(null);
    setEditing(article);
  }

  /* Une écriture, création ou modification, se termine de la même façon : la
     liste se relit — l'ordre est rendu par le serveur (`publishedAt` ou
     `createdAt` selon la vue), et un slug changé n'est plus la même ligne —
     pendant que le refus, lui, reste dans la fiche, posée par-dessus le
     bandeau de la liste. */
  async function save(
    body: Record<string, unknown>,
    slug: string | null,
    label: string
  ): Promise<ConsoleNews | null> {
    setIsWriting(true);
    setFormError(null);

    try {
      const article = slug
        ? await patchConsoleRow<ConsoleNews>(NEWS, slug, body)
        : await createConsoleRow<ConsoleNews>(NEWS, body);

      reload();
      setReport({ kind: "ok", text: `${label} · ${article.title}` });

      return article;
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
        title="Actualités"
        note={
          isLoading
            ? "Lecture des articles…"
            : `${shown.length} article${
                shown.length > 1 ? "s" : ""
              } · vue « ${
                VIEWS.find((item) => item.key === view)?.label
              } »`
        }
        actions={
          <>
            <Button onClick={reload} disabled={isLoading}>
              <RefreshCw size={14} strokeWidth={1.8} />
              Actualiser
            </Button>

            <Button variant="primary" onClick={() => openForm(null)}>
              <Plus size={14} strokeWidth={1.9} />
              Nouvelle actualité
            </Button>
          </>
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
            aria-label="Rechercher dans les actualités"
            placeholder="Titre, rubrique, texte…"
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
                ? "Aucun article ne porte ces mots"
                : "Cette vue est vide"
            }
            note={
              view === "DRAFT"
                ? "Aucun brouillon en attente : tout ce qui s'écrit est déjà passé par la publication."
                : "Changez de vue ou videz la recherche."
            }
            action={
              <Button variant="primary" onClick={() => openForm(null)}>
                <Plus size={14} strokeWidth={1.9} />
                Nouvelle actualité
              </Button>
            }
          />
        ) : (
          <Table
            head={["Rendez-vous", "Article", "Rubrique", "Espace", "État", ""]}
            foot={
              <Note>
                Publier écrit la date du serveur ; remettre en brouillon la
                retire. Aucun article ne se supprime ici.
              </Note>
            }
          >
            {shown.map((article) => {
              const dated = eventWindow(
                article.eventStartAt,
                article.eventEndAt
              );

              return (
                <Row
                  key={article.id}
                  active={article.id === editing?.id}
                  onClick={() => openForm(article)}
                >
                  <Cell className="whitespace-nowrap">
                    {dated ? (
                      <span className="flex items-center gap-1.5 text-[12px] font-medium tabular-nums">
                        <CalendarDays
                          size={13}
                          strokeWidth={1.7}
                          className="text-console-note-claire"
                        />

                        {dated}
                      </span>
                    ) : (
                      <Note>
                        {article.publishedAt
                          ? `Publié ${formatDateTime(article.publishedAt)}`
                          : "Sans date"}
                      </Note>
                    )}
                  </Cell>

                  <Cell>
                    <span className="block truncate font-medium">
                      {article.title}
                    </span>

                    <span className="block truncate text-[12px] text-console-note">
                      {article.excerpt ?? article.content}
                    </span>
                  </Cell>

                  <Cell className="whitespace-nowrap">
                    {article.category ?? <Note>—</Note>}
                  </Cell>

                  <Cell className="whitespace-nowrap">
                    {article.space?.name ?? <Note>aucun espace</Note>}
                  </Cell>

                  <Cell className="whitespace-nowrap">
                    <span className="flex items-center gap-1.5">
                      <StatusBadge kind="news" value={article.status} />

                      {article.featured ? (
                        <Badge tone="accent">À la une</Badge>
                      ) : null}
                    </span>
                  </Cell>

                  <Cell className="w-8">
                    <span className="text-[12px] text-console-accent">
                      Ouvrir
                    </span>
                  </Cell>
                </Row>
              );
            })}
          </Table>
        )}
      </Panel>

      <p className="mt-3 text-[12px] leading-5 text-console-note">
        Le site ne montre que les articles publiés : un brouillon ou une
        archive ne sortent pas de cette console, et le tableau de bord en tient
        le compte. Une ligne se retire en la remettant en brouillon ou en
        l&apos;archivant — jamais en la supprimant.
      </p>

      {current ? (
        <NewsForm
          key={current.id}
          news={current}
          spaces={spaces}
          error={formError}
          isBusy={isBusy}
          onClose={() => setEditing(null)}
          onSubmit={(body, article) =>
            save(
              body,
              article ? article.slug : null,
              article ? "Article enregistré" : "Article créé"
            )
          }
          onStatus={(status) =>
            save({ status }, current.slug, STATUS_REPORT[status])
          }
        />
      ) : null}
    </>
  );
}
