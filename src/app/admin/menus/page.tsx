"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import {
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  AdminButton,
  IconButton,
} from "@/app/admin/components/admin-fields";
import {
  Chip,
  ConfirmDialog,
  EmptyState,
  Notice,
  PageHeader,
  StatGroup,
  useFlash,
} from "@/app/admin/components/admin-ui";
import { Thumbnail } from "@/app/admin/components/media-field";
import { ItemDialog } from "./item-dialog";
import { SectionDialog } from "./section-dialog";
import {
  MenuItemRow,
  MenuSectionRow,
  SpaceRow,
  familyOptions,
  formatOnlinePrice,
  itemMatchesQuery,
} from "./menu-shared";

type SectionsPayload = { sections: MenuSectionRow[] };
type SpacesPayload = { spaces: SpaceRow[] };

export default function AdminMenusPage() {
  const [spaces, setSpaces] = useState<SpaceRow[]>([]);
  const [sections, setSections] = useState<MenuSectionRow[]>([]);

  const [spaceFilter, setSpaceFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedSectionId, setSelectedSectionId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [sectionDialog, setSectionDialog] = useState<{
    open: boolean;
    section: MenuSectionRow | null;
  }>({ open: false, section: null });

  const [itemDialog, setItemDialog] = useState<{
    open: boolean;
    item: MenuItemRow | null;
  }>({ open: false, item: null });

  const [confirm, setConfirm] = useState<
    | {
        kind: "section";
        section: MenuSectionRow;
      }
    | {
        kind: "item";
        item: MenuItemRow;
      }
    | null
  >(null);

  const [confirming, setConfirming] = useState(false);

  const flash = useFlash();

  /* ----------------------------------------------------------
      CHARGEMENT
  ---------------------------------------------------------- */

  const loadSections = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setLoadError(null);

      try {
        const path =
          spaceFilter === "all"
            ? "/api/menu/sections"
            : `/api/menu/sections?spaceId=${spaceFilter}`;

        const payload = await adminFetch<SectionsPayload>(path);

        setSections(payload.sections ?? []);
      } catch (error) {
        setLoadError(errorMessage(error));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [spaceFilter]
  );

  useEffect(() => {
    adminFetch<SpacesPayload>("/api/spaces")
      .then((payload) => setSpaces(payload.spaces ?? []))
      .catch(() => setSpaces([]));
  }, []);

  useEffect(() => {
    void loadSections("initial");
  }, [loadSections]);

  /* La sélection suit les sections chargées. */
  useEffect(() => {
    if (sections.length === 0) {
      setSelectedSectionId(null);
      return;
    }

    setSelectedSectionId((current) =>
      current && sections.some((row) => row.id === current)
        ? current
        : sections[0].id
    );
  }, [sections]);

  const selectedSection =
    sections.find((row) => row.id === selectedSectionId) ??
    null;

  const visibleItems = selectedSection
    ? selectedSection.items.filter((item) =>
        itemMatchesQuery(item, query)
      )
    : [];

  const allItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections]
  );

  const otherMatches = useMemo(() => {
    if (!query.trim()) {
      return [];
    }

    return sections
      .filter((section) => section.id !== selectedSectionId)
      .map((section) => ({
        section,
        count: section.items.filter((item) =>
          itemMatchesQuery(item, query)
        ).length,
      }))
      .filter((entry) => entry.count > 0);
  }, [query, sections, selectedSectionId]);

  /* ----------------------------------------------------------
      MUTATIONS
  ---------------------------------------------------------- */

  async function patchSection(
    id: string,
    body: Record<string, unknown>,
    successText: string
  ) {
    setBusyId(`section-${id}`);

    try {
      await adminFetch(`/api/menu/sections/${id}`, {
        method: "PATCH",
        body,
      });

      await loadSections("refresh");
      flash.setSuccess(successText);
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  async function patchItem(
    id: string,
    body: Record<string, unknown>,
    successText: string
  ) {
    setBusyId(`item-${id}`);

    try {
      await adminFetch(`/api/menu/items/${id}`, {
        method: "PATCH",
        body,
      });

      await loadSections("refresh");
      flash.setSuccess(successText);
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  /* Échange la place de deux lignes voisines. Positions égales :
     on renumérote avec les indices, comme le fait la seed. */
  async function reorder(
    kind: "section" | "item",
    list: { id: string; position: number }[],
    id: string,
    direction: -1 | 1
  ) {
    const index = list.findIndex((row) => row.id === id);
    const target = index + direction;

    if (index < 0 || target < 0 || target >= list.length) {
      return;
    }

    const current = list[index];
    const neighbour = list[target];

    const equalPositions =
      current.position === neighbour.position;

    const route = (rowId: string) =>
      kind === "section"
        ? `/api/menu/sections/${rowId}`
        : `/api/menu/items/${rowId}`;

    setBusyId(`${kind}-${id}`);

    try {
      await adminFetch(route(current.id), {
        method: "PATCH",
        body: {
          position: equalPositions
            ? target
            : neighbour.position,
        },
      });

      await adminFetch(route(neighbour.id), {
        method: "PATCH",
        body: {
          position: equalPositions ? index : current.position,
        },
      });

      await loadSections("refresh");
      flash.setSuccess("Ordre mis à jour.");
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  async function runDelete() {
    if (!confirm) {
      return;
    }

    setConfirming(true);

    try {
      if (confirm.kind === "section") {
        await adminFetch(
          `/api/menu/sections/${confirm.section.id}`,
          { method: "DELETE" }
        );

        setSelectedSectionId(null);
        flash.setSuccess(
          `Section « ${confirm.section.title} » supprimée.`
        );
      } else {
        await adminFetch(
          `/api/menu/items/${confirm.item.id}`,
          { method: "DELETE" }
        );

        flash.setSuccess(
          `« ${confirm.item.name} » retiré de la carte.`
        );
      }

      setConfirm(null);
      await loadSections("refresh");
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setConfirming(false);
    }
  }

  /* ----------------------------------------------------------
      RENDU
  ---------------------------------------------------------- */

  if (loading) {
    return <MenusSkeleton />;
  }

  if (loadError) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-[900px]">
          <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
            <h1 className="text-[22px] font-semibold tracking-[-0.03em]">
              La carte n'a pas pu être chargée
            </h1>

            <p className="mt-2 max-w-md text-[13px] leading-6 text-black/45">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => void loadSections("initial")}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#141312] px-5 text-[11px] font-semibold text-white"
            >
              <RefreshCw size={14} />
              Réessayer
            </button>
          </div>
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
              <Utensils
                size={13}
                strokeWidth={1.7}
              />

              <span>Administration</span>

              <span>/</span>

              <span>Menus</span>
            </>
          }
          title="La carte"
          description="Chapitres et plats servis au NUBI. Le prix en ligne reste optionnel : tant qu'aucun montant n'est saisi, c'est la carte imprimée qui fait foi."
          actions={
            <>
              <AdminButton
                variant="outline"
                onClick={() => void loadSections("refresh")}
              >
                <RefreshCw
                  size={15}
                  className={
                    refreshing ? "animate-spin" : ""
                  }
                />
                Actualiser
              </AdminButton>

              <AdminButton
                variant="outline"
                onClick={() =>
                  setSectionDialog({
                    open: true,
                    section: null,
                  })
                }
              >
                <Plus size={15} strokeWidth={1.8} />
                Nouvelle section
              </AdminButton>

              <AdminButton
                onClick={() =>
                  sections.length === 0
                    ? setSectionDialog({
                        open: true,
                        section: null,
                      })
                    : setItemDialog({
                        open: true,
                        item: null,
                      })
                }
              >
                <Plus size={15} strokeWidth={1.8} />
                Nouveau plat
              </AdminButton>
            </>
          }
        />

        <StatGroup
          items={[
            {
              label: "Sections",
              value: sections.length,
              detail: `${sections.filter((row) => row.isActive).length} visibles`,
            },
            {
              label: "Plats",
              value: allItems.length,
              detail: `${allItems.filter((row) => !row.isAvailable).length} marqués indisponibles`,
            },
            {
              label: "Sans prix en ligne",
              value: allItems.filter(
                (row) => row.price === null
              ).length,
              detail: "carte imprimée comme référence",
            },
            {
              label: "Familles",
              value: familyOptions(sections).length,
              detail: "accroches des fiches",
            },
          ]}
        />

        {/* ------------------------------------------------------
            OUTILS
        ------------------------------------------------------ */}

        <div className="flex flex-col gap-3 border-b border-black/[0.07] py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto">
            <SpacePill
              active={spaceFilter === "all"}
              onClick={() => setSpaceFilter("all")}
              label="Tous les espaces"
              count={sections.length}
            />

            {spaces.map((space) => (
              <SpacePill
                key={space.id}
                active={spaceFilter === space.id}
                onClick={() => setSpaceFilter(space.id)}
                label={space.name}
                count={
                  space._count?.menuSections ?? undefined
                }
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
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Rechercher un plat, une famille…"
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
            SECTIONS + PLATS
        ------------------------------------------------------ */}

        {sections.length === 0 ? (
          <div className="mt-7 rounded-[18px] border border-black/[0.07] bg-white">
            <EmptyState
              icon={Utensils}
              title={
                spaceFilter === "all"
                  ? "La carte n'a pas encore de chapitre"
                  : "Aucune section pour cet espace"
              }
              text={
                spaceFilter === "all"
                  ? "Une section porte un moment de la carte — les cocktails du bar, les plats de la table. Créez-la, les plats suivront."
                  : "Cet espace n'a pas de section enregistrée. Vous pouvez en créer une et choisir un autre espace plus tard."
              }
              action={
                <AdminButton
                  size="sm"
                  onClick={() =>
                    setSectionDialog({
                      open: true,
                      section: null,
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.8} />
                  Nouvelle section
                </AdminButton>
              }
            />
          </div>
        ) : (
          <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
            {/* Sections */}

            <section className="h-fit overflow-hidden rounded-[18px] border border-black/[0.07] bg-white">
              <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                    Chapitres
                  </p>

                  <h2 className="mt-1 text-[14px] font-semibold tracking-[-0.015em]">
                    {sections.length} section
                    {sections.length > 1 ? "s" : ""}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSectionDialog({
                      open: true,
                      section: null,
                    })
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-black/45 transition hover:border-black/20 hover:text-black"
                  aria-label="Nouvelle section"
                >
                  <Plus size={15} strokeWidth={1.8} />
                </button>
              </div>

              <div className="divide-y divide-black/[0.06]">
                {sections.map((section, index) => {
                  const active =
                    section.id === selectedSectionId;
                  const busy =
                    busyId === `section-${section.id}`;

                  return (
                    <div
                      key={section.id}
                      className={`relative transition ${
                        active
                          ? "bg-[#D4A44B]/[0.06]"
                          : "hover:bg-black/[0.015]"
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-0 h-full w-[2px] bg-[#D4A44B]" />
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSectionId(section.id);
                          setQuery("");
                        }}
                        className="w-full px-5 py-4 text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold tracking-[-0.01em]">
                              {section.number && (
                                <span className="mr-2 font-revolve text-[11px] text-[#A27820]">
                                  {section.number}
                                </span>
                              )}

                              {section.title}
                            </p>

                            <p className="mt-1 text-[10px] text-black/35">
                              {section.space.name} ·{" "}
                              {section.items.length} plat
                              {section.items.length > 1
                                ? "s"
                                : ""}
                            </p>
                          </div>

                          {!section.isActive && (
                            <Chip tone="muted">
                              Masquée
                            </Chip>
                          )}

                          {busy && (
                            <Loader2
                              size={14}
                              className="mt-1 animate-spin text-black/25"
                            />
                          )}
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 px-5 pb-4">
                        <IconButton
                          label="Monter la section"
                          disabled={
                            index === 0 || busy
                          }
                          onClick={() =>
                            void reorder(
                              "section",
                              sections,
                              section.id,
                              -1
                            )
                          }
                        >
                          <ArrowUp
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>

                        <IconButton
                          label="Descendre la section"
                          disabled={
                            index ===
                              sections.length - 1 || busy
                          }
                          onClick={() =>
                            void reorder(
                              "section",
                              sections,
                              section.id,
                              1
                            )
                          }
                        >
                          <ArrowDown
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>

                        <IconButton
                          label={
                            section.isActive
                              ? "Masquer la section"
                              : "Publier la section"
                          }
                          disabled={busy}
                          onClick={() =>
                            void patchSection(
                              section.id,
                              {
                                isActive: !section.isActive,
                              },
                              section.isActive
                                ? `Section « ${section.title} » masquée.`
                                : `Section « ${section.title} » publiée.`
                            )
                          }
                        >
                          {section.isActive ? (
                            <Eye size={14} strokeWidth={1.7} />
                          ) : (
                            <EyeOff
                              size={14}
                              strokeWidth={1.7}
                            />
                          )}
                        </IconButton>

                        <IconButton
                          label="Modifier la section"
                          disabled={busy}
                          tone="gold"
                          onClick={() =>
                            setSectionDialog({
                              open: true,
                              section,
                            })
                          }
                        >
                          <Pencil
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>

                        <IconButton
                          label="Supprimer la section"
                          tone="danger"
                          disabled={busy}
                          onClick={() =>
                            setConfirm({
                              kind: "section",
                              section,
                            })
                          }
                        >
                          <Trash2
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Plats */}

            <section className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white">
              <div className="flex flex-col gap-4 border-b border-black/[0.06] px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                    {selectedSection?.space.name ?? "Carte"}
                  </p>

                  <h2 className="mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">
                    {selectedSection?.title ??
                      "Choisir une section"}
                  </h2>

                  {selectedSection?.subtitle && (
                    <p className="mt-1 text-[11px] text-black/40">
                      {selectedSection.subtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-black/40">
                    {query
                      ? `${visibleItems.length} résultat${visibleItems.length > 1 ? "s" : ""}`
                      : `${selectedSection?.items.length ?? 0} plat${(selectedSection?.items.length ?? 0) > 1 ? "s" : ""}`}
                  </span>

                  <AdminButton
                    size="sm"
                    disabled={!selectedSection}
                    onClick={() =>
                      setItemDialog({
                        open: true,
                        item: null,
                      })
                    }
                  >
                    <Plus size={14} strokeWidth={1.8} />
                    Nouveau plat
                  </AdminButton>
                </div>
              </div>

              {!selectedSection ? (
                <EmptyState
                  icon={Utensils}
                  title="Aucune section sélectionnée"
                  text="Choisissez un chapitre à gauche pour voir ses plats."
                />
              ) : selectedSection.items.length === 0 ? (
                <EmptyState
                  icon={Utensils}
                  title="Ce chapitre est encore vide"
                  text="Rien à afficher ici tant que le premier plat n'est pas saisi. Nom, description et famille suffisent pour publier une fiche."
                  action={
                    <AdminButton
                      size="sm"
                      onClick={() =>
                        setItemDialog({
                          open: true,
                          item: null,
                        })
                      }
                    >
                      <Plus size={14} strokeWidth={1.8} />
                      Ajouter un plat
                    </AdminButton>
                  }
                />
              ) : visibleItems.length === 0 ? (
                <div className="px-6 py-10">
                  <p className="text-center text-[12px] text-black/40">
                    Aucun plat de «&nbsp;{selectedSection.title}
                    &nbsp;» ne porte ce nom.
                  </p>

                  {otherMatches.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                      <span className="text-[11px] text-black/35">
                        Ailleurs dans la carte :
                      </span>

                      {otherMatches.map((entry) => (
                        <button
                          key={entry.section.id}
                          type="button"
                          onClick={() => {
                            setSelectedSectionId(
                              entry.section.id
                            );
                            setQuery("");
                          }}
                          className="rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-[11px] font-medium text-black/55 transition hover:border-black/20 hover:text-black"
                        >
                          {entry.section.title} ·{" "}
                          {entry.count}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-black/[0.06]">
                  {visibleItems.map((item) => {
                    const index =
                      selectedSection.items.findIndex(
                        (row) => row.id === item.id
                      );

                    const busy =
                      busyId === `item-${item.id}`;

                    const price = formatOnlinePrice(
                      item.price,
                      item.currency
                    );

                    return (
                      <article
                        key={item.id}
                        className="flex flex-col gap-4 px-6 py-5 transition hover:bg-black/[0.012] sm:flex-row sm:items-center"
                      >
                        <Thumbnail
                          media={item.image}
                          alt={item.name}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[14px] font-semibold tracking-[-0.015em]">
                              {item.name}
                            </h3>

                            {item.family && (
                              <Chip tone="gold">
                                {item.family}
                              </Chip>
                            )}

                            {!item.isAvailable && (
                              <Chip tone="muted">
                                Non servi
                              </Chip>
                            )}

                            {busy && (
                              <Loader2
                                size={13}
                                className="animate-spin text-black/25"
                              />
                            )}
                          </div>

                          <p className="mt-1.5 line-clamp-2 max-w-2xl text-[12px] leading-5 text-black/45">
                            {item.description}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-black/35">
                            <span>
                              /carte/{selectedSection.slug}/
                              {item.slug}
                            </span>

                            {item.ingredients.length > 0 && (
                              <span>
                                {item.ingredients.length}{" "}
                                ingrédient
                                {item.ingredients.length > 1
                                  ? "s"
                                  : ""}
                              </span>
                            )}

                            <span>
                              position {item.position}
                            </span>
                          </div>
                        </div>

                        <div className="w-[150px] shrink-0">
                          <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-black/25">
                            Prix en ligne
                          </p>

                          {price ? (
                            <p className="mt-1 text-[13px] font-semibold">
                              {price}
                            </p>
                          ) : (
                            <p
                              className="mt-1 text-[11px] text-black/35"
                              title="Aucun montant publié : la carte imprimée fait foi."
                            >
                              Pas de prix en ligne
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <IconButton
                            label="Monter le plat"
                            disabled={index <= 0 || busy}
                            onClick={() =>
                              void reorder(
                                "item",
                                selectedSection.items,
                                item.id,
                                -1
                              )
                            }
                          >
                            <ArrowUp
                              size={14}
                              strokeWidth={1.7}
                            />
                          </IconButton>

                          <IconButton
                            label="Descendre le plat"
                            disabled={
                              index ===
                                selectedSection.items.length -
                                  1 || busy
                            }
                            onClick={() =>
                              void reorder(
                                "item",
                                selectedSection.items,
                                item.id,
                                1
                              )
                            }
                          >
                            <ArrowDown
                              size={14}
                              strokeWidth={1.7}
                            />
                          </IconButton>

                          <IconButton
                            label={
                              item.isAvailable
                                ? "Marquer comme non servi"
                                : "Marquer comme servi"
                            }
                            tone={
                              item.isAvailable
                                ? "default"
                                : "gold"
                            }
                            disabled={busy}
                            onClick={() =>
                              void patchItem(
                                item.id,
                                {
                                  isAvailable:
                                    !item.isAvailable,
                                },
                                item.isAvailable
                                  ? `« ${item.name} » n'est plus marqué disponible.`
                                  : `« ${item.name} » est de nouveau servi.`
                              )
                            }
                          >
                            {item.isAvailable ? (
                              <Eye
                                size={14}
                                strokeWidth={1.7}
                              />
                            ) : (
                              <EyeOff
                                size={14}
                                strokeWidth={1.7}
                              />
                            )}
                          </IconButton>

                          <IconButton
                            label="Modifier le plat"
                            tone="gold"
                            disabled={busy}
                            onClick={() =>
                              setItemDialog({
                                open: true,
                                item,
                              })
                            }
                          >
                            <Pencil
                              size={14}
                              strokeWidth={1.7}
                            />
                          </IconButton>

                          <IconButton
                            label="Supprimer le plat"
                            tone="danger"
                            disabled={busy}
                            onClick={() =>
                              setConfirm({
                                kind: "item",
                                item,
                              })
                            }
                          >
                            <Trash2
                              size={14}
                              strokeWidth={1.7}
                            />
                          </IconButton>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ------------------------------------------------------
            DIALOGUES
        ------------------------------------------------------ */}

        <SectionDialog
          open={sectionDialog.open}
          section={sectionDialog.section}
          spaces={spaces}
          sections={sections}
          onClose={() =>
            setSectionDialog({
              open: false,
              section: null,
            })
          }
          onSaved={(message) => {
            setSectionDialog({
              open: false,
              section: null,
            });

            flash.setSuccess(message);
            void loadSections("refresh");
          }}
        />

        <ItemDialog
          open={itemDialog.open}
          item={itemDialog.item}
          sections={sections}
          families={familyOptions(sections)}
          onClose={() =>
            setItemDialog({
              open: false,
              item: null,
            })
          }
          onSaved={(message) => {
            setItemDialog({
              open: false,
              item: null,
            });

            flash.setSuccess(message);
            void loadSections("refresh");
          }}
        />

        <ConfirmDialog
          open={confirm !== null}
          title={
            confirm?.kind === "section"
              ? "Supprimer cette section"
              : "Supprimer ce plat"
          }
          description={
            confirm?.kind === "section"
              ? "Cette section et tous les plats qu'elle porte seront retirés de la carte."
              : "Le plat sera retiré de la carte, fiche comprise."
          }
          details={
            confirm?.kind === "section" ? (
              <Notice tone="error">
                {confirm.section.items.length} plat
                {confirm.section.items.length > 1 ? "s" : ""}{" "}
                disparaîtra
                {confirm.section.items.length > 1
                  ? "ront"
                  : "ît"}{" "}
                avec «&nbsp;{confirm.section.title}&nbsp;».
                Pour retirer la section sans perdre les plats,
                masquez-la plutôt.
              </Notice>
            ) : confirm?.kind === "item" ? (
              <div className="rounded-[12px] border border-black/[0.08] bg-white px-4 py-3">
                <p className="text-[12px] font-semibold">
                  {confirm.item.name}
                </p>

                <p className="mt-1 text-[11px] text-black/40">
                  {confirm.item.family
                    ? `${confirm.item.family} · `
                    : ""}
                  {selectedSection?.title ?? "section"}
                </p>
              </div>
            ) : null
          }
          busy={confirming}
          onCancel={() => setConfirm(null)}
          onConfirm={() => void runDelete()}
        />
      </div>
    </div>
  );
}

/* ============================================================
   PASTILLE ESPACE
============================================================ */

function SpacePill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[11px] font-semibold transition ${
        active
          ? "bg-[#141312] text-white"
          : "border border-black/[0.08] bg-white text-black/55 hover:border-black/15 hover:text-black"
      }`}
    >
      {label}

      {typeof count === "number" && (
        <span
          className={
            active ? "text-white/45" : "text-black/30"
          }
        >
          {count}
        </span>
      )}
    </button>
  );
}

/* ============================================================
   SQUELETTE
============================================================ */

function MenusSkeleton() {
  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1500px] animate-pulse">
        <div className="h-3 w-28 rounded bg-black/[0.06]" />

        <div className="mt-4 h-10 w-56 rounded bg-black/[0.07]" />

        <div className="mt-3 h-3 w-80 rounded bg-black/[0.05]" />

        <div className="mt-9 grid gap-7 xl:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
          <div className="space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-[96px] rounded-[18px] bg-white"
              />
            ))}
          </div>

          <div className="h-[330px] rounded-[18px] bg-white" />
        </div>
      </div>
    </div>
  );
}
