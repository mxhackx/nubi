"use client";

import { Check, ChevronDown, Minus, Plus, Send } from "lucide-react";
import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { registerForEvent } from "@/lib/nubi/api";
import { placesRestantes } from "@/lib/nubi/inscriptions";

import { Photo } from "@/components/photo";
/* L'inscription à un événement */

const CONVIVES_MIN = 1;
const CONVIVES_MAX = 10;

const labelClasses =
  "mb-3 block text-[12px] uppercase tracking-[0.14em] text-ivoire/70";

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

  avecNote?: boolean;

  capacite?: number | null;
  inscrits?: number;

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
          <p className="text-[12px] uppercase tracking-[0.14em] text-or">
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

  if (places.complet && !soirees) {
    return (
      <div className="mx-auto max-w-md text-center">
        <p className="text-[12px] uppercase tracking-[0.14em] text-or">
          Complet
        </p>

        <p className="mt-3 text-sm leading-7 text-ivoire/60">
          Les {places.capacite} places de cette soirée sont prises.
          L&apos;équipe garde les rendez-vous suivants sur À la une.
        </p>
      </div>
    );
  }

  const champs = (
    <>
      {places.restantes !== null && (
        <p className="mb-8 flex items-baseline gap-3 text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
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

              <span className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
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
        <p className="max-w-xs text-[12px] leading-5 text-ivoire/70">
          L&apos;inscription n&apos;est pas un paiement : l&apos;équipe vous
          rappelle pour confirmer.
        </p>

        <button
          type="submit"
          disabled={envoi || places.complet}
          className="nubi-bouton group inline-flex items-center justify-center gap-3 px-8 py-4 text-[12px] uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

          {envoi ? "Envoi..." : places.complet ? "Complet" : "S'inscrire"}
        </button>
      </div>
    </>
  );

  if (visuel) {
    return (
      <form
        onSubmit={inscrire}
        className="grid items-start gap-12 md:grid-cols-[1.18fr_0.82fr] md:gap-14"
      >
        <div>{champs}</div>

        <div className="border border-ivoire/15">
          <div className="relative aspect-[4/3] overflow-hidden bg-noir-profond">
            <Photo
              src={visuel.src}
              alt={visuel.alt}
              className="h-full w-full object-cover"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>

          <div className="px-5 py-6">
            <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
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
