"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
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
import {
  Cta,
  Display,
  Eyebrow,
  Glow,
  UnderlineLink,
} from "@/components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT, NAV } from "@/lib/nubi/brand";
import {
  createReservation,
  type SpaceType as ReservationSpace,
} from "@/lib/nubi/api";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

type SpaceType = "terrasse" | "gastro" | "boite";

/* L'API enregistre l'espace avec les valeurs de l'enum côté serveur. */
const SPACE_API_VALUES: Record<SpaceType, ReservationSpace> = {
  terrasse: "TERRASSE",
  gastro: "RESTAURANT",
  boite: "BOITE",
};

interface GuestInfo {
  name: string;
  email: string;
  telephone: string;
  occasion: string;
  notes: string;
}

const RESERVATION_AMOUNT = 10000;
const CURRENCY = "XOF";

const SPACE_IDS: SpaceType[] = ["terrasse", "gastro", "boite"];

const SPACE_ICONS: Record<SpaceType, typeof Building2> = {
  terrasse: Building2,
  gastro: UtensilsCrossed,
  boite: MoonStar,
};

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

/* Clé "YYYY-MM-DD" construite sur l'année/le mois/le jour *locaux* du
   calendrier choisi : toISOString() décalerait la date d'un jour selon
   le fuseau du navigateur. */
function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

function StepHeading({
  number,
  title,
  sub,
}: {
  number: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-10">
      <Eyebrow>{number}</Eyebrow>

      <Display as="h1" className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]">
        {title}
      </Display>

      {sub && (
        <p className="mt-4 max-w-xl text-sm leading-7 text-ivoire/50">{sub}</p>
      )}
    </div>
  );
}

export default function BookPage() {
  const { t, locale } = useI18n();

  /* Les formats de date suivent la langue ouverte ; le fuseau, lui,
     n'est jamais touché. */
  const intlLocale = locale === "en" ? "en-US" : "fr-FR";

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

  const [isSubmittingReservation, setIsSubmittingReservation] =
    useState(false);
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

  const monthLabel = calendarDate.toLocaleDateString(intlLocale, {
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

  const spaceOptions = SPACE_IDS.map((id) => ({
    id,
    label: t.book.spaces[id].label,
    description: t.book.spaces[id].description,
    icon: SPACE_ICONS[id],
  }));

  const selectedSpaceData = spaceOptions.find(
    (space) => space.id === selectedSpace
  );

  /* Les noms des trois univers, dans la section contact, viennent de la
     dictionnaire de la coquille, indexés par le href de NAV. */
  const experienceNames: Record<string, string> = {
    "/restaurant": t.nav.restaurantShort,
    "/terrasse": t.nav.terrasse,
    "/club": t.nav.club,
  };

  const availableTimeSlots = selectedSpace
    ? TIME_SLOTS[selectedSpace]
    : [];

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString(intlLocale, {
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
      setErrorMessage(t.book.errorIncompleteFlow);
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
      setErrorMessage(t.book.errorName);
      return false;
    }

    if (!guestInfo.email.trim()) {
      setErrorMessage(t.book.errorEmail);
      return false;
    }

    if (!guestInfo.email.includes("@")) {
      setErrorMessage(t.book.errorEmailValid);
      return false;
    }

    if (!guestInfo.telephone.trim()) {
      setErrorMessage(t.book.errorPhone);
      return false;
    }

    return true;
  }

  function goToConfirmationStep(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateGuestInformation()) return;

    setStep(6);
  }

  async function submitReservation() {
    if (!selectedDate || !selectedSpace || !selectedTime) {
      setErrorMessage(t.book.errorBookingIncomplete);
      return;
    }

    if (isSubmittingReservation || bookingReference) return;

    if (!validateGuestInformation()) return;

    setErrorMessage("");
    setIsSubmittingReservation(true);

    try {
      const reservation = await createReservation({
        date: toDateKey(selectedDate),
        time: selectedTime,
        space: SPACE_API_VALUES[selectedSpace],
        guests,
        name: guestInfo.name.trim(),
        email: guestInfo.email.trim(),
        telephone: guestInfo.telephone.trim(),
        occasion: guestInfo.occasion.trim() || null,
        notes: guestInfo.notes.trim() || null,
      });

      setBookingReference(reservation.reference);
    } catch (error) {
      console.error("Erreur enregistrement réservation :", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : t.book.errorSave
      );

      setIsSubmittingReservation(false);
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
    setIsSubmittingReservation(false);
  }

  return (
    <main className="bg-noir text-ivoire">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-ivoire/10">
        <img
          src={NUBI_IMAGES.soireeTerrasseBar}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-30 saturate-[0.8]"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-noir via-noir/70 to-noir" />

        <Glow color="#D4A44B" opacity="14" size={460} className="-left-40 top-8" />

        <div className="nubi-shell relative z-10 flex min-h-[52vh] flex-col justify-end pb-14 pt-32">
          <Eyebrow rule>{t.book.heroEyebrow}</Eyebrow>

          <h1 className="mt-7 font-revolve text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.86] tracking-[-0.02em]">
            {t.book.heroTitle}
            <br />
            <span className="text-or">{t.book.heroAccent}</span>
          </h1>

          <p className="mt-9 max-w-md text-sm leading-7 text-ivoire/50">
            {t.book.heroLead}
          </p>
        </div>
      </section>

      {/* PROGRESS */}
      <section className="border-b border-ivoire/10 bg-noir-profond">
        <div className="nubi-shell py-7">
          <div className="flex items-center justify-between">
            {t.book.steps.map((label, index) => {
              const id = index + 1;
              const active = step >= id;
              const current = step === id;

              return (
                <div key={id} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={[
                        "flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-medium transition-colors duration-500",
                        active
                          ? "border-or bg-or text-noir"
                          : "border-ivoire/15 bg-transparent text-ivoire/40",
                        current ? "ring-4 ring-or/10" : "",
                      ].join(" ")}
                    >
                      {step > id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        id
                      )}
                    </div>

                    <span
                      className={[
                        "mt-2 hidden text-[8px] uppercase tracking-[0.15em] sm:block",
                        active ? "text-ivoire/70" : "text-ivoire/30",
                      ].join(" ")}
                    >
                      {label}
                    </span>
                  </div>

                  {index < 5 && (
                    <div
                      className={[
                        "mx-2 h-px flex-1 transition-colors duration-500",
                        step > id ? "bg-or" : "bg-ivoire/10",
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
      <div className="nubi-shell py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <section>
            {/* STEP 1 — DATE */}
            {step === 1 && (
              <div>
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "01")}
                  title={t.book.step1Title}
                  sub={t.book.step1Sub}
                />

                <div className="max-w-2xl rounded-xl border border-ivoire/15 bg-noir-profond">
                  <div className="flex items-center justify-between border-b border-ivoire/10 px-5 py-5">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-ivoire/15 text-ivoire/60 transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="text-center">
                      <p className="text-sm capitalize text-ivoire">
                        {monthLabel}
                      </p>

                      <CalendarDays className="mx-auto mt-2 h-4 w-4 text-or" />
                    </div>

                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-ivoire/15 text-ivoire/60 transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 border-b border-ivoire/10">
                    {t.book.calendarDayNames.map((day) => (
                      <div
                        key={day}
                        className="py-4 text-center text-[8px] uppercase tracking-[0.15em] text-ivoire/40"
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
                            className="aspect-square border-b border-r border-ivoire/5"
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
                            "relative aspect-square border-b border-r border-ivoire/5 text-sm transition-colors duration-300",
                            past
                              ? "cursor-not-allowed text-ivoire/15"
                              : "text-ivoire/70 hover:bg-lumiere hover:text-noir",
                            selected
                              ? "bg-or text-noir hover:bg-or hover:text-noir"
                              : "",
                          ].join(" ")}
                        >
                          {date.getDate()}

                          {isToday && !selected && (
                            <span className="absolute bottom-3 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-or" />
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
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "02")}
                  title={t.book.step2Title}
                  sub={formattedDate}
                />

                <div className="grid max-w-3xl gap-4 md:grid-cols-3">
                  {spaceOptions.map((space) => {
                    const Icon = space.icon;
                    const selected = selectedSpace === space.id;

                    return (
                      <button
                        key={space.id}
                        type="button"
                        onClick={() => selectSpace(space.id)}
                        className={[
                          "group relative flex min-h-[230px] flex-col justify-between rounded-xl border p-6 text-left transition-colors duration-500",
                          selected
                            ? "border-or bg-or text-noir"
                            : "border-ivoire/15 bg-transparent text-ivoire hover:border-or",
                        ].join(" ")}
                      >
                        <div
                          className={[
                            "flex h-12 w-12 items-center justify-center rounded-lg border transition-colors duration-500",
                            selected
                              ? "border-noir/20 bg-noir/10"
                              : "border-ivoire/15",
                          ].join(" ")}
                        >
                          <Icon
                            className={[
                              "h-5 w-5",
                              selected ? "text-noir" : "text-ivoire/50",
                            ].join(" ")}
                          />
                        </div>

                        <div>
                          <p className="text-[9px] uppercase tracking-[0.2em]">
                            {space.label}
                          </p>

                          <p
                            className={[
                              "mt-3 text-xs leading-6",
                              selected
                                ? "text-noir/60"
                                : "text-ivoire/45",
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
                            "absolute bottom-6 right-6 h-4 w-4 transition-transform duration-500 group-hover:translate-x-1",
                            selected ? "text-noir" : "text-ivoire/25",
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
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "03")}
                  title={t.book.step3Title}
                  sub={`${formattedDate} · ${selectedSpaceData?.label}`}
                />

                <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
                  {availableTimeSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => selectTime(time)}
                      className="group flex items-center justify-center gap-3 rounded-xl border border-ivoire/15 px-5 py-5 text-sm text-ivoire/70 transition-colors duration-300 hover:border-lumiere hover:bg-lumiere hover:text-noir"
                    >
                      <Clock3 className="h-4 w-4 text-ivoire/35 transition-colors group-hover:text-noir" />

                      {time}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4 — INVITÉS */}
            {step === 4 && (
              <div>
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "04")}
                  title={t.book.step4Title}
                  sub={`${formattedDate} · ${selectedSpaceData?.label} · ${selectedTime}`}
                />

                <div className="max-w-2xl rounded-xl border border-ivoire/15 bg-noir-profond p-6 md:p-10">
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-ivoire/15">
                      <Users className="h-7 w-7 text-or" />
                    </div>

                    <p className="mt-6 text-[9px] uppercase tracking-[0.18em] text-ivoire/60">
                      {t.book.guestsLabel}
                    </p>

                    <p className="mt-2 text-xs text-ivoire/40">
                      {t.book.guestsMax}
                    </p>

                    <div className="mt-8 flex items-center rounded-xl border border-ivoire/15">
                      <button
                        type="button"
                        disabled={guests <= 1}
                        onClick={() =>
                          setGuests((value) => Math.max(1, value - 1))
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-l-xl text-ivoire/70 transition-colors hover:bg-lumiere hover:text-noir disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-ivoire/70"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="flex h-12 w-16 items-center justify-center border-x border-ivoire/10 text-base text-ivoire">
                        {guests}
                      </span>

                      <button
                        type="button"
                        disabled={guests >= 8}
                        onClick={() =>
                          setGuests((value) => Math.min(8, value + 1))
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-r-xl text-ivoire/70 transition-colors hover:bg-lumiere hover:text-noir disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-ivoire/70"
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
                    className="group mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-or px-6 py-4 text-[9px] uppercase tracking-[0.18em] text-noir transition-colors hover:bg-lumiere"
                  >
                    {t.book.continue}

                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5 — INFORMATIONS */}
            {step === 5 && (
              <div>
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "05")}
                  title={t.book.step5Title}
                  sub={t.book.step5Sub}
                />

                <form
                  onSubmit={goToConfirmationStep}
                  className="max-w-2xl space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
                      {t.book.nameLabel}
                    </label>

                    <input
                      type="text"
                      value={guestInfo.name}
                      onChange={(event) =>
                        updateGuestInfo("name", event.target.value)
                      }
                      placeholder={t.book.namePlaceholder}
                      className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 text-sm text-ivoire outline-none transition-colors placeholder:text-ivoire/30 focus:border-or"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
                      {t.book.emailLabel}
                    </label>

                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ivoire/30" />

                      <input
                        type="email"
                        value={guestInfo.email}
                        onChange={(event) =>
                          updateGuestInfo("email", event.target.value)
                        }
                        placeholder={t.book.emailPlaceholder}
                        className="w-full rounded-xl border border-ivoire/15 bg-transparent pl-11 pr-4 py-3.5 text-sm text-ivoire outline-none transition-colors placeholder:text-ivoire/30 focus:border-or"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
                      {t.book.phoneLabel}
                    </label>

                    <div className="relative">
                      <div className="phone-field">
                        <PhoneInput
                          defaultCountry="bj"
                          value={guestInfo.telephone}
                          onChange={(phone) =>
                            updateGuestInfo("telephone", phone)
                          }
                          inputProps={{
                            name: "telephone",
                            autoComplete: "tel",
                            placeholder: t.book.phonePlaceholder,
                          }}
                          className="w-full"
                          hideDropdown={false}
                        />
                      </div>

                      <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ivoire/20" />
                    </div>

                    <p className="mt-2 text-[10px] text-ivoire/40">
                      {t.book.phoneHelp}
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
                      {t.book.occasionLabel}
                    </label>

                    <select
                      value={guestInfo.occasion}
                      onChange={(event) =>
                        updateGuestInfo("occasion", event.target.value)
                      }
                      className="w-full appearance-none rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 text-sm text-ivoire outline-none transition-colors focus:border-or"
                    >
                      <option value="" className="bg-noir text-ivoire">
                        {t.book.occasionPlaceholder}
                      </option>

                      {t.book.occasions.map((occasion) => (
                        <option
                          key={occasion.value}
                          value={occasion.value}
                          className="bg-noir text-ivoire"
                        >
                          {occasion.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
                      {t.book.notesLabel}
                    </label>

                    <textarea
                      value={guestInfo.notes}
                      onChange={(event) =>
                        updateGuestInfo("notes", event.target.value)
                      }
                      placeholder={t.book.notesPlaceholder}
                      rows={5}
                      className="w-full resize-none rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 text-sm leading-7 text-ivoire outline-none transition-colors placeholder:text-ivoire/30 focus:border-or"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group flex w-full items-center justify-center gap-3 rounded-xl bg-or px-6 py-4 text-[9px] uppercase tracking-[0.18em] text-noir transition-colors hover:bg-lumiere"
                  >
                    {t.book.reviewCta}

                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </form>
              </div>
            )}

            {/* STEP 6 — CONFIRMATION */}
            {step === 6 && (
              <div>
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "06")}
                  title={t.book.step6Title}
                  sub={
                    bookingReference
                      ? t.book.step6SubSaved
                      : t.book.step6SubCheck
                  }
                />

                <div className="max-w-2xl rounded-xl border border-ivoire/15 bg-noir-profond">
                  <div className="divide-y divide-ivoire/5">
                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/50">
                        <CalendarDays className="h-4 w-4 text-or" />
                        {t.book.labelDate}
                      </span>

                      <span className="text-xs capitalize text-ivoire">
                        {formattedDate}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/50">
                        <Building2 className="h-4 w-4 text-or" />
                        {t.book.labelSpace}
                      </span>

                      <span className="text-xs text-ivoire">
                        {selectedSpaceData?.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/50">
                        <Clock3 className="h-4 w-4 text-or" />
                        {t.book.labelTime}
                      </span>

                      <span className="text-xs text-ivoire">
                        {selectedTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/50">
                        <Users className="h-4 w-4 text-or" />
                        {t.book.labelGuests}
                      </span>

                      <span className="text-xs text-ivoire">
                        {guests}{" "}
                        {guests > 1 ? t.book.personMany : t.book.personOne}
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-ivoire/5 px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/50">
                        <CreditCard className="h-4 w-4 text-or" />
                        {t.book.labelDeposit}
                      </span>

                      <span className="text-sm text-or">
                        {RESERVATION_AMOUNT.toLocaleString(intlLocale)}{" "}
                        {CURRENCY}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    {bookingReference ? (
                      <div className="rounded-xl border border-or/40 bg-or/[0.06] px-6 py-8 text-center">
                        <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/50">
                          {t.book.referenceLabel}
                        </p>

                        <p className="mt-4 font-revolve text-[clamp(1.5rem,3vw,2rem)] leading-none text-or">
                          {bookingReference}
                        </p>

                        <p className="mx-auto mt-5 max-w-sm text-[10px] leading-5 text-ivoire/45">
                          {t.book.referenceSaved}
                        </p>

                        <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
                          <Cta href="/account">{t.book.viewAccount}</Cta>

                          <button
                            type="button"
                            onClick={resetBooking}
                            className="text-[10px] uppercase tracking-[0.2em] text-ivoire/40 transition-colors hover:text-or"
                          >
                            {t.book.newBooking}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={submitReservation}
                          disabled={isSubmittingReservation}
                          className="group flex w-full items-center justify-center gap-3 rounded-xl bg-or px-6 py-4 text-[9px] uppercase tracking-[0.18em] text-noir transition-colors hover:bg-lumiere disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSubmittingReservation ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              {t.book.saving}
                            </>
                          ) : (
                            <>
                              {t.book.confirmCta}
                              <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                            </>
                          )}
                        </button>

                        <p className="mt-4 text-center text-[10px] leading-5 text-ivoire/40">
                          {t.book.confirmNote}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ERROR */}
            {errorMessage && (
              <div className="mt-6 max-w-2xl rounded-xl border border-lumiere/30 bg-lumiere/10 px-4 py-4 text-xs text-lumiere">
                {errorMessage}
              </div>
            )}

            {/* BACK */}
            {step > 1 && step < 6 && (
              <button
                type="button"
                onClick={goBack}
                className="mt-8 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-ivoire/40 transition-colors hover:text-or"
              >
                <ArrowLeft className="h-4 w-4" />
                {t.book.previousStep}
              </button>
            )}
          </section>

          {/* SUMMARY */}
          {step < 6 && (
            <aside>
              <div className="sticky top-8 rounded-xl border border-ivoire/15 bg-noir-profond">
                <div className="border-b border-ivoire/10 px-6 py-5">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/45">
                    {t.book.recapKicker}
                  </p>

                  <p className="mt-1 font-revolve text-lg leading-none text-or">
                    {t.book.recapTitle}
                  </p>
                </div>

                <div className="divide-y divide-ivoire/5">
                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <CalendarDays className="mt-0.5 h-4 w-4 text-or/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/40">
                          {t.book.labelDate}
                        </p>

                        <p className="mt-1 text-xs capitalize text-ivoire/80">
                          {formattedDate || t.book.notSelectedDate}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Building2 className="mt-0.5 h-4 w-4 text-or/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/40">
                          {t.book.labelSpace}
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {selectedSpaceData?.label || t.book.notSelectedSpace}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Clock3 className="mt-0.5 h-4 w-4 text-or/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/40">
                          {t.book.labelTime}
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {selectedTime || t.book.notSelectedTime}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Users className="mt-0.5 h-4 w-4 text-or/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/40">
                          {t.book.labelGuests}
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {guests}{" "}
                          {guests > 1 ? t.book.personMany : t.book.personOne}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-ivoire/5 px-6 py-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-[0.15em] text-ivoire/40">
                        {t.book.labelDeposit}
                      </span>

                      <span className="text-sm text-or">
                        {RESERVATION_AMOUNT.toLocaleString(intlLocale)}{" "}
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

      {/* CONTACT — horaires et coordonnées */}
      <section className="border-t border-ivoire/10 bg-noir-profond">
        <div className="nubi-shell grid gap-14 py-28 md:py-32 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Eyebrow rule>{t.book.contactEyebrow}</Eyebrow>

            <Display className="mt-6 text-[clamp(2.4rem,5.5vw,4.2rem)]">
              {t.book.contactTitle}
              <br />
              <span className="text-or">{t.book.contactAccent}</span>
            </Display>

            <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/50">
              {CONTACT.address.district} · {CONTACT.address.street},{" "}
              {CONTACT.address.city}, {CONTACT.address.country}.{" "}
              {t.book.contactLead}
            </p>

            <div className="mt-9 flex flex-col items-start gap-6">
              <UnderlineLink href="/contact">{t.book.contactWrite}</UnderlineLink>

              <UnderlineLink href="/carte">{t.book.contactCarte}</UnderlineLink>
            </div>
          </div>

          <div className="lg:col-span-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivoire/40">
              {t.book.hoursTitle}
            </p>

            <div className="mt-5 border-t border-ivoire/10">
              {t.ui.hours.map((hour) => (
                <div
                  key={hour.days}
                  className="flex items-center justify-between border-b border-ivoire/10 py-3.5"
                >
                  <span className="text-[13px] text-ivoire/50">
                    {hour.days}
                  </span>

                  <span
                    className={
                      hour.time === t.book.hoursClosed
                        ? "text-[13px] text-ivoire/30"
                        : "text-[13px] text-or"
                    }
                  >
                    {hour.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivoire/40">
              {t.book.coordsTitle}
            </p>

            <div className="mt-5 space-y-4">
              <a
                href={`tel:${CONTACT.phoneDial}`}
                className="block text-sm text-ivoire/70 transition-colors hover:text-or"
              >
                {CONTACT.phoneDisplay}
              </a>

              <a
                href={`mailto:${CONTACT.email}`}
                className="block text-sm text-ivoire/70 transition-colors hover:text-or"
              >
                {CONTACT.email}
              </a>

              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-ivoire/70 transition-colors hover:text-or"
              >
                {t.book.instagram}
              </a>
            </div>

            <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-ivoire/40">
              {t.book.universesTitle}
            </p>

            <div className="mt-4 flex flex-col gap-2">
              {NAV.experiences.map((experience) => (
                <Link
                  key={experience.href}
                  href={experience.href}
                  className="w-fit text-sm text-ivoire/60 transition-colors hover:text-or"
                >
                  {experienceNames[experience.href]}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
