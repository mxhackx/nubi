"use client";

/* -------------------------------------------------------------------------- */
/*                     CONSOLE — FICHE D'ACTUALITÉ                            */
/* -------------------------------------------------------------------------- */
/*
 * Une seule fiche pour les deux verbes : `POST /api/news` à la création,
 * `PATCH /api/news/<slug>` à la modification. Le statut n'est jamais dans le
 * corps de la fiche quand l'article existe déjà — publier, archiver ou
 * remettre en brouillon est un geste à part, parce que c'est lui qui pose
 * `publishedAt` côté serveur. Écrire la date à la main depuis ici serait
 * mentir sur l'heure du site.
 *
 * Ce que la base impose et que la fiche dit :
 *
 *   - Un article naît `DRAFT` si la création ne choisit pas son statut. Les
 *     deux boutons du bas le décident donc explicitement.
 *   - `title` et `content` obligatoires : la route refuse une actualité sans
 *     les deux, en création comme en modification (un titre vide y renvoie un
 *     400, jamais une colonne vidée).
 *   - Le texte se rend paragraphe par paragraphe sur la fiche événement : une
 *     ligne vide les sépare. Ce n'est pas du markdown, et la fiche ne promet
 *     pas de mise en forme.
 *   - `excerpt` est le chapeau, `category` le surtitre. Les deux s'écrivent
 *     `null` quand la case est vide, et le surtitre se borne à 60 caractères
 *     comme la route.
 *   - Une illustration neuve à chaque fois (`imageId` est unique en base) :
 *     « Retirer » détache le média, « Remplacer » en envoie un autre.
 *   - Les dates se vident (`null`) mais ne se laissent pas à moitié pleines :
 *     la route rejette une date de fin antérieure à la date de début.
 *   - `registrationCapacity` est la jauge d'une soirée qui prend des noms.
 *     Elle s'écrit en PERSONNES, convives compris, et une case vide la retire
 *     (`null`) : la soirée n'a alors pas de limite. Ce n'est pas un compteur —
 *     les inscrits sont une somme de messages reçus, que la route publique
 *     calcule à la lecture.
 */

import Link from "next/link";
import { useState } from "react";

import {
  localInputValue,
  type ConsoleNews,
  type ConsoleSpace,
  type NewsStatus,
} from "@/lib/admin/console";
import { SPACE_LABELS } from "@/lib/nubi/api";
import { CAPACITE_PLAFOND } from "@/lib/nubi/inscriptions";
import {
  Button,
  Drawer,
  ErrorNote,
  Field,
  Input,
  Select,
  Textarea,
} from "../ui";
import { UploadControl, mediaOf, type MediaValue } from "../upload";

const CATEGORY_CEILING = 60;

/* Les trois gestes d'état, dans l'ordre du parcours éditorial. L'écran les
   filtre sur l'état courant : on ne propose jamais de publier ce qui l'est
   déjà. */
const GESTURES: {
  status: NewsStatus;
  label: string;
  variant: "primary" | "secondary" | "ghost";
}[] = [
  { status: "PUBLISHED", label: "Publier", variant: "primary" },
  { status: "DRAFT", label: "Remettre en brouillon", variant: "secondary" },
  { status: "ARCHIVED", label: "Archiver", variant: "ghost" },
];

type NewsFormState = {
  title: string;
  category: string;
  excerpt: string;
  content: string;
  spaceId: string;
  slug: string;
  eventStartAt: string;
  eventEndAt: string;
  /* Écrit comme une saisie de texte, pas comme un nombre : une case vidée
     doit valoir « pas de jauge », et un `<input type="number">` vidé rend
     `""` de toute façon. La conversion se fait seulement à l'envoi. */
  registrationCapacity: string;
  featured: boolean;
  media: MediaValue | null;
};

export function NewsForm({
  news,
  spaces,
  error,
  isBusy,
  onClose,
  onSubmit,
  onStatus,
}: {
  news: ConsoleNews | null;
  spaces: ConsoleSpace[];
  error: string | null;
  isBusy: boolean;
  onClose: () => void;
  onSubmit: (
    body: Record<string, unknown>,
    news: ConsoleNews | null
  ) => Promise<ConsoleNews | null>;
  /* Réservé à l'article déjà écrit : un statut se pose ou se lève, il ne
     s'accompagne jamais d'une correction de texte dans la même écriture. */
  onStatus: (status: NewsStatus) => Promise<ConsoleNews | null>;
}) {
  const [form, setForm] = useState<NewsFormState>(() =>
    news
      ? {
          title: news.title,
          category: news.category ?? "",
          excerpt: news.excerpt ?? "",
          content: news.content,
          spaceId: news.spaceId ?? news.space?.id ?? "",
          slug: news.slug,
          eventStartAt: localInputValue(news.eventStartAt),
          eventEndAt: localInputValue(news.eventEndAt),
          registrationCapacity:
            news.registrationCapacity === null
              ? ""
              : String(news.registrationCapacity),
          featured: news.featured,
          media: mediaOf(news.image),
        }
      : {
          title: "",
          category: "",
          excerpt: "",
          content: "",
          spaceId: "",
          slug: "",
          eventStartAt: "",
          eventEndAt: "",
          registrationCapacity: "",
          featured: false,
          media: null,
        }
  );

  const [localError, setLocalError] = useState<string | null>(null);

  function set<K extends keyof NewsFormState>(
    key: K,
    value: NewsFormState[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  /* Le corps ne porte jamais une case restée identique à elle-même quand
     cette case a une adresse : `newSlug` égal au slug courant ferait chercher
     la route pour rien, et une chaîne vide la ferait répondre 400. */
  function bodyOf(status?: NewsStatus) {
    const body: Record<string, unknown> = {
      title: form.title.trim(),
      content: form.content.trim(),
      category: form.category.trim(),
      excerpt: form.excerpt.trim(),
      /* `null` détache : l'espace, la date ou l'illustration peuvent repartir
         de la ligne sans que la route voie une chaîne vide. */
      spaceId: form.spaceId || null,
      eventStartAt: form.eventStartAt || null,
      eventEndAt: form.eventEndAt || null,
      /* Une case vidée retire la jauge : `null`, jamais `0`, qui serait lu
         comme une place déjà prise. */
      registrationCapacity: form.registrationCapacity.trim()
        ? Number(form.registrationCapacity)
        : null,
      featured: form.featured,
      mediaId: form.media?.id ?? null,
    };

    if (status) body.status = status;

    const slug = form.slug.trim();

    if (news) {
      if (slug && slug !== news.slug) body.newSlug = slug;
    } else if (slug) {
      body.slug = slug;
    }

    return body;
  }

  function checks() {
    if (!form.title.trim()) {
      return "Le titre est obligatoire.";
    }

    if (!form.content.trim()) {
      return "Le contenu est obligatoire : la route refuse une actualité sans texte.";
    }

    if (form.category.length > CATEGORY_CEILING) {
      return `La rubrique est un surtitre : ${CATEGORY_CEILING} caractères au maximum.`;
    }

    if (
      form.eventStartAt &&
      form.eventEndAt &&
      new Date(form.eventEndAt) < new Date(form.eventStartAt)
    ) {
      return "La date de fin doit suivre la date de début.";
    }

    /* La route tient la même borne (`lireCapacite`) : un décimal ou un zéro
       serait refusé en 400, donc la fiche le dit avant l'envoi. */
    const places = form.registrationCapacity.trim();

    if (places) {
      const nombre = Number(places);

      if (
        !Number.isInteger(nombre) ||
        nombre < 1 ||
        nombre > CAPACITE_PLAFOND
      ) {
        return `Les places sont un entier entre 1 et ${CAPACITE_PLAFOND}, ou une case vide.`;
      }
    }

    return null;
  }

  async function submit(status?: NewsStatus) {
    const problem = checks();

    setLocalError(problem);

    if (problem) return;

    const saved = await onSubmit(bodyOf(status), news);

    if (saved) onClose();
  }

  return (
    <Drawer
      open
      title={news ? news.title : "Nouvelle actualité"}
      note={
        news ? (
          /* L'adresse se vérifie dans un autre onglet : la console garde la
             fiche ouverte, et le contrôlé ne remplace pas l'enregistré. */
          <Link
            href={`/events/${news.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-console-accent hover:underline"
          >
            {`/events/${news.slug} sur le site`}
          </Link>
        ) : (
          "Un article naît brouillon : rien ne part sur le site sans un geste d'ici."
        )
      }
      onClose={onClose}
      footer={
        news ? (
          <div className="flex flex-wrap items-center gap-2">
            {GESTURES.filter((gesture) => gesture.status !== news.status).map(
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
              <Button size="sm" variant="primary" disabled={isBusy} onClick={() => submit()}>
                Enregistrer la fiche
              </Button>
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button size="sm" disabled={isBusy} onClick={() => submit("DRAFT")}>
              Enregistrer en brouillon
            </Button>

            <Button size="sm" variant="primary" disabled={isBusy} onClick={() => submit("PUBLISHED")}>
              Créer et publier
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-4">
        <ErrorNote>{localError ?? error}</ErrorNote>

        <Field label="Titre" htmlFor="news-title">
          <Input
            id="news-title"
            value={form.title}
            onChange={(event) => set("title", event.target.value)}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Rubrique"
            htmlFor="news-category"
            hint={`Surtitre de la fiche et filtre de /blog · ${CATEGORY_CEILING} caractères.`}
          >
            <Input
              id="news-category"
              value={form.category}
              placeholder="Sunset, Live, Dining…"
              onChange={(event) => set("category", event.target.value)}
            />
          </Field>

          <Field label="Espace" htmlFor="news-space">
            <Select
              id="news-space"
              value={form.spaceId}
              onChange={(event) => set("spaceId", event.target.value)}
            >
              <option value="">Aucun espace</option>

              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} · {SPACE_LABELS[space.type]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field
          label="Chapeau"
          htmlFor="news-excerpt"
          hint="Le résumé que montrent la liste du blog et l'accueil."
        >
          <Textarea
            id="news-excerpt"
            rows={2}
            value={form.excerpt}
            onChange={(event) => set("excerpt", event.target.value)}
          />
        </Field>

        <Field
          label="Contenu"
          htmlFor="news-content"
          hint="Une ligne vide sépare deux paragraphes ; la fiche événement les rend dans cet ordre."
        >
          <Textarea
            id="news-content"
            rows={12}
            value={form.content}
            onChange={(event) => set("content", event.target.value)}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Début du rendez-vous" htmlFor="news-start">
            <Input
              id="news-start"
              type="datetime-local"
              value={form.eventStartAt}
              onChange={(event) => set("eventStartAt", event.target.value)}
            />
          </Field>

          <Field label="Fin du rendez-vous" htmlFor="news-end">
            <Input
              id="news-end"
              type="datetime-local"
              value={form.eventEndAt}
              onChange={(event) => set("eventEndAt", event.target.value)}
            />
          </Field>
        </div>

        <p className="text-[12px] leading-5 text-console-note">
          Les deux dates sont libres : une actualité sans date de rendez-vous
          se range sur sa date de publication.
        </p>

        <Field
          label="Places"
          htmlFor="news-places"
          hint={`Le total de personnes, convives compris. Vide, la soirée n'a pas de jauge : elle prend des noms tant qu'on en donne. La fiche publique affiche alors les places restantes, puis « Complet » et ferme le formulaire.`}
        >
          <Input
            id="news-places"
            type="number"
            min={1}
            max={CAPACITE_PLAFOND}
            step={1}
            inputMode="numeric"
            value={form.registrationCapacity}
            placeholder="Pas de limite"
            onChange={(event) =>
              set("registrationCapacity", event.target.value)
            }
          />
        </Field>

        <Field
          label="Adresse"
          htmlFor="news-slug"
          hint="Laisser vide à la création : le titre la fabrique. Elle est unique, et la changer casse les liens déjà partagés."
        >
          <Input
            id="news-slug"
            value={form.slug}
            placeholder="soiree-sunset"
            onChange={(event) => set("slug", event.target.value)}
          />
        </Field>

        <UploadControl
          category="news"
          label={news ? "Remplacer l'illustration" : "Illustration"}
          value={form.media}
          onChange={(media) => set("media", media)}
        />

        <label className="flex items-start gap-2.5 rounded-lg border border-console-line bg-console-fond px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(event) => set("featured", event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-console-accent"
          />

          <span className="text-[12px] leading-5 text-console-note">
            À la une. Coché, l&apos;article tient le carreau principal de la
            liste du blog — le premier de ceux qui portent la marque — et passe
            en tête des rendez-vous sur l&apos;accueil. Sans cette marque,
            c&apos;est le premier article de la liste qui prend le carreau.
          </span>
        </label>
      </div>
    </Drawer>
  );
}
