"use client";

import { Check, ChevronDown, Minus, Plus, Send } from "lucide-react";
import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { registerForEvent } from "@/lib/nubi/api";
import { placesRestantes } from "@/lib/nubi/inscriptions";

/* =========================================================
   L'INSCRIPTION À UN ÉVÉNEMENT

   ORDRE DU 2026-10-29 — « il faut rajouter la possibilite de s'inscrire a
   certains evenements. » Le composant ne juge pas l'éligibilité : la fiche
   d'un rendez-vous ne le monte que là où `surInscription` a dit oui, et
   la route rejoue la règle de son côté (409). Un formulaire qui déciderait
   tout seul finirait par contredire la base.

   Les écritures passent par les rôles (`text-ivoire`, `text-or`,
   `nubi-saisie`) : la bande qui le reçoit porte sa portée — table, club,
   agenda — et le formulaire s'y accorde sans retouche. La saisie n'a pas
   de fond : loi de la maison, un champ se cerne, il ne se peint pas.
========================================================= */

const CONVIVES_MIN = 1;
const CONVIVES_MAX = 10;

const labelClasses =
  "mb-3 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60";

const inputClasses = "nubi-saisie w-full px-4 py-3.5 text-sm";

type Etat =
  | { statut: "repos" }
  | { statut: "envoi" }
  | { statut: "recu" }
  | { statut: "refus"; message: string };

export function InscriptionEvenement({
  slug,
  avecNote = false,
  capacite = null,
  inscrits = 0,
  soirees,
  soiree,
  surSoiree,
  visuel = null,
}: {
  slug: string;
  /* La note libre n'a pas sa place dans une privatisation — on demande le
     projet, pas une remarque — mais sert un dîner ou un plateau. */
  avecNote?: boolean;
  /* La jauge, telle que la fiche l'a lue en base : total posé par l'équipe,
     et personnes déjà inscrites (convives compris). Le calcul des places est
     celui de `placesRestantes`, donc le même que la route applique. */
  capacite?: number | null;
  inscrits?: number;
  /* ORDRE DU 2026-10-30 — « il est préférable de faire une unique page
     events/inscription, et là tu mets l'événement, si possible l'image et les
     inputs, tout ça dans le form ». Sur cette page, le rendez-vous se choisit
     DEDANS : `soirees` ouvre le sélecteur, `soiree` + `surSoiree` le tiennent,
     et `visuel` cadre la soirée retenue à côté des champs.

     Rien de cela n'est exigé : la fiche d'un seul rendez-vous — et tout autre
     appel — rend sa colonne pleine, sans sélecteur ni cadre, comme avant. */
  soirees?: { slug: string; titre: string; date: string }[];
  soiree?: string;
  surSoiree?: (slug: string) => void;
  visuel?: {
    src: string;
    alt: string;
    titre: string;
    date: string;
    lieu?: string;
  } | null;
}) {
  const places = placesRestantes(capacite, inscrits);

  /* Le compte de convives ne peut pas dépasser ce qu'il reste : la butée du
     stepper est la jauge, plafonnée à dix personnes par inscription. */
  const plafond = Math.min(CONVIVES_MAX, places.restantes ?? CONVIVES_MAX);
  const depart = Math.max(CONVIVES_MIN, Math.min(2, plafond));

  const [name, setName] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [guests, setGuests] = useState(depart);
  const [note, setNote] = useState("");
  const [etat, setEtat] = useState<Etat>({ statut: "repos" });

  const envoi = etat.statut === "envoi";

  const convives = (pas: number) =>
    setGuests((courant) =>
      Math.min(plafond, Math.max(CONVIVES_MIN, courant + pas))
    );

  async function inscrire(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();

    if (envoi) return;

    setEtat({ statut: "envoi" });

    try {
      await registerForEvent(slug, {
        name: name.trim(),
        phone: telephone.trim(),
        email: email.trim() || undefined,
        guests,
        message: note.trim() || undefined,
      });

      setEtat({ statut: "recu" });
      setName("");
      setTelephone("");
      setEmail("");
      setGuests(depart);
      setNote("");
    } catch (erreur) {
      /* Un 409 est une réponse, pas une panne : la soirée ne prend plus de
         noms. On le dit tel quel plutôt que d'inviter à réessayer. */
      const message =
        erreur instanceof Error ? erreur.message : "";

      setEtat({
        statut: "refus",
        message: /inscription/i.test(message) && /pas/i.test(message)
          ? "Les inscriptions sont closes pour ce rendez-vous."
          : message ||
            "Impossible d'enregistrer l'inscription, veuillez réessayer.",
      });
    }
  }

  if (etat.statut === "recu") {
    return (
      <div className="flex items-start gap-4 border border-ivoire/15 px-6 py-6">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-or/40 text-or">
          <Check className="h-4 w-4" strokeWidth={1.5} />
        </span>

        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-or">
            Inscription reçue
          </p>

          <p className="mt-2 max-w-md text-sm leading-7 text-ivoire/70">
            Votre nom est sur la liste. L&apos;équipe vous rappelle sur le
            numéro laissé pour confirmer la table.
          </p>
        </div>
      </div>
    );
  }

  /* La jauge atteinte : la soirée ne prend plus de noms, et le formulaire ne
     s'affiche pas pour être refusé. Une phrase centrée, pas un cadre à coche :
     la maison ne félicite personne d'être arrivé trop tard.

     Garde `!soirees` : sur la page unique, le sélecteur reste ouvert même
     quand la soirée choisie est pleine — c'est une autre soirée qu'on vise,
     pas un refus. Seule la fiche isolée, sans choix, peut éteindre son
     formulaire. */
  if (places.complet && !soirees) {
    return (
      <div className="mx-auto max-w-md text-center">
        <p className="text-[10px] uppercase tracking-[0.22em] text-or">
          Complet
        </p>

        <p className="mt-3 text-sm leading-7 text-ivoire/60">
          Les {places.capacite} places de cette soirée sont prises.
          L&apos;équipe garde les rendez-vous suivants sur À la une.
        </p>
      </div>
    );
  }

  /* Les champs tiennent dans un seul fragment : la page unique d'inscription
     les pose à côté du cadre de la soirée, dans le MÊME `<form>`. Sans cadre,
     le fragment se glisse dans le formulaire seul, colonne pleine. */
  const champs = (
    <>
      {places.restantes !== null && (
        /* LE COMPTEUR — une ligne, pas une jauge dessinée : la maison ne
           remplit pas un cadre pour dire un nombre. Le filet qui le sépare
           est celui de la bande, au-dessus : une seule règle, pas deux à
           quinze pixels.

           À zéro, la ligne dit « Complet » et non « 0 place restante » : c'est
           le mot de la fiche, et il se lit d'un regard. Le formulaire reste
           ouvert sous lui — sur la page unique, la soirée pleine n'est qu'un
           nom dans le sélecteur — mais la porte du bas se ferme. */
        <p className="mb-8 flex items-baseline gap-3 text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
          {places.complet ? (
            <span className="font-revolve text-xl leading-none text-or">
              Complet
            </span>
          ) : (
            <>
              <span className="font-revolve text-xl leading-none text-or">
                {places.restantes}
              </span>
              {places.restantes > 1 ? "places restantes" : "place restante"} sur{" "}
              {places.capacite}
            </>
          )}
        </p>
      )}

      <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
        {soirees && soirees.length > 0 && (
          /* LE RENDEZ-VOUS — la page unique prend des noms pour plusieurs
             soirées : le choix entre donc dans la saisie, en première ligne et
             sur les deux colonnes. Une seule soirée dans la liste ? Le
             sélecteur se retire — un choix fermé à une porte n'est pas un
             choix, c'est une étiquette, et la ligne du cadre la dit déjà. */
          <div className="sm:col-span-2">
            <label htmlFor="inscription-soiree" className={labelClasses}>
              Rendez-vous
            </label>

            <div className="relative">
              <select
                id="inscription-soiree"
                value={soiree ?? soirees[0]?.slug ?? ""}
                onChange={(e) => surSoiree?.(e.currentTarget.value)}
                className="nubi-saisie h-[50px] w-full appearance-none px-4 pr-11 text-sm"
              >
                {soirees.map((item) => (
                  <option
                    key={item.slug}
                    value={item.slug}
                    className="bg-white text-encre"
                  >
                    {`${item.titre} — ${item.date}`}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                strokeWidth={1.4}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-metal"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="inscription-nom" className={labelClasses}>
            Nom
          </label>

          <input
            id="inscription-nom"
            type="text"
            autoComplete="name"
            placeholder="Votre nom"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            required
            minLength={2}
            className={inputClasses}
          />
        </div>

        <div>
          <label htmlFor="inscription-telephone" className={labelClasses}>
            Téléphone
          </label>

          <div className="phone-field">
            <PhoneInput
              defaultCountry="bj"
              value={telephone}
              onChange={setTelephone}
              inputProps={{
                id: "inscription-telephone",
                name: "telephone",
                autoComplete: "tel",
                required: true,
                placeholder: "01 90 00 00 00",
              }}
            />
          </div>
        </div>

        <div>
          <label htmlFor="inscription-email" className={labelClasses}>
            Email <span className="normal-case tracking-normal">— facultatif</span>
          </label>

          <input
            id="inscription-email"
            type="email"
            autoComplete="email"
            placeholder="vous@exemple.com"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            className={inputClasses}
          />
        </div>

        <div>
          <span className={labelClasses}>Convives</span>

          {/* Le nombre est un choix fermé (1 à 10) : deux boutons et un
              compte se lisent d'un regard, là où un menu déroulant cache
              les bornes derrière un clic. */}
          <div className="flex h-[50px] items-stretch border border-ivoire/15">
            <button
              type="button"
              onClick={() => convives(-1)}
              disabled={guests <= CONVIVES_MIN}
              aria-label="Un convive de moins"
              className="flex w-12 items-center justify-center text-ivoire/70 transition-colors hover:text-or disabled:opacity-30"
            >
              <Minus className="h-4 w-4" />
            </button>

            <p
              aria-live="polite"
              className="flex flex-1 items-center justify-center gap-2 text-sm text-ivoire"
            >
              <span className="font-revolve text-xl leading-none">
                {guests}
              </span>

              <span className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                {guests > 1 ? "personnes" : "personne"}
              </span>
            </p>

            <button
              type="button"
              onClick={() => convives(1)}
              disabled={guests >= plafond}
              aria-label="Un convive de plus"
              className="flex w-12 items-center justify-center text-ivoire/70 transition-colors hover:text-or disabled:opacity-30"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {avecNote && (
          <div className="sm:col-span-2">
            <label htmlFor="inscription-note" className={labelClasses}>
              Une précision <span className="normal-case tracking-normal">— facultatif</span>
            </label>

            <textarea
              id="inscription-note"
              rows={3}
              placeholder="Allergies, occasion, demande particulière..."
              value={note}
              onChange={(e) => setNote(e.currentTarget.value)}
              className={`${inputClasses} resize-none leading-7`}
            />
          </div>
        )}
      </div>

      {etat.statut === "refus" && (
        <div className="mt-8 border border-lumiere/30 bg-lumiere/10 px-4 py-4 text-sm text-lumiere">
          {etat.message}
        </div>
      )}

      <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-[10px] leading-5 text-ivoire/60">
          L&apos;inscription n&apos;est pas un paiement : l&apos;équipe vous
          rappelle pour confirmer.
        </p>

        <button
          type="submit"
          disabled={envoi || places.complet}
          className="nubi-bouton group inline-flex items-center justify-center gap-3 px-8 py-4 text-[10px] uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

          {envoi ? "Envoi..." : places.complet ? "Complet" : "S'inscrire"}
        </button>
      </div>
    </>
  );

  /* LA PAGE UNIQUE : le cadre de la soirée retenue entre dans le formulaire, à
     côté des champs — l'écriture à gauche, la photographie à droite, comme le
     récapitulatif de `/book`. Le dessin de la carte est celui des rangées de
     rendez-vous : un filet, l'image, sa date, son titre, son lieu. Un visuel
     Une seule fois : c'est ici qu'il se montre, et la page ne le redit pas. */
  if (visuel) {
    return (
      <form
        onSubmit={inscrire}
        className="grid items-start gap-12 md:grid-cols-[1.18fr_0.82fr] md:gap-14"
      >
        <div>{champs}</div>

        <div className="border border-ivoire/15">
          <div className="relative aspect-[4/3] overflow-hidden bg-noir-profond">
            <img
              src={visuel.src}
              alt={visuel.alt}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="px-5 py-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/70">
              {visuel.date}
            </p>

            <p className="mt-2 font-revolve text-2xl leading-tight text-ivoire">
              {visuel.titre}
            </p>

            {visuel.lieu && (
              <p className="mt-2 text-sm leading-6 text-metal">{visuel.lieu}</p>
            )}
          </div>
        </div>
      </form>
    );
  }

  return <form onSubmit={inscrire}>{champs}</form>;
}
