"use client";

/* -------------------------------------------------------------------------- */
/*           CONSOLE — FICHE LATÉRALE D'UNE RÉSERVATION                       */
/* -------------------------------------------------------------------------- */
/*
 * Elle vit dans son fichier parce que deux écrans l'ouvrent : le carnet
 * (Réservations) et la grille de la semaine (Planning). Une fiche par écran
 * donnerait deux vocabulaires de gestes — et deux fois les gardes du
 * parcours.
 *
 * Les gestes sont ceux de la route : `confirm`, `cancel`, `complete` pour ce
 * qui suit un parcours, `PATCH` pour ce qui ne relève que de la décision
 * d'agence (no-show, fiche corrigée).
 */

import { useState } from "react";

import {
  formatDateTime,
  formatFullDay,
  messageFrom,
  patchReservation,
  runReservationAction,
  spaceLabel,
} from "@/lib/admin/console";
import { type ApiReservation } from "@/lib/nubi/api";
import {
  Badge,
  Button,
  Definition,
  Drawer,
  ErrorNote,
  Field,
  Input,
  Note,
  StatusBadge,
  Textarea,
} from "../ui";

/* ============================================================
   FICHE
   ============================================================ */

export function ReservationDrawer({
  reservation,
  isBusy,
  onClose,
  onAction,
  onApply,
}: {
  reservation: ApiReservation;
  isBusy: boolean;
  onClose: () => void;
  onAction: (
    reservation: ApiReservation,
    label: string,
    run: () => Promise<ApiReservation>
  ) => Promise<ApiReservation | null>;
  /* La liste tient la fiche : enregistrer une correction y remplace la
     ligne plutôt que de relire tout le carnet. */
  onApply: (reservation: ApiReservation, label: string) => void;
}) {
  const [form, setForm] = useState({
    date: reservation.date.slice(0, 10),
    time: reservation.time,
    guests: String(reservation.guests),
    notes: reservation.notes ?? "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { status } = reservation;
  const isClosed = status === "CANCELLED" || status === "COMPLETED";

  async function saveForm() {
    setIsSaving(true);
    setFormError(null);

    try {
      const updated = await patchReservation(reservation.id, {
        date: form.date,
        time: form.time,
        guests: Number(form.guests),
        notes: form.notes.trim() || null,
      });

      onApply(updated, "Fiche enregistrée");
    } catch (error) {
      setFormError(messageFrom(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title={reservation.name}
      note={`${reservation.reference} · ${spaceLabel(reservation.space)}`}
      footer={
        <div className="flex flex-wrap items-center gap-2">
          {status === "PENDING" ? (
            <Button
              variant="primary"
              disabled={isBusy}
              onClick={() =>
                onAction(reservation, "Réservation confirmée", () =>
                  runReservationAction(reservation.id, "confirm")
                )
              }
            >
              Confirmer
            </Button>
          ) : null}

          {status === "CONFIRMED" ? (
            <Button
              variant="primary"
              disabled={isBusy}
              onClick={() =>
                onAction(reservation, "Réservation terminée", () =>
                  runReservationAction(reservation.id, "complete")
                )
              }
            >
              Terminer
            </Button>
          ) : null}

          {!isClosed ? (
            <>
              <Button
                disabled={isBusy}
                onClick={() =>
                  onAction(reservation, "No-show enregistré", () =>
                    patchReservation(reservation.id, { status: "NO_SHOW" })
                  )
                }
              >
                No-show
              </Button>

              <Button
                variant="danger"
                disabled={isBusy}
                onClick={() =>
                  onAction(reservation, "Réservation annulée", () =>
                    runReservationAction(reservation.id, "cancel")
                  )
                }
              >
                Annuler
              </Button>
            </>
          ) : null}

        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge kind="reservation" value={status} />

          {reservation.occasion ? <Badge>{reservation.occasion}</Badge> : null}
        </div>

        <Definition
          items={[
            {
              label: "Quand",
              value: (
                <span className="capitalize">
                  {formatFullDay(reservation.date)} · {reservation.time}
                </span>
              ),
            },
            { label: "Espace", value: spaceLabel(reservation.space) },
            { label: "Couverts", value: `${reservation.guests} personnes` },
            { label: "Téléphone", value: reservation.telephone },
            {
              label: "Compte",
              value: <Note>{reservation.email}</Note>,
            },
            {
              label: "Réservée le",
              value: <Note>{formatDateTime(reservation.createdAt)}</Note>,
            },
          ]}
        />

        <div>
          <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-console-note-claire">
            Corriger la fiche
          </h3>

          <div className="grid gap-2 sm:grid-cols-3">
            <Field label="Jour" htmlFor={`day-${reservation.id}`}>
              <Input
                id={`day-${reservation.id}`}
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm({ ...form, date: event.target.value })
                }
              />
            </Field>

            <Field label="Heure" htmlFor={`time-${reservation.id}`}>
              <Input
                id={`time-${reservation.id}`}
                type="time"
                value={form.time}
                onChange={(event) =>
                  setForm({ ...form, time: event.target.value })
                }
              />
            </Field>

            <Field label="Couverts" htmlFor={`guests-${reservation.id}`}>
              <Input
                id={`guests-${reservation.id}`}
                type="number"
                min={1}
                max={20}
                value={form.guests}
                onChange={(event) =>
                  setForm({ ...form, guests: event.target.value })
                }
              />
            </Field>
          </div>

          <Field
            className="mt-2"
            label="Notes de la salle"
            htmlFor={`notes-${reservation.id}`}
            hint="Les demandes du client arrivent ici depuis la réservation en ligne."
          >
            <Textarea
              id={`notes-${reservation.id}`}
              rows={3}
              value={form.notes}
              onChange={(event) =>
                setForm({ ...form, notes: event.target.value })
              }
            />
          </Field>

          {formError ? (
            <div className="mt-2">
              <ErrorNote>{formError}</ErrorNote>
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="primary" disabled={isSaving} onClick={saveForm}>
              {isSaving ? "Enregistrement…" : "Enregistrer la fiche"}
            </Button>

          </div>
        </div>
      </div>
    </Drawer>
  );
}
