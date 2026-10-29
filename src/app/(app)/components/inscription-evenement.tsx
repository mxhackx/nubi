"use client";

import { Check, Minus, Plus, Send } from "lucide-react";
import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { registerForEvent } from "@/lib/nubi/api";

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
}: {
  slug: string;
  /* La note libre n'a pas sa place dans une privatisation — on demande le
     projet, pas une remarque — mais sert un dîner ou un plateau. */
  avecNote?: boolean;
}) {
  const [name, setName] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState("");
  const [etat, setEtat] = useState<Etat>({ statut: "repos" });

  const envoi = etat.statut === "envoi";

  const convives = (pas: number) =>
    setGuests((courant) =>
      Math.min(CONVIVES_MAX, Math.max(CONVIVES_MIN, courant + pas))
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
      setGuests(2);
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

  return (
    <form onSubmit={inscrire}>
      <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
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
              disabled={guests >= CONVIVES_MAX}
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
          disabled={envoi}
          className="nubi-bouton group inline-flex items-center justify-center gap-3 px-8 py-4 text-[10px] uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

          {envoi ? "Envoi..." : "S'inscrire"}
        </button>
      </div>
    </form>
  );
}
