"use client";

import Link from "next/link";
import {
  AlertCircle,
  Building2,
  Check,
  ImageOff,
  LoaderCircle,
  MapPin,
  Music2,
  RefreshCw,
  Salad,
  Save,
  Utensils,
  Upload,
  Users,
  XCircle,
} from "lucide-react";
import {
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/* ============================================================
   TYPES
------------------------------------------------------------
   /admin/settings pilote les enregistrements Space tels qu'ils
   existent en base : les trois univers de NUBI. Aucun réglage
   général du site (horaires, coordonnées, réseaux sociaux) n'a
   de table ni d'route correspondante aujourd'hui.
============================================================ */

type SpaceImage = {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
} | null;

type SpaceCounts = {
  reservations: number;
  menuSections: number;
  galleryAlbums: number;
  news: number;
  reviews: number;
};

type Space = {
  id: string;
  slug: string;
  name: string;
  type: "TERRASSE" | "RESTAURANT" | "BOITE";
  description: string | null;
  shortDescription: string | null;
  imageId: string | null;
  image: SpaceImage;
  location: string | null;
  capacity: number | null;
  position: number;
  isActive: boolean;
  updatedAt?: string;
  _count: SpaceCounts;
};

/* La couverture est gérée explicitement : « keep » laisse la
   relation en place, « new » applique un média téléversé,
   « remove » envoie mediaId: null pour délier l'image. */
type CoverMode = "keep" | "new" | "remove";

type SpaceForm = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  location: string;
  capacity: string;
  position: string;
  isActive: boolean;
  coverMode: CoverMode;
  coverMediaId: string | null;
  coverUrl: string | null;
};

const typeConfig = {
  RESTAURANT: {
    label: "Restaurant",
    icon: Utensils,
  },
  TERRASSE: {
    label: "Terrasse",
    icon: Salad,
  },
  BOITE: {
    label: "Boîte de nuit",
    icon: Music2,
  },
} as const;

/* ============================================================
   PAGE
============================================================ */

export default function AdminSettingsPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [form, setForm] = useState<SpaceForm | null>(
    null
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<
    | { kind: "success"; message: string }
    | { kind: "error"; message: string }
    | null
  >(null);

  const selectedSpace =
    spaces.find((space) => space.id === selectedId) ??
    null;

  /* La sélection est conservée à travers les rechargements ;
     un ref évite de recréer la fonction de chargement. */
  const selectedIdRef = useRef<string | null>(null);

  /* --------------------------------------------------------
     SÉLECTION D'UN UNIVERS — le formulaire repart de la fiche
  -------------------------------------------------------- */

  function selectSpace(space: Space | null) {
    const id = space?.id ?? null;

    selectedIdRef.current = id;

    setSelectedId(id);
    setForm(space ? spaceToForm(space) : null);
    setFeedback(null);
  }

  /* --------------------------------------------------------
     CHARGEMENT — GET /api/spaces
  -------------------------------------------------------- */

  const loadSpaces = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setLoadError(null);

        const response = await fetch("/api/spaces", {
          method: "GET",
          cache: "no-store",
        });

        const payload = await response
          .json()
          .catch(() => null);

        if (!response.ok) {
          throw new Error(
            payload?.message ||
              "Impossible de charger les espaces."
          );
        }

        const loaded: Space[] = payload?.spaces ?? [];

        setSpaces(loaded);

        /* On conserve la sélection courante si l'espace est
           toujours présent, sinon on ouvre le premier. */
        const preserved =
          loaded.find(
            (space) => space.id === selectedIdRef.current
          ) ?? loaded[0] ?? null;

        selectSpace(preserved);
      } catch (cause) {
        setLoadError(
          cause instanceof Error
            ? cause.message
            : "Impossible de charger les espaces."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadSpaces();
  }, [loadSpaces]);

  const isDirty =
    !!selectedSpace &&
    !!form &&
    formHasChanges(form, selectedSpace);

  /* --------------------------------------------------------
     SAUVEGARDE — PATCH /api/spaces/:id
  -------------------------------------------------------- */

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!selectedSpace || !form) return;

    const invalidMessage = validateForm(form);

    if (invalidMessage) {
      setFeedback({
        kind: "error",
        message: invalidMessage,
      });

      return;
    }

    try {
      setSaving(true);
      setFeedback(null);

      const response = await fetch(
        `/api/spaces/${selectedSpace.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            slug: form.slug.trim(),
            shortDescription:
              form.shortDescription.trim() || null,
            description:
              form.description.trim() || null,
            location: form.location.trim() || null,
            capacity:
              form.capacity.trim() === ""
                ? null
                : Number(form.capacity),
            position:
              form.position.trim() === ""
                ? 0
                : Number(form.position),
            isActive: form.isActive,

            /* mediaId n'est envoyé que si la couverture a
               été modifiée : sinon la relation en place
               reste inchangée. */
            ...(form.coverMode !== "keep" && {
              mediaId:
                form.coverMode === "new"
                  ? form.coverMediaId
                  : null,
            }),
          }),
        }
      );

      const payload = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          payload?.message ||
            "Impossible d'enregistrer cet espace."
        );
      }

      const updated: Space = payload.space;

      setSpaces((current) =>
        current
          .map((space) =>
            space.id === updated.id ? updated : space
          )
          .sort((a, b) => a.position - b.position)
      );

      /* Le formulaire repart de la fiche enregistrée :
         plus rien n'est en attente. */
      setForm(spaceToForm(updated));

      setFeedback({
        kind: "success",
        message:
          payload.message ||
          "Espace mis à jour avec succès",
      });
    } catch (cause) {
      setFeedback({
        kind: "error",
        message:
          cause instanceof Error
            ? cause.message
            : "Impossible d'enregistrer cet espace.",
      });
    } finally {
      setSaving(false);
    }
  }

  /* --------------------------------------------------------
     IMAGE DE COUVERTURE — POST /api/uploads
  -------------------------------------------------------- */

  async function handleCoverChange(file: File | null) {
    if (!file || !selectedSpace || !form) return;

    try {
      setUploading(true);
      setFeedback(null);

      const data = new FormData();
      data.append("file", file);
      data.append("category", "spaces");
      data.append(
        "alt",
        form.name.trim()
          ? `${form.name.trim()} — NUBI`
          : file.name
      );

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: data,
      });

      const payload = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          payload?.message ||
            "L'image n'a pas pu être téléversée."
        );
      }

      setForm((current) =>
        current
          ? {
              ...current,
              coverMode: "new",
              coverMediaId: payload.media.id,
              coverUrl: payload.media.url,
            }
          : current
      );

      setFeedback({
        kind: "success",
        message:
          "Image téléversée. Enregistrez l'espace pour l'appliquer.",
      });
    } catch (cause) {
      setFeedback({
        kind: "error",
        message:
          cause instanceof Error
            ? cause.message
            : "L'image n'a pas pu être téléversée.",
      });
    } finally {
      setUploading(false);
    }
  }

  /* ============================================================
     RENDU
  ============================================================ */

  if (loading) {
    return <SettingsSkeleton />;
  }

  if (loadError) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto flex min-h-[55vh] max-w-md items-center justify-center text-center">
          <div>
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#1C1B1A] text-white">
              <XCircle size={20} strokeWidth={1.5} />
            </div>

            <h1 className="text-[20px] font-medium tracking-[-0.02em]">
              Impossible de charger les espaces
            </h1>

            <p className="mt-2 text-[13px] leading-6 text-black/45">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => loadSpaces()}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#1C1B1A] px-5 text-[11px] font-medium text-white transition hover:bg-black"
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
      <div className="mx-auto max-w-[1400px]">
        {/* ==================================================
            HEADER
        ================================================== */}

        <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4A44B]" />

              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/40">
                Administration
              </span>

              <span className="text-black/20">/</span>

              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/40">
                Paramètres
              </span>
            </div>

            <h1 className="text-[32px] font-medium tracking-[-0.035em] text-[#1C1B1A] sm:text-[38px]">
              Les univers de NUBI
            </h1>

            <p className="mt-2 max-w-xl text-[13px] leading-6 text-black/45">
              Chaque univers correspond à un enregistrement{" "}
              <code className="rounded bg-black/[0.05] px-1.5 py-0.5 text-[12px]">
                Space
              </code>{" "}
              de la base. Les modifications sont enregistrées
              immédiatement côté serveur et se répercutent sur
              le site public.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadSpaces(true)}
            disabled={refreshing}
            className="flex h-10 items-center gap-2 self-start rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/60 transition hover:border-black/20 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Recharger
          </button>
        </header>

        {spaces.length === 0 ? (
          <div className="mt-10 flex min-h-[280px] flex-col items-center justify-center rounded-[18px] border border-black/[0.07] bg-white text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/[0.04] text-black/30">
              <Building2 size={18} strokeWidth={1.5} />
            </div>

            <h2 className="mt-4 text-[14px] font-medium">
              Aucun espace en base
            </h2>

            <p className="mt-2 max-w-sm text-[11px] leading-5 text-black/40">
              La table Space est vide. Les trois univers
              (Restaurant, Terrasse, Boîte) sont normalement
              créés par le jeu de données initial.
            </p>
          </div>
        ) : (
          <>
            {/* ==================================================
                UNIVERS
            ================================================== */}

            <section className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {spaces.map((space) => {
                const type =
                  typeConfig[space.type] ?? {
                    label: space.type,
                    icon: Building2,
                  };

                const Icon = type.icon;

                const active =
                  space.id === selectedId;

                return (
                  <button
                    key={space.id}
                    type="button"
                    onClick={() => selectSpace(space)}
                    className={`overflow-hidden rounded-[18px] border bg-white text-left transition ${
                      active
                        ? "border-[#D4A44B]/50 shadow-[0_10px_30px_rgba(0,0,0,0.05)]"
                        : "border-black/[0.07] hover:border-black/[0.15]"
                    }`}
                  >
                    <div className="relative h-[120px] bg-[#1C1B1A]">
                      {space.image?.url ? (
                        <img
                          src={space.image.url}
                          alt={
                            space.image.alt ?? space.name
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/25">
                          <ImageOff size={20} strokeWidth={1.5} />
                        </div>
                      )}

                      <span
                        className={`absolute right-3 top-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-medium ${
                          space.isActive
                            ? "bg-white/90 text-[#28623A]"
                            : "bg-black/60 text-white/70"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            space.isActive
                              ? "bg-[#3A8B52]"
                              : "bg-white/40"
                          }`}
                        />
                        {space.isActive
                          ? "Actif"
                          : "Désactivé"}
                      </span>
                    </div>

                    <div className="px-5 py-4">
                      <div className="flex items-center gap-2 text-black/45">
                        <Icon
                          size={13}
                          strokeWidth={1.6}
                          className="text-[#A27820]"
                        />

                        <span className="text-[9px] font-medium uppercase tracking-[0.18em]">
                          {type.label}
                        </span>
                      </div>

                      <p className="mt-2 text-[15px] font-medium tracking-[-0.02em] text-[#1C1B1A]">
                        {space.name}
                      </p>

                      <p className="mt-1 text-[10px] text-black/35">
                        /{space.slug}
                        {space.capacity
                          ? ` · ${space.capacity} places`
                          : " · capacité non définie"}
                      </p>

                      {active && isDirty && (
                        <p className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-[#A27820]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#D4A44B]" />
                          Modifications non enregistrées
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </section>

            {/* ==================================================
                ÉDITEUR
            ================================================== */}

            {selectedSpace && form && (
              <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.75fr)]">
                {/* Formulaire */}

                <form
                  onSubmit={handleSubmit}
                  className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white"
                >
                  <div className="flex items-end justify-between gap-4 border-b border-black/[0.06] px-6 py-5">
                    <div>
                      <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                        Édition
                      </p>

                      <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">
                        {selectedSpace.name}
                      </h2>
                    </div>

                    <span className="rounded-full border border-black/[0.07] bg-black/[0.02] px-2.5 py-1 text-[9px] font-medium text-black/45">
                      type {selectedSpace.type}
                    </span>
                  </div>

                  <div className="space-y-5 px-6 py-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label="Nom"
                        required
                        value={form.name}
                        onChange={(value) =>
                          setForm({
                            ...form,
                            name: value,
                          })
                        }
                        placeholder="La table"
                      />

                      <Field
                        label="Slug"
                        required
                        value={form.slug}
                        onChange={(value) =>
                          setForm({
                            ...form,
                            slug: value
                              .toLowerCase()
                              .replace(/\s+/g, "-"),
                          })
                        }
                        placeholder="restaurant"
                        hint="Utilisé dans les URLs du site"
                      />
                    </div>

                    <Field
                      label="Description courte"
                      value={form.shortDescription}
                      onChange={(value) =>
                        setForm({
                          ...form,
                          shortDescription: value,
                        })
                      }
                      placeholder="Une phrase d'accroche."
                      textarea
                      rows={2}
                    />

                    <Field
                      label="Description"
                      value={form.description}
                      onChange={(value) =>
                        setForm({
                          ...form,
                          description: value,
                        })
                      }
                      placeholder="Le texte complet de l'univers."
                      textarea
                      rows={5}
                    />

                    <Field
                      label="Emplacement"
                      value={form.location}
                      onChange={(value) =>
                        setForm({
                          ...form,
                          location: value,
                        })
                      }
                      placeholder="Togbin · Route des Pêches · Cotonou"
                      icon={MapPin}
                    />

                    <div className="grid gap-5 sm:grid-cols-3">
                      <Field
                        label="Capacité"
                        value={form.capacity}
                        onChange={(value) =>
                          setForm({
                            ...form,
                            capacity: value.replace(
                              /[^0-9]/g,
                              ""
                            ),
                          })
                        }
                        inputMode="numeric"
                        placeholder="—"
                        icon={Users}
                        hint="Personnes"
                      />

                      <Field
                        label="Ordre d'affichage"
                        value={form.position}
                        onChange={(value) =>
                          setForm({
                            ...form,
                            position: value.replace(
                              /[^0-9]/g,
                              ""
                            ),
                          })
                        }
                        inputMode="numeric"
                        placeholder="0"
                        hint="Position sur le site"
                      />

                      <div>
                        <span className="mb-2 block text-[9px] font-medium uppercase tracking-[0.2em] text-black/40">
                          Visibilité
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              isActive: !form.isActive,
                            })
                          }
                          className={`flex h-[42px] w-full items-center justify-between rounded-[12px] border px-4 text-[11px] font-medium transition ${
                            form.isActive
                              ? "border-[#D4A44B]/40 bg-[#D4A44B]/[0.08] text-[#A27820]"
                              : "border-black/[0.09] bg-white text-black/45"
                          }`}
                        >
                          {form.isActive
                            ? "Visible"
                            : "Masqué"}

                          <span
                            className={`flex h-5 w-9 items-center rounded-full px-0.5 transition ${
                              form.isActive
                                ? "bg-[#D4A44B]"
                                : "bg-black/15"
                            }`}
                          >
                            <span
                              className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                                form.isActive
                                  ? "translate-x-4"
                                  : ""
                              }`}
                            />
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Image de couverture */}

                    <div>
                      <span className="mb-2 block text-[9px] font-medium uppercase tracking-[0.2em] text-black/40">
                        Image de couverture
                      </span>

                      <div className="flex flex-col gap-4 rounded-[14px] border border-black/[0.07] bg-black/[0.015] p-4 sm:flex-row sm:items-center">
                        <div className="h-[76px] w-[120px] shrink-0 overflow-hidden rounded-[10px] bg-black/[0.06]">
                          {coverPreview(selectedSpace, form) ? (
                            <img
                              src={
                                coverPreview(
                                  selectedSpace,
                                  form
                                ) as string
                              }
                              alt={form.name || "Couverture"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-black/25">
                              <ImageOff
                                size={18}
                                strokeWidth={1.5}
                              />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-medium text-black/65">
                            {form.coverMode === "new"
                              ? "Nouvelle image prête à être enregistrée"
                              : form.coverMode === "remove"
                                ? "Image retirée à l'enregistrement"
                                : selectedSpace.image
                                  ? (selectedSpace.image.alt ??
                                    "Image actuelle")
                                  : "Aucune image"}
                          </p>

                          <p className="mt-1 text-[10px] leading-5 text-black/35">
                            JPEG, PNG, WEBP ou AVIF — 10 Mo
                            maximum.
                          </p>
                        </div>

                        <div className="flex shrink-0 gap-2">
                          <label className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/60 transition hover:border-black/20 hover:text-black">
                            {uploading ? (
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Upload size={14} />
                            )}
                            {uploading
                              ? "Envoi…"
                              : "Téléverser"}

                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif"
                              className="hidden"
                              disabled={uploading}
                              onChange={(event) => {
                                const file =
                                  event.target.files?.[0];

                                event.target.value = "";

                                void handleCoverChange(
                                  file ?? null
                                );
                              }}
                            />
                          </label>

                          {(form.coverMode !== "remove" &&
                            (selectedSpace.image ||
                              form.coverMode === "new")) && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  coverMode: "remove",
                                  coverMediaId: null,
                                  coverUrl: null,
                                })
                              }
                              className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/45 transition hover:border-[#A9444E]/30 hover:text-[#A9444E]"
                            >
                              <ImageOff size={14} />
                              Retirer
                            </button>
                          )}

                          {form.coverMode !== "keep" && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  coverMode: "keep",
                                  coverMediaId: null,
                                  coverUrl: null,
                                })
                              }
                              className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/45 transition hover:border-black/20 hover:text-black"
                            >
                              Annuler l&apos;image
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bandeau de retour */}

                    {feedback && (
                      <div
                        className={`flex items-start gap-3 rounded-[12px] border px-4 py-3 text-[12px] leading-5 ${
                          feedback.kind === "success"
                            ? "border-[#3A8B52]/25 bg-[#EAF4EC] text-[#28623A]"
                            : "border-[#A9444E]/25 bg-[#FBECEE] text-[#8C3A42]"
                        }`}
                      >
                        {feedback.kind === "success" ? (
                          <Check
                            size={14}
                            className="mt-0.5 shrink-0"
                          />
                        ) : (
                          <AlertCircle
                            size={14}
                            className="mt-0.5 shrink-0"
                          />
                        )}

                        {feedback.message}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] px-6 py-5">
                    <p className="text-[10px] text-black/35">
                      {isDirty
                        ? "Des changements restent à enregistrer."
                        : "Aucun changement en attente."}
                    </p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setForm(
                            spaceToForm(selectedSpace)
                          )
                        }
                        disabled={!isDirty || saving}
                        className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/55 transition hover:border-black/20 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Annuler
                      </button>

                      <button
                        type="submit"
                        disabled={!isDirty || saving}
                        className="flex h-10 items-center gap-2 rounded-full bg-[#1C1B1A] px-5 text-[11px] font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {saving ? (
                          <LoaderCircle
                            size={14}
                            className="animate-spin"
                          />
                        ) : (
                          <Save size={14} />
                        )}
                        {saving
                          ? "Enregistrement…"
                          : "Enregistrer"}
                      </button>
                    </div>
                  </div>
                </form>

                {/* Contexte */}

                <aside className="space-y-7">
                  <section className="rounded-[18px] border border-black/[0.07] bg-white">
                    <div className="border-b border-black/[0.06] px-6 py-5">
                      <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                        Contenu lié
                      </p>

                      <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">
                        Rattaché à cet univers
                      </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-px bg-black/[0.06]">
                      <CountTile
                        label="Réservations"
                        value={
                          selectedSpace._count.reservations
                        }
                      />

                      <CountTile
                        label="Sections de menu"
                        value={
                          selectedSpace._count.menuSections
                        }
                      />

                      <CountTile
                        label="Albums photo"
                        value={
                          selectedSpace._count.galleryAlbums
                        }
                      />

                      <CountTile
                        label="Actualités"
                        value={selectedSpace._count.news}
                      />

                      <CountTile
                        label="Avis clients"
                        value={
                          selectedSpace._count.reviews
                        }
                      />

                      <CountTile
                        label="Dernière mise à jour"
                        value={null}
                        text={formatDate(
                          selectedSpace.updatedAt ?? ""
                        )}
                      />
                    </div>

                    <div className="border-t border-black/[0.06] px-6 py-5">
                      <p className="text-[10px] leading-5 text-black/35">
                        La suppression d&apos;un espace est
                        bloquée tant qu&apos;il contient des
                        contenus liés&nbsp;: désactivez-le pour
                        le retirer du site.
                      </p>
                    </div>
                  </section>

                  <section className="rounded-[18px] border border-black/[0.07] bg-[#1C1B1A] px-6 py-5 text-white">
                    <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/30">
                      Périmètre
                    </p>

                    <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">
                      Ce que ces réglages couvrent
                    </h2>

                    <ul className="mt-4 space-y-2.5 text-[11px] leading-5 text-white/45">
                      <li className="flex gap-2.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A44B]" />
                        Les trois univers sont des types uniques
                        en base&nbsp;: impossible d&apos;en
                        créer un quatrième ni d&apos;échanger
                        les types entre eux.
                      </li>

                      <li className="flex gap-2.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A44B]" />
                        Horaires, coordonnées, liens sociaux et
                        préférences générales du site n&apos;ont
                        pas encore de support de stockage&nbsp;:
                        ils ne peuvent donc pas être réglés ici.
                      </li>

                      <li className="flex gap-2.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A44B]" />
                        La carte se gère dans Menus, les photos
                        dans Galeries, les publications dans
                        Actualités.
                      </li>
                    </ul>

                    <Link
                      href="/admin/activity"
                      className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-medium text-[#D4A44B] transition hover:text-white"
                    >
                      Voir l&apos;activité récente
                    </Link>
                  </section>
                </aside>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function spaceToForm(space: Space): SpaceForm {
  return {
    name: space.name,
    slug: space.slug,
    shortDescription: space.shortDescription ?? "",
    description: space.description ?? "",
    location: space.location ?? "",
    capacity:
      space.capacity === null ? "" : String(space.capacity),
    position: String(space.position ?? 0),
    isActive: space.isActive,
    coverMode: "keep",
    coverMediaId: null,
    coverUrl: null,
  };
}

function formHasChanges(form: SpaceForm, space: Space) {
  return (
    form.name !== space.name ||
    form.slug !== space.slug ||
    form.shortDescription !==
      (space.shortDescription ?? "") ||
    form.description !== (space.description ?? "") ||
    form.location !== (space.location ?? "") ||
    form.capacity !==
      (space.capacity === null ? "" : String(space.capacity)) ||
    form.position !== String(space.position ?? 0) ||
    form.isActive !== space.isActive ||
    form.coverMode !== "keep"
  );
}

/* « new » : l'URL renvoyée par l'upload s'affiche immédiatement.
   « remove » : l'aperçu se vide. « keep » : l'image en place. */
function coverPreview(
  space: Space,
  form: SpaceForm
): string | null {
  if (form.coverMode === "new") {
    return form.coverUrl;
  }

  if (form.coverMode === "remove") {
    return null;
  }

  return space.image?.url ?? null;
}

function validateForm(form: SpaceForm): string | null {
  if (!form.name.trim()) {
    return "Le nom de l'espace est obligatoire.";
  }

  if (!form.slug.trim()) {
    return "Le slug est obligatoire.";
  }

  if (form.capacity.trim()) {
    const capacity = Number(form.capacity);

    if (!Number.isInteger(capacity) || capacity < 0) {
      return "La capacité doit être un entier positif ou nul.";
    }
  }

  if (form.position.trim()) {
    const position = Number(form.position);

    if (!Number.isInteger(position) || position < 0) {
      return "La position doit être un entier positif ou nul.";
    }
  }

  return null;
}

/* ============================================================
   CHAMP
============================================================ */

function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
  required = false,
  textarea = false,
  rows = 3,
  inputMode,
  icon: Icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  textarea?: boolean;
  rows?: number;
  inputMode?: "numeric" | "text";
  icon?: typeof MapPin;
}) {
  const className =
    "w-full rounded-[12px] border border-black/[0.09] bg-white px-4 text-[12px] text-black/80 outline-none transition placeholder:text-black/25 focus:border-[#D4A44B]/60";

  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-black/40">
        {Icon && (
          <Icon size={11} strokeWidth={1.7} />
        )}
        {label}
        {required && (
          <span className="text-[#A27820]">*</span>
        )}
      </span>

      {textarea ? (
        <textarea
          value={value}
          rows={rows}
          placeholder={placeholder}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`${className} resize-y py-3 leading-6`}
        />
      ) : (
        <input
          type="text"
          value={value}
          inputMode={inputMode}
          placeholder={placeholder}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="h-[42px] w-full rounded-[12px] border border-black/[0.09] bg-white px-4 text-[12px] text-black/80 outline-none transition placeholder:text-black/25 focus:border-[#D4A44B]/60"
        />
      )}

      {hint && (
        <span className="mt-1.5 block text-[10px] text-black/30">
          {hint}
        </span>
      )}
    </label>
  );
}

/* ============================================================
   TILE
============================================================ */

function CountTile({
  label,
  value,
  text,
}: {
  label: string;
  value: number | null;
  text?: string;
}) {
  return (
    <div className="bg-white px-5 py-4">
      <p className="text-[17px] font-medium tracking-[-0.03em]">
        {value !== null ? value : (text ?? "—")}
      </p>

      <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-black/35">
        {label}
      </p>
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function SettingsSkeleton() {
  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1400px] animate-pulse">
        <div className="mb-3 h-3 w-28 rounded bg-black/[0.06]" />

        <div className="h-10 w-72 rounded bg-black/[0.07]" />

        <div className="mt-3 h-3 w-96 rounded bg-black/[0.05]" />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-[18px] bg-white"
            >
              <div className="h-[120px] bg-black/[0.05]" />

              <div className="space-y-2 p-5">
                <div className="h-3 w-24 rounded bg-black/[0.05]" />

                <div className="h-4 w-32 rounded bg-black/[0.06]" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-7 grid gap-7 xl:grid-cols-[1.6fr_0.75fr]">
          <div className="h-[560px] rounded-[18px] bg-white" />

          <div className="h-[560px] rounded-[18px] bg-white/60" />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FORMATTERS
============================================================ */

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}
