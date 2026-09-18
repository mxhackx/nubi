"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Users,
  CreditCard,
  Armchair,
  Loader2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

interface GuestInfo {
  name: string;
  email: string;
  telephone: string;
  occasion: string;
  notes: string;
}

interface ChairData {
  id: number;
  position: [number, number, number];
  rotation: number;
  color: string;
}

const RESERVATION_AMOUNT = 10000;
const CURRENCY = "XOF";

const TIME_SLOTS = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
];

const OCCASIONS = [
  "Aucune occasion particulière",
  "Anniversaire",
  "Dîner romantique",
  "Déjeuner professionnel",
  "Réunion",
  "Autre",
];

export default function BookPage() {
  const [step, setStep] = useState<Step>(1);

  const [calendarDate, setCalendarDate] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  });

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [selectedChair, setSelectedChair] = useState<number | null>(null);

  const [guestInfo, setGuestInfo] = useState<GuestInfo>({
    name: "",
    email: "",
    telephone: "",
    occasion: "",
    notes: "",
  });

  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [bookingReference, setBookingReference] = useState("");

  /*
   * Plan de salle.
   *
   * Tu peux remplacer les positions par ton vrai floorplan 3D.
   */
  const chairs: ChairData[] = useMemo(
    () => [
      {
        id: 1,
        position: [0, 0, 0],
        rotation: 0,
        color: "#171717",
      },
      {
        id: 2,
        position: [1, 0, 0],
        rotation: 0,
        color: "#171717",
      },
      {
        id: 3,
        position: [2, 0, 0],
        rotation: 0,
        color: "#171717",
      },
      {
        id: 4,
        position: [0, 1, 0],
        rotation: 180,
        color: "#171717",
      },
      {
        id: 5,
        position: [1, 1, 0],
        rotation: 180,
        color: "#171717",
      },
      {
        id: 6,
        position: [2, 1, 0],
        rotation: 180,
        color: "#171717",
      },
    ],
    []
  );

  /*
   * -----------------------------
   * CALENDRIER
   * -----------------------------
   */

  const calendarDays = useMemo(() => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    /*
     * On convertit dimanche = 0
     * en lundi = 0.
     */
    const firstWeekday = (firstDay.getDay() + 6) % 7;

    const days: Array<Date | null> = [];

    for (let i = 0; i < firstWeekday; i++) {
      days.push(null);
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [calendarDate]);

  const monthLabel = calendarDate.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  const today = useMemo(() => {
    const date = new Date();

    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
  }, []);

  function isSameDay(a: Date | null, b: Date | null) {
    if (!a || !b) return false;

    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function isPastDate(date: Date) {
    return date < today;
  }

  function changeMonth(direction: number) {
    setCalendarDate((current) => {
      const next = new Date(current);

      next.setMonth(current.getMonth() + direction);

      return next;
    });
  }

  function selectDate(date: Date) {
    if (isPastDate(date)) return;

    setSelectedDate(date);
    setSelectedTime("");
    setSelectedChair(null);
    setErrorMessage("");
    setStep(2);
  }

  /*
   * -----------------------------
   * NAVIGATION
   * -----------------------------
   */

  function goBack() {
    setErrorMessage("");

    if (step === 1) return;

    if (step === 6) {
      setStep(5);
      return;
    }

    setStep((current) => (current - 1) as Step);
  }

  /*
   * -----------------------------
   * STEP 2
   * -----------------------------
   */

  function selectTime(time: string) {
    setSelectedTime(time);
    setSelectedChair(null);
    setErrorMessage("");
    setStep(3);
  }

  /*
   * -----------------------------
   * STEP 3
   * -----------------------------
   */

  function selectChair(id: number) {
    setSelectedChair(id);
    setErrorMessage("");
  }

  function goToGuestInformation() {
    if (!selectedChair) {
      setErrorMessage("Veuillez sélectionner une chaise.");
      return;
    }

    setErrorMessage("");
    setStep(4);
  }

  /*
   * -----------------------------
   * STEP 4
   * -----------------------------
   */

  function updateGuestInfo<K extends keyof GuestInfo>(
    field: K,
    value: GuestInfo[K]
  ) {
    setGuestInfo((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function validateGuestInformation() {
    setErrorMessage("");

    if (!guestInfo.name.trim()) {
      setErrorMessage("Veuillez renseigner votre nom.");
      return false;
    }

    if (!guestInfo.email.trim()) {
      setErrorMessage("Veuillez renseigner votre adresse email.");
      return false;
    }

    if (!guestInfo.email.includes("@")) {
      setErrorMessage("Veuillez renseigner une adresse email valide.");
      return false;
    }

    if (!guestInfo.telephone.trim()) {
      setErrorMessage("Veuillez renseigner votre numéro de téléphone.");
      return false;
    }

    return true;
  }

  function goToPaymentStep(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateGuestInformation()) {
      return;
    }

    setStep(5);
  }

  /*
   * -----------------------------
   * PAIEMENT FEDAPAY
   * -----------------------------
   */

  async function startPayment() {
    if (!selectedDate || !selectedTime || !selectedChair) {
      setErrorMessage("Votre réservation est incomplète.");
      return;
    }

    if (!validateGuestInformation()) {
      return;
    }

    setErrorMessage("");
    setIsStartingPayment(true);

    try {
      /*
       * IMPORTANT :
       *
       * On ne transmet PAS le montant depuis le frontend.
       *
       * Le backend /api/bookings doit déterminer lui-même
       * le montant à payer.
       */
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          date: selectedDate.toISOString().split("T")[0],
          time: selectedTime,
          guests,
          chairId: selectedChair,

          name: guestInfo.name.trim(),
          email: guestInfo.email.trim(),
          telephone: guestInfo.telephone.trim(),

          occasion: guestInfo.occasion || null,
          notes: guestInfo.notes.trim() || null,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Impossible de créer votre réservation."
        );
      }

      /*
       * On conserve la référence pour éventuellement
       * l'afficher sur la page de retour.
       */
      if (data?.bookingReference) {
        setBookingReference(data.bookingReference);
      }

      /*
       * FedaPay nous fournit l'URL du checkout.
       *
       * On quitte notre page et on envoie le client
       * vers FedaPay.
       */
      if (!data?.paymentUrl) {
        throw new Error(
          "L'URL de paiement FedaPay est introuvable."
        );
      }

      window.location.href = data.paymentUrl;
    } catch (error) {
      console.error("Erreur paiement FedaPay :", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors du paiement."
      );

      setIsStartingPayment(false);
    }
  }

  /*
   * -----------------------------
   * RESET
   * -----------------------------
   */

  function resetBooking() {
    setStep(1);
    setSelectedDate(null);
    setSelectedTime("");
    setSelectedChair(null);
    setGuests(2);

    setGuestInfo({
      name: "",
      email: "",
      telephone: "",
      occasion: "",
      notes: "",
    });

    setBookingReference("");
    setErrorMessage("");
    setIsStartingPayment(false);
  }

  /*
   * -----------------------------
   * LABELS
   * -----------------------------
   */

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const shortDate = selectedDate
    ? selectedDate.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "";

  const selectedChairLabel = selectedChair
    ? `Chaise ${selectedChair}`
    : "Aucune chaise";

  /*
   * -----------------------------
   * RENDER
   * -----------------------------
   */

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#111214]">
      {/* HEADER */}

      <header className="border-b border-black/10 bg-[#f7f7f5]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Link
            href="/"
            className="group flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em]"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />

            <span>Retour</span>
          </Link>

          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.3em] text-black/40">
              Restaurant
            </p>

            <p className="mt-1 text-sm font-medium tracking-[0.18em]">
              RÉSERVATION
            </p>
          </div>

          <div className="w-[60px]" />
        </div>
      </header>

      {/* PROGRESS */}

      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-6 md:px-8">
          <div className="flex items-center justify-between">
            {[
              {
                id: 1,
                label: "Date",
              },
              {
                id: 2,
                label: "Heure",
              },
              {
                id: 3,
                label: "Place",
              },
              {
                id: 4,
                label: "Informations",
              },
              {
                id: 5,
                label: "Paiement",
              },
              {
                id: 6,
                label: "Confirmation",
              },
            ].map((item, index) => {
              const active = step >= item.id;
              const current = step === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-1 items-center"
                >
                  <div className="flex flex-col items-center">
                    <div
                      className={[
                        "flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-semibold transition",
                        active
                          ? "border-[#111214] bg-[#111214] text-white"
                          : "border-black/15 bg-white text-black/35",
                        current ? "ring-4 ring-black/5" : "",
                      ].join(" ")}
                    >
                      {step > item.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        item.id
                      )}
                    </div>

                    <span
                      className={[
                        "mt-2 hidden text-[8px] uppercase tracking-[0.15em] sm:block",
                        active
                          ? "text-[#111214]"
                          : "text-black/30",
                      ].join(" ")}
                    >
                      {item.label}
                    </span>
                  </div>

                  {index < 5 && (
                    <div
                      className={[
                        "mx-2 h-px flex-1 transition",
                        step > item.id
                          ? "bg-[#111214]"
                          : "bg-black/10",
                      ].join(" ")}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTENT */}

      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* LEFT */}

          <section>
            {/* STEP 1 */}

            {step === 1 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 01
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Choisissez votre date
                  </h1>

                  <p className="mt-4 max-w-xl text-sm leading-7 text-black/50">
                    Sélectionnez le jour auquel vous souhaitez
                    profiter de votre expérience.
                  </p>
                </div>

                <div className="max-w-2xl border border-black/10 bg-white">
                  <div className="flex items-center justify-between border-b border-black/10 px-5 py-5">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      className="flex h-9 w-9 items-center justify-center border border-black/10 transition hover:bg-black hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="text-center">
                      <p className="text-sm font-medium capitalize">
                        {monthLabel}
                      </p>

                      <CalendarDays className="mx-auto mt-2 h-4 w-4 text-black/30" />
                    </div>

                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      className="flex h-9 w-9 items-center justify-center border border-black/10 transition hover:bg-black hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 border-b border-black/10">
                    {[
                      "Lun",
                      "Mar",
                      "Mer",
                      "Jeu",
                      "Ven",
                      "Sam",
                      "Dim",
                    ].map((day) => (
                      <div
                        key={day}
                        className="py-4 text-center text-[8px] font-semibold uppercase tracking-[0.15em] text-black/35"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7">
                    {calendarDays.map((date, index) => {
                      if (!date) {
                        return (
                          <div
                            key={`empty-${index}`}
                            className="aspect-square border-b border-r border-black/5"
                          />
                        );
                      }

                      const past = isPastDate(date);
                      const selected = isSameDay(
                        selectedDate,
                        date
                      );
                      const isToday = isSameDay(today, date);

                      return (
                        <button
                          key={date.toISOString()}
                          type="button"
                          disabled={past}
                          onClick={() => selectDate(date)}
                          className={[
                            "relative aspect-square border-b border-r border-black/5 text-sm transition",
                            past
                              ? "cursor-not-allowed text-black/15"
                              : "hover:bg-[#111214] hover:text-white",
                            selected
                              ? "bg-[#111214] text-white"
                              : "",
                          ].join(" ")}
                        >
                          {date.getDate()}

                          {isToday && !selected && (
                            <span className="absolute bottom-3 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-black" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 */}

            {step === 2 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 02
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Choisissez votre heure
                  </h1>

                  <p className="mt-4 text-sm text-black/50">
                    {formattedDate}
                  </p>
                </div>

                <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
                  {TIME_SLOTS.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => selectTime(time)}
                      className="group flex items-center justify-center gap-3 border border-black/10 bg-white px-5 py-5 text-sm transition hover:border-[#111214] hover:bg-[#111214] hover:text-white"
                    >
                      <Clock3 className="h-4 w-4 text-black/30 transition group-hover:text-white" />

                      {time}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3 */}

            {step === 3 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 03
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Choisissez votre place
                  </h1>

                  <p className="mt-4 text-sm text-black/50">
                    {formattedDate} · {selectedTime}
                  </p>
                </div>

                <div className="max-w-2xl border border-black/10 bg-white p-6 md:p-10">
                  <div className="mb-8 flex items-center justify-center">
                    <div className="border border-black/10 px-10 py-3 text-[8px] font-semibold uppercase tracking-[0.25em] text-black/40">
                      Table principale
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {chairs.map((chair) => {
                      const selected =
                        selectedChair === chair.id;

                      return (
                        <button
                          key={chair.id}
                          type="button"
                          onClick={() =>
                            selectChair(chair.id)
                          }
                          className={[
                            "group relative flex aspect-square flex-col items-center justify-center border transition",
                            selected
                              ? "border-[#111214] bg-[#111214] text-white"
                              : "border-black/10 bg-[#fafafa] hover:border-black/40",
                          ].join(" ")}
                        >
                          <Armchair
                            className={[
                              "h-8 w-8",
                              selected
                                ? "text-white"
                                : "text-black/40",
                            ].join(" ")}
                          />

                          <span className="mt-3 text-[9px] font-semibold uppercase tracking-[0.18em]">
                            Chaise {chair.id}
                          </span>

                          {selected && (
                            <span className="absolute right-3 top-3">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-8 border-t border-black/10 pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.18em]">
                          Nombre de personnes
                        </p>

                        <p className="mt-1 text-xs text-black/40">
                          Maximum 8 personnes
                        </p>
                      </div>

                      <div className="flex items-center border border-black/10">
                        <button
                          type="button"
                          disabled={guests <= 1}
                          onClick={() =>
                            setGuests((value) =>
                              Math.max(1, value - 1)
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center transition hover:bg-black hover:text-white disabled:opacity-20"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <span className="flex h-10 w-12 items-center justify-center border-x border-black/10 text-sm">
                          {guests}
                        </span>

                        <button
                          type="button"
                          disabled={guests >= 8}
                          onClick={() =>
                            setGuests((value) =>
                              Math.min(8, value + 1)
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center transition hover:bg-black hover:text-white disabled:opacity-20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={goToGuestInformation}
                    className="group mt-8 flex w-full items-center justify-center gap-3 bg-[#111214] px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054]"
                  >
                    Continuer
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 */}

            {step === 4 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 04
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Vos informations
                  </h1>

                  <p className="mt-4 text-sm leading-7 text-black/50">
                    Ces informations nous permettront de
                    vous contacter concernant votre réservation.
                  </p>
                </div>

                <form
                  onSubmit={goToPaymentStep}
                  className="max-w-2xl space-y-5"
                >
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-black/50">
                        Nom complet *
                      </label>

                      <div className="relative">
                        <Users className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-black/25" />

                        <input
                          type="text"
                          value={guestInfo.name}
                          onChange={(event) =>
                            updateGuestInfo(
                              "name",
                              event.target.value
                            )
                          }
                          placeholder="Votre nom"
                          className="h-14 w-full border border-black/10 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-black"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-black/50">
                        Email *
                      </label>

                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-black/25" />

                        <input
                          type="email"
                          value={guestInfo.email}
                          onChange={(event) =>
                            updateGuestInfo(
                              "email",
                              event.target.value
                            )
                          }
                          placeholder="vous@email.com"
                          className="h-14 w-full border border-black/10 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-black"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-black/50">
                      Téléphone *
                    </label>

                    <PhoneInput
                      defaultCountry="bj"
                      value={guestInfo.telephone}
                      onChange={(phone) =>
                        updateGuestInfo(
                          "telephone",
                          phone
                        )
                      }
                      inputStyle={{
                        width: "100%",
                        height: "56px",
                        border: "1px solid rgba(0,0,0,0.1)",
                        borderLeft: "none",
                        borderRadius: 0,
                        background: "white",
                        fontSize: "14px",
                      }}
                      countrySelectorStyleProps={{
                        buttonStyle: {
                          height: "56px",
                          border: "1px solid rgba(0,0,0,0.1)",
                          borderRadius: 0,
                          background: "white",
                        },
                      }}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-black/50">
                      Occasion
                    </label>

                    <select
                      value={guestInfo.occasion}
                      onChange={(event) =>
                        updateGuestInfo(
                          "occasion",
                          event.target.value
                        )
                      }
                      className="h-14 w-full border border-black/10 bg-white px-4 text-sm outline-none focus:border-black"
                    >
                      <option value="">
                        Sélectionner une occasion
                      </option>

                      {OCCASIONS.map((occasion) => (
                        <option
                          key={occasion}
                          value={occasion}
                        >
                          {occasion}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-black/50">
                      Notes
                    </label>

                    <textarea
                      value={guestInfo.notes}
                      onChange={(event) =>
                        updateGuestInfo(
                          "notes",
                          event.target.value
                        )
                      }
                      placeholder="Une demande particulière ?"
                      rows={5}
                      className="w-full resize-none border border-black/10 bg-white p-4 text-sm outline-none transition focus:border-black"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group flex w-full items-center justify-center gap-3 bg-[#111214] px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054]"
                  >
                    Vérifier ma réservation
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </form>
              </div>
            )}

            {/* STEP 5 */}

            {step === 5 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 05
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Paiement
                  </h1>

                  <p className="mt-4 max-w-xl text-sm leading-7 text-black/50">
                    Vérifiez les informations de votre
                    réservation avant de procéder au paiement
                    sécurisé.
                  </p>
                </div>

                <div className="max-w-2xl space-y-4">
                  {/* SUMMARY */}

                  <div className="border border-black/10 bg-white">
                    <div className="border-b border-black/10 px-6 py-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40">
                            Votre réservation
                          </p>

                          <p className="mt-2 text-lg font-light">
                            {guestInfo.name}
                          </p>
                        </div>

                        <CreditCard className="h-5 w-5 text-black/25" />
                      </div>
                    </div>

                    <div className="divide-y divide-black/5">
                      <div className="flex items-center justify-between px-6 py-4">
                        <span className="flex items-center gap-3 text-xs text-black/50">
                          <CalendarDays className="h-4 w-4" />
                          Date
                        </span>

                        <span className="text-xs font-medium capitalize">
                          {formattedDate}
                        </span>
                      </div>

                      <div className="flex items-center justify-between px-6 py-4">
                        <span className="flex items-center gap-3 text-xs text-black/50">
                          <Clock3 className="h-4 w-4" />
                          Heure
                        </span>

                        <span className="text-xs font-medium">
                          {selectedTime}
                        </span>
                      </div>

                      <div className="flex items-center justify-between px-6 py-4">
                        <span className="flex items-center gap-3 text-xs text-black/50">
                          <Users className="h-4 w-4" />
                          Invités
                        </span>

                        <span className="text-xs font-medium">
                          {guests} personne
                          {guests > 1 ? "s" : ""}
                        </span>
                      </div>

                      <div className="flex items-center justify-between px-6 py-4">
                        <span className="flex items-center gap-3 text-xs text-black/50">
                          <Armchair className="h-4 w-4" />
                          Place
                        </span>

                        <span className="text-xs font-medium">
                          {selectedChairLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* PAYMENT */}

                  <div className="border border-black/10 bg-[#111214] p-6 text-white md:p-8">
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
                          À payer
                        </p>

                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="text-3xl font-light">
                            {RESERVATION_AMOUNT.toLocaleString(
                              "fr-FR"
                            )}
                          </span>

                          <span className="text-xs text-white/40">
                            {CURRENCY}
                          </span>
                        </div>
                      </div>

                      <div className="flex h-11 w-11 items-center justify-center border border-white/10">
                        <CreditCard className="h-5 w-5 text-white/60" />
                      </div>
                    </div>

                    <div className="mt-6 border-t border-white/10 pt-5">
                      <p className="text-xs leading-6 text-white/50">
                        Vous serez redirigé vers l'espace de
                        paiement sécurisé FedaPay afin de
                        choisir votre moyen de paiement.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isStartingPayment}
                      onClick={startPayment}
                      className="group mt-6 flex w-full items-center justify-center gap-3 bg-white px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#111214] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isStartingPayment ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Préparation du paiement...
                        </>
                      ) : (
                        <>
                          Payer avec FedaPay
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-start gap-3 border border-black/10 bg-white p-5">
                    <div className="mt-0.5">
                      <Check className="h-4 w-4 text-black/40" />
                    </div>

                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.16em]">
                        Paiement sécurisé
                      </p>

                      <p className="mt-2 text-xs leading-6 text-black/45">
                        La confirmation définitive de votre
                        réservation sera effectuée après
                        confirmation du paiement par notre
                        système.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6 */}

            {step === 6 && (
              <div className="max-w-2xl">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#111214] text-white">
                  <Check className="h-7 w-7" />
                </div>

                <p className="mt-8 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                  Réservation
                </p>

                <h1 className="mt-3 text-4xl font-light tracking-[-0.03em] md:text-6xl">
                  Merci {guestInfo.name.split(" ")[0]}.
                </h1>

                <p className="mt-6 max-w-xl text-sm leading-7 text-black/50">
                  Votre demande de réservation a bien été
                  enregistrée.
                </p>

                {bookingReference && (
                  <div className="mt-8 border border-black/10 bg-white p-6">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/40">
                      Référence
                    </p>

                    <p className="mt-2 font-mono text-sm">
                      {bookingReference}
                    </p>
                  </div>
                )}

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <div className="border border-black/10 bg-white p-5">
                    <CalendarDays className="h-4 w-4 text-black/30" />

                    <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-black/40">
                      Date
                    </p>

                    <p className="mt-2 text-sm capitalize">
                      {formattedDate}
                    </p>
                  </div>

                  <div className="border border-black/10 bg-white p-5">
                    <Clock3 className="h-4 w-4 text-black/30" />

                    <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-black/40">
                      Heure
                    </p>

                    <p className="mt-2 text-sm">
                      {selectedTime}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/"
                    className="group flex items-center gap-3 bg-[#111214] px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054]"
                  >
                    Retour à l'accueil
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={resetBooking}
                    className="group flex items-center gap-3 border border-black/10 bg-white px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] transition hover:border-black hover:bg-black hover:text-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Nouvelle réservation
                  </button>
                </div>
              </div>
            )}

            {/* ERROR */}

            {errorMessage && (
              <div className="mt-8 max-w-2xl border border-red-200 bg-red-50 px-5 py-4">
                <p className="text-xs leading-6 text-red-700">
                  {errorMessage}
                </p>
              </div>
            )}

            {/* BACK BUTTON */}

            {step > 1 && step < 6 && (
              <button
                type="button"
                onClick={goBack}
                className="mt-8 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-black/40 transition hover:text-black"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Étape précédente
              </button>
            )}
          </section>

          {/* RIGHT — SUMMARY */}

          {step < 6 && (
            <aside className="lg:sticky lg:top-8 lg:self-start">
              <div className="border border-black/10 bg-white">
                <div className="border-b border-black/10 px-6 py-5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-black/40">
                    Résumé
                  </p>

                  <h2 className="mt-2 text-lg font-light">
                    Votre réservation
                  </h2>
                </div>

                <div className="divide-y divide-black/5">
                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <CalendarDays className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[8px] uppercase tracking-[0.15em] text-black/35">
                          Date
                        </p>

                        <p className="mt-1 text-xs capitalize">
                          {selectedDate
                            ? formattedDate
                            : "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Clock3 className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[8px] uppercase tracking-[0.15em] text-black/35">
                          Heure
                        </p>

                        <p className="mt-1 text-xs">
                          {selectedTime ||
                            "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Users className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[8px] uppercase tracking-[0.15em] text-black/35">
                          Invités
                        </p>

                        <p className="mt-1 text-xs">
                          {guests} personne
                          {guests > 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Armchair className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[8px] uppercase tracking-[0.15em] text-black/35">
                          Place
                        </p>

                        <p className="mt-1 text-xs">
                          {selectedChair
                            ? selectedChairLabel
                            : "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <CreditCard className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[8px] uppercase tracking-[0.15em] text-black/35">
                          Réservation
                        </p>

                        <p className="mt-1 text-xs">
                          {RESERVATION_AMOUNT.toLocaleString(
                            "fr-FR"
                          )}{" "}
                          {CURRENCY}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-black/10 bg-[#fafafa] px-6 py-5">
                  <p className="text-[9px] leading-5 text-black/40">
                    Le montant final est déterminé et
                    validé par le serveur lors de la création
                    de la réservation.
                  </p>
                </div>
              </div>

              <div className="mt-4 border border-black/10 p-5">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-black/25" />

                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em]">
                      Besoin d'aide ?
                    </p>

                    <p className="mt-2 text-xs leading-6 text-black/45">
                      Contactez-nous si vous rencontrez un
                      problème pendant votre réservation.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}
