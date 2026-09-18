"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Mail,
  Minus,
  Phone,
  Plus,
  Users,
  CreditCard,
  Loader2,
  Building2,
  UtensilsCrossed,
  MoonStar,
} from "lucide-react";
import { useMemo, useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

type SpaceType = "terrasse" | "gastro" | "boite";

interface GuestInfo {
  name: string;
  email: string;
  telephone: string;
  occasion: string;
  notes: string;
}

const RESERVATION_AMOUNT = 10000;
const CURRENCY = "XOF";

const SPACE_OPTIONS: Array<{
  id: SpaceType;
  label: string;
  description: string;
  icon: typeof Building2;
}> = [
  {
    id: "terrasse",
    label: "Terrasse",
    description: "Un espace extérieur, calme et convivial.",
    icon: Building2,
  },
  {
    id: "gastro",
    label: "Restaurant gastronomique",
    description: "Notre espace gastronomique principal.",
    icon: UtensilsCrossed,
  },
  {
    id: "boite",
    label: "Boîte de nuit",
    description: "Une ambiance nocturne, musicale et festive.",
    icon: MoonStar,
  },
];

const TIME_SLOTS: Record<SpaceType, string[]> = {
  terrasse: [
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
  ],
  gastro: [
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
    "21:30",
  ],
  boite: [
    "20:00",
    "20:30",
    "21:00",
    "21:30",
    "22:00",
    "22:30",
    "23:00",
    "23:30",
    "00:00",
    "00:30",
    "01:00",
  ],
};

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
  const [selectedSpace, setSelectedSpace] = useState<SpaceType | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [guests, setGuests] = useState(2);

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

  const calendarDays = useMemo(() => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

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

  const selectedSpaceData = SPACE_OPTIONS.find(
    (space) => space.id === selectedSpace
  );

  const availableTimeSlots = selectedSpace
    ? TIME_SLOTS[selectedSpace]
    : [];

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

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
    setSelectedSpace(null);
    setSelectedTime("");
    setErrorMessage("");
    setStep(2);
  }

  function selectSpace(space: SpaceType) {
    setSelectedSpace(space);
    setSelectedTime("");
    setErrorMessage("");
    setStep(3);
  }

  function selectTime(time: string) {
    setSelectedTime(time);
    setErrorMessage("");
    setStep(4);
  }

  function goBack() {
    setErrorMessage("");

    if (step === 1) return;

    setStep((current) => (current - 1) as Step);
  }

  function goToGuestInformation() {
    if (!selectedSpace || !selectedTime) {
      setErrorMessage("Veuillez compléter votre réservation.");
      return;
    }

    setErrorMessage("");
    setStep(4);
  }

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

    if (!validateGuestInformation()) return;

    setStep(5);
  }

  async function startPayment() {
    if (!selectedDate || !selectedSpace || !selectedTime) {
      setErrorMessage("Votre réservation est incomplète.");
      return;
    }

    if (!validateGuestInformation()) return;

    setErrorMessage("");
    setIsStartingPayment(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          date: selectedDate.toISOString().split("T")[0],
          time: selectedTime,
          space: selectedSpace,
          guests,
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
          data?.message || "Impossible de créer votre réservation."
        );
      }

      if (data?.bookingReference) {
        setBookingReference(data.bookingReference);
      }

      if (!data?.paymentUrl) {
        throw new Error("L'URL de paiement FedaPay est introuvable.");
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

  function resetBooking() {
    setStep(1);
    setSelectedDate(null);
    setSelectedSpace(null);
    setSelectedTime("");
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
              { id: 1, label: "Date" },
              { id: 2, label: "Espace" },
              { id: 3, label: "Heure" },
              { id: 4, label: "Invités" },
              { id: 5, label: "Informations" },
              { id: 6, label: "Paiement" },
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
                        active ? "text-[#111214]" : "text-black/30",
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
          <section>
            {/* STEP 1 — DATE */}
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
                    Sélectionnez le jour auquel vous souhaitez profiter de
                    votre expérience.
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
                      const selected = isSameDay(selectedDate, date);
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

            {/* STEP 2 — ESPACE */}
            {step === 2 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 02
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Choisissez votre espace
                  </h1>

                  <p className="mt-4 text-sm text-black/50">
                    {formattedDate}
                  </p>
                </div>

                <div className="grid max-w-3xl gap-4 md:grid-cols-3">
                  {SPACE_OPTIONS.map((space) => {
                    const Icon = space.icon;
                    const selected = selectedSpace === space.id;

                    return (
                      <button
                        key={space.id}
                        type="button"
                        onClick={() => selectSpace(space.id)}
                        className={[
                          "group relative flex min-h-[230px] flex-col justify-between border bg-white p-6 text-left transition",
                          selected
                            ? "border-[#111214] bg-[#111214] text-white"
                            : "border-black/10 hover:border-black/40",
                        ].join(" ")}
                      >
                        <div
                          className={[
                            "flex h-12 w-12 items-center justify-center border transition",
                            selected
                              ? "border-white/20 bg-white/10"
                              : "border-black/10",
                          ].join(" ")}
                        >
                          <Icon
                            className={[
                              "h-5 w-5",
                              selected
                                ? "text-white"
                                : "text-black/40",
                            ].join(" ")}
                          />
                        </div>

                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.2em]">
                            {space.label}
                          </p>

                          <p
                            className={[
                              "mt-3 text-xs leading-6",
                              selected
                                ? "text-white/60"
                                : "text-black/45",
                            ].join(" ")}
                          >
                            {space.description}
                          </p>
                        </div>

                        {selected && (
                          <span className="absolute right-5 top-5">
                            <Check className="h-4 w-4" />
                          </span>
                        )}

                        <ArrowRight
                          className={[
                            "absolute bottom-6 right-6 h-4 w-4 transition-transform group-hover:translate-x-1",
                            selected
                              ? "text-white"
                              : "text-black/25",
                          ].join(" ")}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3 — HEURE */}
            {step === 3 && selectedSpace && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 03
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Choisissez votre heure
                  </h1>

                  <p className="mt-4 text-sm text-black/50">
                    {formattedDate} · {selectedSpaceData?.label}
                  </p>
                </div>

                <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
                  {availableTimeSlots.map((time) => (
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

            {/* STEP 4 — INVITÉS */}
            {step === 4 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 04
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Combien serez-vous ?
                  </h1>

                  <p className="mt-4 text-sm text-black/50">
                    {formattedDate} · {selectedSpaceData?.label} ·{" "}
                    {selectedTime}
                  </p>
                </div>

                <div className="max-w-2xl border border-black/10 bg-white p-6 md:p-10">
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="flex h-16 w-16 items-center justify-center border border-black/10">
                      <Users className="h-7 w-7 text-black/35" />
                    </div>

                    <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.18em]">
                      Nombre de personnes
                    </p>

                    <p className="mt-2 text-xs text-black/40">
                      Maximum 8 personnes
                    </p>

                    <div className="mt-8 flex items-center border border-black/10">
                      <button
                        type="button"
                        disabled={guests <= 1}
                        onClick={() =>
                          setGuests((value) =>
                            Math.max(1, value - 1)
                          )
                        }
                        className="flex h-12 w-12 items-center justify-center transition hover:bg-black hover:text-white disabled:opacity-20"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="flex h-12 w-16 items-center justify-center border-x border-black/10 text-base">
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
                        className="flex h-12 w-12 items-center justify-center transition hover:bg-black hover:text-white disabled:opacity-20"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage("");
                      setStep(5);
                    }}
                    className="group mt-8 flex w-full items-center justify-center gap-3 bg-[#111214] px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054]"
                  >
                    Continuer

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5 — INFORMATIONS */}
            {step === 5 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 05
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Vos informations
                  </h1>

                  <p className="mt-4 text-sm leading-7 text-black/50">
                    Ces informations nous permettront de vous contacter
                    concernant votre réservation.
                  </p>
                </div>

                <form
                  onSubmit={goToPaymentStep}
                  className="max-w-2xl space-y-5"
                >
                  {/* NOM */}
                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em]">
                      Nom complet
                    </label>

                    <input
                      type="text"
                      value={guestInfo.name}
                      onChange={(event) =>
                        updateGuestInfo("name", event.target.value)
                      }
                      placeholder="Votre nom"
                      className="h-14 w-full border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-black/25 focus:border-black"
                    />
                  </div>

                  {/* EMAIL */}
                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em]">
                      Adresse email
                    </label>

                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-black/30" />

                      <input
                        type="email"
                        value={guestInfo.email}
                        onChange={(event) =>
                          updateGuestInfo(
                            "email",
                            event.target.value
                          )
                        }
                        placeholder="vous@exemple.com"
                        className="h-14 w-full border border-black/10 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-black/25 focus:border-black"
                      />
                    </div>
                  </div>

                  {/* TELEPHONE */}
                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em]">
                      Numéro de téléphone
                    </label>

                    <div className="phone-input-wrapper">
                      <PhoneInput
                        defaultCountry="bj"
                        value={guestInfo.telephone}
                        onChange={(phone) =>
                          updateGuestInfo("telephone", phone)
                        }
                        inputProps={{
                          name: "telephone",
                          autoComplete: "tel",
                          placeholder: "01 90 00 00 00",
                        }}
                        className="w-full"
                        inputClassName="!h-14 !w-full !border-0 !bg-transparent !pl-3 !pr-4 !text-sm !text-[#111214] !outline-none"
                        countrySelectorStyleProps={{
                          buttonClassName:
                            "!h-14 !border-0 !border-r !border-black/10 !bg-transparent !px-4 hover:!bg-black/[0.03]",
                          buttonContentWrapperClassName:
                            "!gap-2",
                        }}
                        hideDropdown={false}
                      />

                      <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/20" />
                    </div>

                    <p className="mt-2 text-[10px] text-black/35">
                      Sélectionnez votre pays puis renseignez votre numéro.
                    </p>
                  </div>

                  {/* OCCASION */}
                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em]">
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
                      className="h-14 w-full appearance-none border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-black"
                    >
                      <option value="">Sélectionner une occasion</option>

                      {OCCASIONS.map((occasion) => (
                        <option key={occasion} value={occasion}>
                          {occasion}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* NOTES */}
                  <div>
                    <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em]">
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
                      className="w-full resize-none border border-black/10 bg-white px-4 py-4 text-sm outline-none transition placeholder:text-black/25 focus:border-black"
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

            {/* STEP 6 — PAIEMENT */}
            {step === 6 && (
              <div>
                <div className="mb-10">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.25em] text-black/40">
                    Étape 06
                  </p>

                  <h1 className="text-3xl font-light tracking-[-0.03em] md:text-5xl">
                    Confirmez votre réservation
                  </h1>

                  <p className="mt-4 max-w-xl text-sm leading-7 text-black/50">
                    Vérifiez les informations ci-dessous avant de procéder
                    au paiement.
                  </p>
                </div>

                <div className="max-w-2xl border border-black/10 bg-white">
                  <div className="divide-y divide-black/5">
                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-black/50">
                        <CalendarDays className="h-4 w-4" />
                        Date
                      </span>

                      <span className="text-xs font-medium capitalize">
                        {formattedDate}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-black/50">
                        <Building2 className="h-4 w-4" />
                        Espace
                      </span>

                      <span className="text-xs font-medium">
                        {selectedSpaceData?.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-black/50">
                        <Clock3 className="h-4 w-4" />
                        Heure
                      </span>

                      <span className="text-xs font-medium">
                        {selectedTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-black/50">
                        <Users className="h-4 w-4" />
                        Invités
                      </span>

                      <span className="text-xs font-medium">
                        {guests}{" "}
                        {guests > 1 ? "personnes" : "personne"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-[#fafafa] px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-black/50">
                        <CreditCard className="h-4 w-4" />
                        Acompte
                      </span>

                      <span className="text-sm font-semibold">
                        {RESERVATION_AMOUNT.toLocaleString("fr-FR")}{" "}
                        {CURRENCY}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <button
                      type="button"
                      onClick={startPayment}
                      disabled={isStartingPayment}
                      className="group flex w-full items-center justify-center gap-3 bg-[#111214] px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054] disabled:cursor-not-allowed disabled:opacity-50"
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

                    <p className="mt-4 text-center text-[10px] leading-5 text-black/35">
                      Vous serez redirigé vers FedaPay pour effectuer votre
                      paiement de manière sécurisée.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ERROR */}
            {errorMessage && (
              <div className="mt-6 max-w-2xl border border-red-200 bg-red-50 px-4 py-4 text-xs text-red-700">
                {errorMessage}
              </div>
            )}

            {/* BACK */}
            {step > 1 && step < 6 && (
              <button
                type="button"
                onClick={goBack}
                className="mt-8 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-black/40 transition hover:text-black"
              >
                <ArrowLeft className="h-4 w-4" />
                Étape précédente
              </button>
            )}
          </section>

          {/* SUMMARY */}
          {step < 6 && (
            <aside>
              <div className="sticky top-8 border border-black/10 bg-white">
                <div className="border-b border-black/10 px-6 py-5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40">
                    Votre réservation
                  </p>

                  <p className="mt-2 text-sm font-medium tracking-[0.12em]">
                    RÉCAPITULATIF
                  </p>
                </div>

                <div className="divide-y divide-black/5">
                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <CalendarDays className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
                          Date
                        </p>

                        <p className="mt-1 text-xs capitalize">
                          {formattedDate || "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Building2 className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
                          Espace
                        </p>

                        <p className="mt-1 text-xs">
                          {selectedSpaceData?.label ||
                            "Non sélectionné"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Clock3 className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
                          Heure
                        </p>

                        <p className="mt-1 text-xs">
                          {selectedTime || "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Users className="mt-0.5 h-4 w-4 text-black/30" />

                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
                          Invités
                        </p>

                        <p className="mt-1 text-xs">
                          {guests}{" "}
                          {guests > 1 ? "personnes" : "personne"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#fafafa] px-6 py-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/40">
                        Acompte
                      </span>

                      <span className="text-sm font-semibold">
                        {RESERVATION_AMOUNT.toLocaleString("fr-FR")}{" "}
                        {CURRENCY}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* PHONE INPUT OVERRIDES */}
      <style jsx global>{`
        .phone-input-wrapper {
          position: relative;
          width: 100%;
          height: 56px;
          display: flex;
          align-items: center;
          border: 1px solid rgba(0, 0, 0, 0.1);
          background: white;
          transition:
            border-color 180ms ease,
            box-shadow 180ms ease;
        }

        .phone-input-wrapper:focus-within {
          border-color: #111214;
          box-shadow: 0 0 0 1px #111214;
        }

        .phone-input-wrapper .react-international-phone-input-container {
          width: 100%;
          height: 56px;
          display: flex;
        }

        .phone-input-wrapper
          .react-international-phone-country-selector {
          height: 56px;
        }

        .phone-input-wrapper
          .react-international-phone-country-selector-button {
          height: 56px !important;
          min-width: 78px;
          border: 0 !important;
          border-right: 1px solid rgba(0, 0, 0, 0.1) !important;
          background: transparent !important;
          border-radius: 0 !important;
        }

        .phone-input-wrapper
          .react-international-phone-country-selector-button:hover {
          background: rgba(0, 0, 0, 0.025) !important;
        }

        .phone-input-wrapper .react-international-phone-input {
          height: 56px !important;
          flex: 1;
          width: 100%;
          border: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          font-size: 14px;
          color: #111214;
          outline: none !important;
        }

        .phone-input-wrapper
          .react-international-phone-input::placeholder {
          color: rgba(0, 0, 0, 0.25);
        }

        .phone-input-wrapper
          .react-international-phone-country-selector-dropdown {
          z-index: 50;
          border: 1px solid rgba(0, 0, 0, 0.1);
          border-radius: 0;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.08);
        }

        .phone-input-wrapper
          .react-international-phone-country-selector-dropdown__list-item {
          font-size: 12px;
        }
      `}</style>
    </main>
  );
}
