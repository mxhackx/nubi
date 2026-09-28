"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Eye,
  FileText,
  ImageOff,
  LoaderCircle,
  Plus,
  Save,
  Upload,
} from "lucide-react";
import {
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

/* ============================================================
   TYPES
------------------------------------------------------------
   Les champs proposés sont exactement ceux acceptés par
   POST /api/news : title, content, excerpt, mediaId,
   eventStartAt, eventEndAt, status, slug, spaceId.
============================================================ */

type SpaceOption = {
  id: string;
  name: string;
  slug: string;
  type: string;
};

type CreatedNews = {
  id: string;
  title: string;
  slug: string;
  status: string;
  excerpt: string | null;
  publishedAt: string | null;
  eventStartAt: string | null;
  eventEndAt: string | null;
  image: {
    id: string;
    url: string;
    alt: string | null;
  } | null;
  space: {
    id: string;
    name: string;
    type: string;
  } | null;
};

type NewsForm = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  spaceId: string;
  isEvent: boolean;
  eventStartAt: string;
  eventEndAt: string;
  mediaId: string | null;
  mediaUrl: string | null;
};

const statusOptions = [
  {
    value: "DRAFT" as const,
    label: "Brouillon",
    description: "Enregistré, invisible sur le site.",
  },
  {
    value: "PUBLISHED" as const,
    label: "Publié",
    description: "Visible immédiatement sur le site.",
  },
  {
    value: "ARCHIVED" as const,
    label: "Archivé",
    description: "Conservé hors des listes publiques.",
  },
];

function toLocalInput(value: string | null | undefined) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (n: number) => String(n).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const emptyForm: NewsForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  status: "DRAFT",
  spaceId: "",
  isEvent: false,
  eventStartAt: "",
  eventEndAt: "",
  mediaId: null,
  mediaUrl: null,
};

/* ============================================================
   PAGE
============================================================ */

export function NewsEditor({ slug }: { slug: string | null }) {
  const router = useRouter();
  const editing = slug !== null;

  const [form, setForm] = useState<NewsForm>(emptyForm);
  const [spaces, setSpaces] = useState<SpaceOption[]>([]);
  const [spacesError, setSpacesError] = useState(false);

  const [loading, setLoading] = useState(editing);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [created, setCreated] =
    useState<CreatedNews | null>(null);

  const loadSpaces = useCallback(async () => {
    try {
      const response = await fetch("/api/spaces", {
        method: "GET",
        cache: "no-store",
      });

      setSpacesError(false);

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error("spaces");
      }

      setSpaces(
        (payload?.spaces ?? [])
          .map((space: SpaceOption) => ({
            id: space.id,
            name: space.name,
            slug: space.slug,
            type: space.type,
          }))
          .sort((a: SpaceOption, b: SpaceOption) =>
            a.name.localeCompare(b.name, "fr")
          )
      );
    } catch {
      setSpacesError(true);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await loadSpaces();
    })();
  }, [loadSpaces]);

  /* En édition, le formulaire se remplit depuis l'article déjà en
     base ; les dates arrivent en ISO et se reformatent pour les
     champs datetime-local. */
  useEffect(() => {
    if (!slug) return;

    let alive = true;

    (async () => {
      try {
        const response = await fetch(
          `/api/news/${encodeURIComponent(slug)}`,
          { cache: "no-store" }
        );

        const payload = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error("news");
        }

        if (!alive) return;

        const news = payload?.news;

        setForm({
          title: news.title ?? "",
          slug: news.slug ?? "",
          excerpt: news.excerpt ?? "",
          content: news.content ?? "",
          status:
            news.status === "PUBLISHED" || news.status === "ARCHIVED"
              ? news.status
              : "DRAFT",
          spaceId: news.space?.id ?? "",
          isEvent: Boolean(news.eventStartAt || news.eventEndAt),
          eventStartAt: toLocalInput(news.eventStartAt),
          eventEndAt: toLocalInput(news.eventEndAt),
          mediaId: news.image?.id ?? null,
          mediaUrl: news.image?.url ?? null,
        });
      } catch {
        if (alive) {
          setError("Impossible de charger cette publication.");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [slug]);

  /* --------------------------------------------------------
     SOUMISSION — POST /api/news
  -------------------------------------------------------- */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);

    if (!form.title.trim() || !form.content.trim()) {
      setError(
        "Une actualité nécessite au moins un titre et un contenu."
      );

      return;
    }

    if (
      form.isEvent &&
      form.eventStartAt &&
      form.eventEndAt &&
      new Date(form.eventEndAt) < new Date(form.eventStartAt)
    ) {
      setError("La date de fin doit suivre la date de début.");
      return;
    }

    const payload: Record<string, unknown> = {
      title: form.title.trim(),
      content: form.content.trim(),
      status: form.status,
      excerpt: form.excerpt.trim(),
      spaceId: form.spaceId || null,
      mediaId: form.mediaId,
    };

    /* Le slug n'est envoyé que si l'éditeur l'a saisi :
       sinon l'API le déduit du titre. */
    if (form.slug.trim()) {
      payload.slug = form.slug.trim();
    }

    if (form.isEvent) {
      if (form.eventStartAt) {
        payload.eventStartAt = new Date(
          form.eventStartAt
        ).toISOString();
      }

      if (form.eventEndAt) {
        payload.eventEndAt = new Date(
          form.eventEndAt
        ).toISOString();
      }
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        editing
          ? `/api/news/${encodeURIComponent(slug)}`
          : "/api/news",
        {
          method: editing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.message ||
            (editing
              ? "Impossible d'enregistrer cette actualité."
              : "Impossible de créer cette actualité.")
        );
      }

      setCreated(result.news);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : editing
            ? "Impossible d'enregistrer cette actualité."
            : "Impossible de créer cette actualité."
      );
    } finally {
      setSubmitting(false);
    }
  }

  /* --------------------------------------------------------
     IMAGE — POST /api/uploads
  -------------------------------------------------------- */

  async function handleCoverChange(file: File | null) {
    if (!file) return;

    setError(null);

    try {
      setUploading(true);

      const data = new FormData();
      data.append("file", file);
      data.append("category", "news");
      data.append(
        "alt",
        form.title.trim()
          ? `${form.title.trim()} — NUBI`
          : file.name
      );

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: data,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          payload?.message ||
            "L'image n'a pas pu être téléversée."
        );
      }

      setForm((current) => ({
        ...current,
        mediaId: payload.media.id,
        mediaUrl: payload.media.url,
      }));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "L'image n'a pas pu être téléversée."
      );
    } finally {
      setUploading(false);
    }
  }

  /* ============================================================
     RENDU — CONFIRMATION
  ============================================================ */

  if (created) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-[760px]">
          <div className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white">
            <div className="flex items-center gap-3 border-b border-black/[0.06] bg-[#1C1B1A] px-6 py-5 text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4A44B] text-[#1C1B1A]">
                <Check size={16} strokeWidth={2} />
              </div>

              <div>
                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/40">
                  Enregistré
                </p>

                <h1 className="mt-1 text-[16px] font-medium tracking-[-0.02em]">
                  {editing ? "Actualité enregistrée" : "Actualité créée"}
                </h1>
              </div>
            </div>

            <div className="flex gap-5 px-6 py-6">
              <div className="h-[92px] w-[130px] shrink-0 overflow-hidden rounded-[12px] bg-black/[0.05]">
                {created.image?.url ? (
                  <img
                    src={created.image.url}
                    alt={created.image.alt ?? created.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-black/20">
                    <ImageOff size={20} strokeWidth={1.5} />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/[0.05] px-2.5 py-1 text-[9px] font-medium text-black/55">
                    {
                      statusOptions.find(
                        (option) =>
                          option.value === created.status
                      )?.label ?? created.status
                    }
                  </span>

                  {created.eventStartAt && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[9px] font-medium text-black/50">
                      <CalendarDays size={10} strokeWidth={1.7} />
                      Événement
                    </span>
                  )}

                  {created.space && (
                    <span className="rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[9px] font-medium text-black/50">
                      {created.space.name}
                    </span>
                  )}
                </div>

                <h2 className="mt-2.5 text-[17px] font-medium tracking-[-0.02em]">
                  {created.title}
                </h2>

                <p className="mt-1.5 text-[11px] text-black/40">
                  slug&nbsp;
                  <code className="rounded bg-black/[0.05] px-1.5 py-0.5 text-[11px]">
                    {created.slug}
                  </code>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-black/[0.06] px-6 py-5">
              <Link
                href={`/events/${created.slug}`}
                target="_blank"
                className="flex h-10 items-center gap-2 rounded-full bg-[#1C1B1A] px-5 text-[11px] font-medium text-white transition hover:bg-black"
              >
                <Eye size={14} />
                Voir la publication
              </Link>

              <Link
                href="/admin/news"
                className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-5 text-[11px] font-medium text-black/60 transition hover:border-black/20 hover:text-black"
              >
                <ArrowLeft size={14} />
                Toutes les actualités
              </Link>

              {!editing && (
                <button
                  type="button"
                  onClick={() => {
                    setCreated(null);
                    setForm(emptyForm);
                    router.refresh();
                  }}
                  className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-5 text-[11px] font-medium text-black/60 transition hover:border-black/20 hover:text-black"
                >
                  <Plus size={14} />
                  Nouvelle publication
                </button>
              )}
            </div>
          </div>

          <p className="mt-5 text-[11px] leading-5 text-black/35">
            {editing
              ? "Les modifications sont enregistrées en base et visibles immédiatement sur le site."
              : "La fiche est enregistrée en base. Pour la corriger, ouvrez-la depuis la liste des actualités."}
          </p>
        </div>
      </div>
    );
  }

  /* ============================================================
     RENDU — FORMULAIRE
  ============================================================ */

  if (loading) {
    return (
      <div className="px-5 py-16 text-center text-[12px] text-black/40 sm:px-7">
        Chargement de la publication…
      </div>
    );
  }

  const selectedSpace = spaces.find(
    (space) => space.id === form.spaceId
  );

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
                Actualités
              </span>
            </div>

            <h1 className="text-[32px] font-medium tracking-[-0.035em] text-[#1C1B1A] sm:text-[38px]">
              {editing ? "Modifier la publication" : "Nouvelle publication"}
            </h1>

            <p className="mt-2 max-w-xl text-[13px] leading-6 text-black/45">
              {editing
                ? "Ajustez le titre, le contenu, l'image ou le statut. Rien n'est publié avant que le statut ne passe à « Publié »."
                : "Rédigez une actualité ou un rendez-vous de NUBI. Tant que le statut reste « Brouillon », rien n'apparaît sur le site."}
            </p>
          </div>

          <Link
            href="/admin/news"
            className="flex h-10 items-center gap-2 self-start rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/60 transition hover:border-black/20 hover:text-black"
          >
            <ArrowLeft size={14} />
            Retour aux actualités
          </Link>
        </header>

        <div className="mt-8 grid gap-7 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.75fr)]">
          {/* ------------------------------------------------
              FORMULAIRE
          ------------------------------------------------ */}

          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white"
          >
            <div className="border-b border-black/[0.06] px-6 py-5">
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                Publication
              </p>

              <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">
                Contenu
              </h2>
            </div>

            <div className="space-y-5 px-6 py-6">
              <Field
                label="Titre"
                required
                value={form.title}
                onChange={(value) =>
                  setForm({ ...form, title: value })
                }
                placeholder="NUBI Sunset Session"
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Slug"
                  value={form.slug}
                  onChange={(value) =>
                    setForm({
                      ...form,
                      slug: value
                        .toLowerCase()
                        .replace(/\s+/g, "-")
                        .replace(/[^a-z0-9-]/g, ""),
                    })
                  }
                  placeholder={
                    form.title.trim()
                      ? "généré depuis le titre"
                      : "nubi-sunset-session"
                  }
                  hint="Laissez vide : l'API déduit le slug du titre et évite les doublons."
                />

                <SelectField
                  label="Espace concerné"
                  value={form.spaceId}
                  onChange={(value) =>
                    setForm({ ...form, spaceId: value })
                  }
                  error={spacesError}
                  onRetry={loadSpaces}
                >
                  <option value="">Aucun univers précis</option>

                  {spaces.map((space) => (
                    <option
                      key={space.id}
                      value={space.id}
                    >
                      {space.name}
                    </option>
                  ))}
                </SelectField>
              </div>

              <Field
                label="Chapô"
                value={form.excerpt}
                onChange={(value) =>
                  setForm({ ...form, excerpt: value })
                }
                placeholder="Une ou deux phrases reprises dans les listes et les cartes."
                textarea
                rows={2}
                hint="Optionnel — affiché sous le titre sur le site."
              />

              <Field
                label="Contenu"
                required
                value={form.content}
                onChange={(value) =>
                  setForm({ ...form, content: value })
                }
                placeholder="Le texte complet de la publication."
                textarea
                rows={10}
                hint="Texte brut : la mise en forme se fait à l'affichage."
              />

              {/* --------------------------------------------
                  RENDEZ-VOUS
              -------------------------------------------- */}

              <div className="rounded-[14px] border border-black/[0.07] bg-black/[0.015] p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={form.isEvent}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        isEvent: event.target.checked,
                        eventStartAt: event.target.checked
                          ? form.eventStartAt
                          : "",
                        eventEndAt: "",
                      })
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#D4A44B]"
                  />

                  <span>
                    <span className="flex items-center gap-2 text-[12px] font-medium text-black/75">
                      <CalendarDays
                        size={13}
                        strokeWidth={1.6}
                        className="text-[#A27820]"
                      />
                      C&apos;est un rendez-vous
                    </span>

                    <span className="mt-1 block text-[10px] leading-5 text-black/40">
                      Renseignez les dates : la publication sera
                      signalée comme événement dans les listes.
                    </span>
                  </span>
                </label>

                {form.isEvent && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Début"
                      type="datetime-local"
                      value={form.eventStartAt}
                      onChange={(value) =>
                        setForm({
                          ...form,
                          eventStartAt: value,
                        })
                      }
                    />

                    <Field
                      label="Fin"
                      type="datetime-local"
                      value={form.eventEndAt}
                      onChange={(value) =>
                        setForm({
                          ...form,
                          eventEndAt: value,
                        })
                      }
                    />
                  </div>
                )}
              </div>

              {/* --------------------------------------------
                  IMAGE
              -------------------------------------------- */}

              <div>
                <span className="mb-2 block text-[9px] font-medium uppercase tracking-[0.2em] text-black/40">
                  Image à la une
                </span>

                <div className="flex flex-col gap-4 rounded-[14px] border border-black/[0.07] bg-black/[0.015] p-4 sm:flex-row sm:items-center">
                  <div className="h-[76px] w-[120px] shrink-0 overflow-hidden rounded-[10px] bg-black/[0.06]">
                    {form.mediaUrl ? (
                      <img
                        src={form.mediaUrl}
                        alt={form.title || "Couverture"}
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
                      {form.mediaId
                        ? "Image téléversée — elle sera liée à l'enregistrement"
                        : "Aucune image choisie"}
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-black/35">
                      JPEG, PNG, WEBP ou AVIF — 10 Mo maximum.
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
                      {uploading ? "Envoi…" : "Téléverser"}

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

                    {form.mediaId && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            mediaId: null,
                            mediaUrl: null,
                          })
                        }
                        className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/45 transition hover:border-[#A9444E]/30 hover:text-[#A9444E]"
                      >
                        <ImageOff size={14} />
                        Retirer
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* --------------------------------------------
                  STATUT
              -------------------------------------------- */}

              <div>
                <span className="mb-2 block text-[9px] font-medium uppercase tracking-[0.2em] text-black/40">
                  Statut à l&apos;enregistrement
                </span>

                <div className="grid gap-2 sm:grid-cols-3">
                  {statusOptions.map((option) => {
                    const active =
                      form.status === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            status: option.value,
                          })
                        }
                        className={`rounded-[12px] border px-4 py-3 text-left transition ${
                          active
                            ? "border-[#D4A44B]/50 bg-[#D4A44B]/[0.08]"
                            : "border-black/[0.08] bg-white hover:border-black/20"
                        }`}
                      >
                        <p
                          className={`text-[11px] font-medium ${
                            active
                              ? "text-[#A27820]"
                              : "text-black/65"
                          }`}
                        >
                          {option.label}
                        </p>

                        <p className="mt-1 text-[10px] leading-5 text-black/35">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <p className="flex items-start gap-3 rounded-[12px] border border-[#A9444E]/25 bg-[#FBECEE] px-4 py-3 text-[12px] leading-5 text-[#8C3A42]">
                  <AlertCircle
                    size={14}
                    className="mt-0.5 shrink-0"
                  />
                  {error}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] px-6 py-5">
              <p className="text-[10px] text-black/35">
                {form.status === "PUBLISHED"
                  ? "Création visible immédiatement sur le site."
                  : "Création enregistrée sans publication."}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm(emptyForm);
                    setError(null);
                  }}
                  disabled={submitting}
                  className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/55 transition hover:border-black/20 hover:text-black disabled:opacity-40"
                >
                  Vider le formulaire
                </button>

                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="flex h-10 items-center gap-2 rounded-full bg-[#1C1B1A] px-5 text-[11px] font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? (
                    <LoaderCircle
                      size={14}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={14} />
                  )}
                  {submitting
                    ? "Enregistrement…"
                    : editing
                      ? "Enregistrer les modifications"
                      : "Créer la publication"}
                </button>
              </div>
            </div>
          </form>

          {/* ------------------------------------------------
              APERÇU
          ------------------------------------------------ */}

          <aside className="space-y-7">
            <section className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white">
              <div className="border-b border-black/[0.06] px-6 py-5">
                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                  Aperçu
                </p>

                <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">
                  Rendu de la fiche
                </h2>
              </div>

              <div className="h-[150px] bg-black/[0.05]">
                {form.mediaUrl ? (
                  <img
                    src={form.mediaUrl}
                    alt={form.title || "Aperçu"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-black/20">
                    <FileText size={22} strokeWidth={1.5} />
                  </div>
                )}
              </div>

              <div className="px-6 py-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/[0.05] px-2.5 py-1 text-[9px] font-medium text-black/55">
                    {
                      statusOptions.find(
                        (option) =>
                          option.value === form.status
                      )?.label
                    }
                  </span>

                  {form.isEvent &&
                    form.eventStartAt && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[9px] font-medium text-black/50">
                        <CalendarDays
                          size={10}
                          strokeWidth={1.7}
                        />
                        {formatEventRange(
                          form.eventStartAt,
                          form.eventEndAt
                        )}
                      </span>
                    )}

                  {selectedSpace && (
                    <span className="rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[9px] font-medium text-black/50">
                      {selectedSpace.name}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-[15px] font-medium tracking-[-0.02em] text-black/80">
                  {form.title.trim() ||
                    "Titre de la publication"}
                </p>

                <p className="mt-1.5 line-clamp-3 text-[11px] leading-5 text-black/40">
                  {form.excerpt.trim() ||
                    form.content
                      .trim()
                      .slice(0, 160) ||
                    "Le chapô ou les premières lignes du contenu s'afficheront ici."}
                </p>
              </div>
            </section>

            <section className="rounded-[18px] border border-black/[0.07] bg-[#1C1B1A] px-6 py-5 text-white">
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/30">
                Bon à savoir
              </p>

              <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">
                Ce que l&apos;API accepte
              </h2>

              <ul className="mt-4 space-y-2.5 text-[11px] leading-5 text-white/45">
                <li className="flex gap-2.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A44B]" />
                  Titre et contenu sont obligatoires ; le reste
                  est optionnel.
                </li>

                <li className="flex gap-2.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A44B]" />
                  Un slug déjà pris est automatiquement suffixé
                  par l&apos;API (-2, -3…).
                </li>

                <li className="flex gap-2.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A44B]" />
                  La publication immédiate se déclenche avec le
                  statut « Publié » : la date de publication est
                  alors posée par le serveur.
                </li>

                <li className="flex gap-2.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A44B]" />
                  La rubrique affichée sur « À la une » et la
                  mise en avant existent dans le modèle de
                  données mais l&apos;API de création ne les
                  accepte pas encore : elles ne peuvent donc pas
                  être réglées ici.
                </li>
              </ul>

              <Link
                href="/admin/news"
                className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-medium text-[#D4A44B] transition hover:text-white"
              >
                Consulter les publications
                <ArrowUpRight size={12} />
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   CHAMPS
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
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  textarea?: boolean;
  rows?: number;
  type?: string;
}) {
  const labelClass =
    "mb-2 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-black/40";

  const fieldClass =
    "w-full rounded-[12px] border border-black/[0.09] bg-white px-4 text-[12px] text-black/80 outline-none transition placeholder:text-black/25 focus:border-[#D4A44B]/60";

  return (
    <label className="block">
      <span className={labelClass}>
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
          className={`${fieldClass} resize-y py-3 leading-6`}
        />
      ) : (
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`h-[42px] ${fieldClass}`}
        />
      )}

      {hint && (
        <span className="mt-1.5 block text-[10px] leading-4 text-black/30">
          {hint}
        </span>
      )}
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
  error,
  onRetry,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  error: boolean;
  onRetry: () => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-black/40">
        {label}
      </span>

      <select
        value={value}
        disabled={error}
        onChange={(event) => onChange(event.target.value)}
        className="h-[42px] w-full rounded-[12px] border border-black/[0.09] bg-white px-3 text-[12px] text-black/80 outline-none transition focus:border-[#D4A44B]/60 disabled:opacity-50"
      >
        {children}
      </select>

      {error ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1.5 text-[10px] font-medium text-[#A27820] transition hover:text-black"
        >
          Les espaces n&apos;ont pas pu être chargés — réessayer
        </button>
      ) : (
        <span className="mt-1.5 block text-[10px] text-black/30">
          rattache la publication à un univers
        </span>
      )}
    </label>
  );
}

/* ============================================================
   FORMATTERS
============================================================ */

function formatEventRange(start: string, end: string) {
  const formatter = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const startLabel = formatter
    .format(new Date(start))
    .replace(".", "");

  if (!end) {
    return startLabel;
  }

  const endLabel = formatter
    .format(new Date(end))
    .replace(".", "");

  return `${startLabel} → ${endLabel}`;
}
