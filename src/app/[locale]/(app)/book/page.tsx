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
  Halo,
  UnderlineLink,
} from "@/components/nubi-ui";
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
  telephone: string;
  occasion: string;
  notes: string;
}

const RESERVATION_AMOUNT = 10000;

/* Au-delà de dix couverts, ce n'est plus une réservation mais une
   privatisation : elle se négocie avec l'équipe, jamais en ligne. La
   validation de l'API reste plus large (1–20) pour que la maison puisse
   enregistrer une grande tablée prise par téléphone. */
const MAX_ONLINE_GUESTS = 10;

/* Le montant est décidé côté serveur ; ce que le client lit ici, c'est le
   franc CFA, comme partout sur le site. */
const CURRENCY_LABEL = "FCFA";

const SPACE_IDS: SpaceType[] = ["terrasse", "gastro", "boite"];

const SPACE_ICONS: Record<SpaceType, typeof Building2> = {
  terrasse: Building2,
  gastro: UtensilsCrossed,
  boite: MoonStar,
};

/* Les créneaux viennent des heures d'ouverture de la dictionnaire, ils ne
   les contredisent pas : NUBI ouvre à 18:00 — à 21:00 pour la boîte — et
   ferme à 01:00, 03:00 le vendredi et le samedi seulement. Le lundi, la
   maison est fermée : le calendrier ne propose pas ce jour. */
const OPEN_MINUTES: Record<SpaceType, number> = {
  terrasse: 18 * 60,
  gastro: 18 * 60,
  boite: 21 * 60,
};

/* Une table se prend jusqu'à deux heures avant la fermeture. */
const LAST_SEATING = 120;
const DAY_CLOSE = 24 * 60 + 60;
const NIGHT_CLOSE = 24 * 60 + 3 * 60;

function isClosedDay(date: Date) {
  return date.getDay() === 1;
}

function closeMinutes(date: Date | null) {
  if (!date) return DAY_CLOSE;

  const day = date.getDay();

  return day === 5 || day === 6 ? NIGHT_CLOSE : DAY_CLOSE;
}

function timeSlotsFor(space: SpaceType, date: Date | null) {
  const close = closeMinutes(date) - LAST_SEATING;
  const slots: string[] = [];

  for (let minute = OPEN_MINUTES[space]; minute <= close; minute += 30) {
    const hour = String(Math.floor(minute / 60) % 24).padStart(2, "0");
    const minutes = String(minute % 60).padStart(2, "0");

    slots.push(`${hour}:${minutes}`);
  }

  return slots;
}

/* Clé "YYYY-MM-DD" construite sur l'année/le mois/le jour *locaux* du
   calendrier choisi : toISOString() décalerait la date d'un jour selon
   le fuseau du navigateur. */
function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

/* Une page de jour : le champ prend la glace, l'action prend le violet de
   la maison, et le seul noir reste le bandeau d'horaires en bas. */
const inputClasses =
  "w-full rounded-champ border border-encre/20 bg-white px-4 py-3.5 text-sm text-encre outline-none transition-colors placeholder:text-encre/55 focus:border-violet";

const labelClasses =
  "mb-2 block text-[10px] uppercase tracking-[0.2em] text-encre/70";

const navButton =
  "flex h-9 w-9 items-center justify-center rounded-champ border border-encre/20 text-encre/70 transition-colors hover:border-violet hover:bg-violet/10 hover:text-violet";

const primaryButton =
  "group flex w-full items-center justify-center gap-3 rounded-full bg-violet px-6 py-4 text-[9px] uppercase tracking-[0.18em] text-blanc transition-colors hover:bg-violet-clair hover:text-encre";

/* Les lignes du relais, de la confirmation et du récapitulatif disent la
   même chose : une seule source par ligne, trois affichages. */
interface RecapRow {
  icon: typeof CalendarDays;
  label: string;
  value?: string;
  capitalize?: boolean;
  emphase?: boolean;
  amount?: boolean;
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
      <Eyebrow surface="clair">{number}</Eyebrow>

      <Display
        as="h1"
        surface="clair"
        className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]"
      >
        {title}
      </Display>

      {sub && (
        <p className="mt-4 max-w-xl text-sm leading-7 text-encre/70">{sub}</p>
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
  const [isPrivatisation, setIsPrivatisation] = useState(false);

  const [guestInfo, setGuestInfo] = useState<GuestInfo>({
    name: "",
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
    ? timeSlotsFor(selectedSpace, selectedDate)
    : [];

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString(intlLocale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  /* Le relais de privatisation écrit la demande à la place du visiteur :
     l'appel et WhatsApp partent avec la date, l'espace et l'heure déjà
     renseignés. C'est un relais, pas une réservation — la base ne bouge
     pas et aucun acompte n'est demandé. */
  const privatisationMessage = t.book.privateMessage
    .replace("{guests}", t.book.privateGuests.toLowerCase())
    .replace("{space}", selectedSpaceData?.label ?? t.book.notSelectedSpace)
    .replace("{date}", formattedDate || t.book.notSelectedDate)
    .replace("{time}", selectedTime || t.book.notSelectedTime);

  const privatisationWhatsAppHref = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
    privatisationMessage
  )}`;

  const privatisationCallHref = `tel:${CONTACT.phoneDial}`;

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
    setIsPrivatisation(false);

    setGuestInfo({
      name: "",
      telephone: "",
      occasion: "",
      notes: "",
    });

    setBookingReference("");
    setErrorMessage("");
    setIsSubmittingReservation(false);
  }

  const relayRows: RecapRow[] = [
    {
      icon: CalendarDays,
      label: t.book.labelDate,
      value: formattedDate,
      capitalize: true,
    },
    {
      icon: Building2,
      label: t.book.labelSpace,
      value: selectedSpaceData?.label,
    },
    { icon: Clock3, label: t.book.labelTime, value: selectedTime },
    {
      icon: Users,
      label: t.book.labelGuests,
      value: t.book.privateGuests,
    },
  ];

  const summaryRows: RecapRow[] = [
    {
      icon: CalendarDays,
      label: t.book.labelDate,
      value: formattedDate,
      capitalize: true,
    },
    {
      icon: Building2,
      label: t.book.labelSpace,
      value: selectedSpaceData?.label,
    },
    { icon: Clock3, label: t.book.labelTime, value: selectedTime },
    {
      icon: Users,
      label: t.book.labelGuests,
      value: `${guests} ${guests > 1 ? t.book.personMany : t.book.personOne}`,
    },
    {
      icon: CreditCard,
      label: t.book.labelDeposit,
      value: `${RESERVATION_AMOUNT.toLocaleString(intlLocale)} ${CURRENCY_LABEL}`,
      emphase: true,
      amount: true,
    },
  ];

  const recapRows: RecapRow[] = [
    {
      icon: CalendarDays,
      label: t.book.labelDate,
      value: formattedDate || t.book.notSelectedDate,
      capitalize: true,
    },
    {
      icon: Building2,
      label: t.book.labelSpace,
      value: selectedSpaceData?.label || t.book.notSelectedSpace,
    },
    {
      icon: Clock3,
      label: t.book.labelTime,
      value: selectedTime || t.book.notSelectedTime,
    },
    {
      icon: Users,
      label: t.book.labelGuests,
      value: isPrivatisation
        ? t.book.privateGuests
        : `${guests} ${guests > 1 ? t.book.personMany : t.book.personOne}`,
    },
  ];

  return (
    <main className="min-h-screen bg-blanc text-encre">
      {/* HERO — une bande typographique : le formulaire doit rester visible
          sans défilement, et rien n'est écrit sur une photo. */}
      <section className="nubi-voile-jour relative overflow-hidden border-b border-encre/12 pb-12 pt-16 md:pb-14">
        <Halo jour />

        <div className="nubi-shell relative z-10 flex flex-col gap-9 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow rule surface="clair">
              {t.book.heroEyebrow}
            </Eyebrow>

            <Display
              as="h1"
              className="nubi-velum nubi-retard-2 mt-6 text-[clamp(2.4rem,5.5vw,4.4rem)]"
              surface="clair"
            >
              {t.book.heroTitle}
              <br />
              <span className="text-violet">{t.book.heroAccent}</span>
            </Display>
          </div>

          <p className="nubi-rise nubi-retard-4 max-w-sm text-sm leading-7 text-encre/70">
            {t.book.heroLead}
          </p>
        </div>
      </section>

      {/* Le parcours se lit comme un sommaire de revue : numéros 01–06,
          filets, et seule l'étape en cours porte le violet de la maison. */}
      <nav
        aria-label={t.book.stepsAria}
        className="border-b border-encre/12 bg-perle"
      >
        <ol className="nubi-shell nubi-vue flex items-end gap-2 overflow-x-auto py-6 md:gap-5">
          {t.book.steps.map((label, index) => {
            const id = index + 1;
            const current = step === id;
            const done = step > id;

            return (
              <li
                key={id}
                className={[
                  "flex min-w-max flex-1 items-baseline gap-2 border-b pb-2 md:gap-3",
                  current
                    ? "border-violet"
                    : done
                      ? "border-encre/30"
                      : "border-encre/12",
                ].join(" ")}
              >
                <span
                  className={[
                    "text-[10px] leading-none",
                    current ? "text-violet" : "text-encre/70",
                  ].join(" ")}
                >
                  {String(id).padStart(2, "0")}
                </span>

                <span
                  className={[
                    "text-[9px] uppercase tracking-[0.22em] md:text-[10px]",
                    current ? "text-encre" : "text-encre/70",
                  ].join(" ")}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* CONTENT */}
      <div className="nubi-shell nubi-vue py-16 md:py-20">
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

                <div className="nubi-glass-jour max-w-2xl overflow-hidden rounded-cadre">
                  <div className="flex items-center justify-between border-b border-encre/12 px-5 py-5">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      className={navButton}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="text-center">
                      <p className="text-sm capitalize text-encre">
                        {monthLabel}
                      </p>

                      <CalendarDays className="mx-auto mt-2 h-4 w-4 text-violet" />
                    </div>

                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      className={navButton}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 border-b border-encre/12">
                    {t.book.calendarDayNames.map((day) => (
                      <div
                        key={day}
                        className="py-4 text-center text-[8px] uppercase tracking-[0.15em] text-encre/70"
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
                            className="aspect-square border-b border-r border-encre/8"
                          />
                        );
                      }

                      const past = isPastDate(date);
                      const closed = isClosedDay(date);
                      const blocked = past || closed;
                      const selected = isSameDay(selectedDate, date);
                      const isToday = isSameDay(today, date);

                      return (
                        <button
                          key={date.toISOString()}
                          type="button"
                          disabled={blocked}
                          onClick={() => selectDate(date)}
                          title={closed ? t.book.closedMonday : undefined}
                          className={[
                            "relative aspect-square border-b border-r border-encre/8 text-sm transition-colors duration-300",
                            blocked
                              ? "cursor-not-allowed text-encre/40"
                              : "text-encre/70 hover:bg-violet/12 hover:text-encre",
                            selected
                              ? "bg-violet text-blanc hover:bg-violet hover:text-blanc"
                              : "",
                          ].join(" ")}
                        >
                          {date.getDate()}

                          {isToday && !selected && (
                            <span className="absolute bottom-3 left-1/2 h-px w-1 -translate-x-1/2 bg-violet" />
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
                          "group relative flex min-h-[230px] flex-col justify-between p-6 text-left transition-all duration-500",
                          selected
                            ? "bg-violet text-blanc"
                            : "nubi-glass-jour text-encre hover:border-violet/45",
                        ].join(" ")}
                      >
                        <div
                          className={[
                            "flex h-12 w-12 items-center justify-center rounded-full border transition-colors duration-500",
                            selected
                              ? "border-blanc/40 bg-blanc/12"
                              : "border-encre/20 bg-white/50",
                          ].join(" ")}
                        >
                          <Icon
                            className={[
                              "h-5 w-5",
                              selected ? "text-blanc" : "text-violet",
                            ].join(" ")}
                          />
                        </div>

                        <div>
                          <p
                            className={[
                              "text-[9px] uppercase tracking-[0.2em]",
                              selected ? "text-blanc/85" : "text-encre/70",
                            ].join(" ")}
                          >
                            {space.label}
                          </p>

                          <p
                            className={[
                              "mt-3 text-xs leading-6",
                              selected ? "text-blanc/85" : "text-encre/70",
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
                            selected ? "text-blanc" : "text-encre/45",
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
                      className="group flex items-center justify-center gap-3 rounded-champ border border-encre/18 bg-white px-5 py-5 text-sm text-encre/70 transition-colors duration-300 hover:border-violet hover:bg-violet hover:text-blanc"
                    >
                      <Clock3 className="h-4 w-4 text-encre/45 transition-colors group-hover:text-blanc" />

                      {time}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4 — INVITÉS : la réservation en ligne s'arrête à dix
                couverts. Au-delà, l'étape devient un relais de privatisation. */}
            {step === 4 && !isPrivatisation && (
              <div>
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "04")}
                  title={t.book.step4Title}
                  sub={`${formattedDate} · ${selectedSpaceData?.label} · ${selectedTime}`}
                />

                <div className="nubi-glass-jour max-w-2xl rounded-cadre p-6 md:p-10">
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-violet/30 bg-violet/8">
                      <Users className="h-7 w-7 text-violet" />
                    </div>

                    <p className="mt-6 text-[9px] uppercase tracking-[0.18em] text-encre/70">
                      {t.book.guestsLabel}
                    </p>

                    <p className="mt-2 text-xs text-encre/70">
                      {t.book.guestsMax}
                    </p>

                    <div className="mt-8 flex items-center overflow-hidden rounded-champ border border-encre/18 bg-white">
                      <button
                        type="button"
                        disabled={guests <= 1}
                        onClick={() =>
                          setGuests((value) => Math.max(1, value - 1))
                        }
                        className="flex h-12 w-12 items-center justify-center text-encre/70 transition-colors hover:bg-violet hover:text-blanc disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-encre/70"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="flex h-12 w-16 items-center justify-center border-x border-encre/12 text-base text-encre">
                        {guests}
                      </span>

                      {/* Le onzième convive ne s'ajoute pas : il ouvre la
                          privatisation. */}
                      <button
                        type="button"
                        onClick={() => {
                          if (guests >= MAX_ONLINE_GUESTS) {
                            setIsPrivatisation(true);

                            return;
                          }

                          setGuests((value) => value + 1);
                        }}
                        className="flex h-12 w-12 items-center justify-center text-encre/70 transition-colors hover:bg-violet hover:text-blanc"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsPrivatisation(true)}
                      className="mt-9 border-b border-encre/25 pb-2 text-center text-[9px] uppercase tracking-[0.22em] text-encre/70 transition-colors duration-500 hover:border-violet hover:text-violet"
                    >
                      {t.book.largePartyPrompt}{" "}
                      <span className="text-encre">{t.book.largePartyCta}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage("");
                      setStep(5);
                    }}
                    className={primaryButton}
                  >
                    {t.book.continue}

                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4, relais — PRIVATISATION : la demande est déjà écrite,
               l'équipe la conclut par message ou par appel. Ni acompte, ni
               ligne en base. */}
            {step === 4 && isPrivatisation && (
              <div>
                <StepHeading
                  number={t.book.stepKicker.replace("{n}", "04")}
                  title={t.book.privateTitle}
                  sub={t.book.privateLead}
                />

                <div className="nubi-glass-jour max-w-2xl overflow-hidden rounded-cadre">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-encre/12 px-6 py-5 md:px-10">
                    <Eyebrow surface="clair">{t.book.privateEyebrow}</Eyebrow>

                    <span className="text-[9px] uppercase tracking-[0.2em] text-encre/70">
                      {t.book.privateSummary}
                    </span>
                  </div>

                  <div className="divide-y divide-encre/10 px-6 md:px-10">
                    {relayRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between py-4"
                      >
                        <span className="flex items-center gap-3 text-xs text-encre/70">
                          <row.icon className="h-4 w-4 text-violet" />
                          {row.label}
                        </span>

                        <span
                          className={[
                            "text-xs text-encre",
                            row.capitalize ? "capitalize" : "",
                          ].join(" ")}
                        >
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-encre/12 px-6 py-8 md:px-10">
                    {/* Le relais part dans un onglet à part : le parcours en
                        six étapes reste en place derrière. */}
                    <Cta
                      className="w-full"
                      href={privatisationWhatsAppHref}
                      newTab
                      variant="noir"
                    >
                      {t.book.privateWhatsApp}
                    </Cta>

                    <div className="mt-4">
                      <Cta
                        className="w-full"
                        href={privatisationCallHref}
                        variant="contour"
                      >
                        {t.book.privateCall}
                      </Cta>
                    </div>

                    <Link
                      href="/privatisation"
                      className="mt-8 w-fit border-b border-encre/25 pb-2 text-[9px] uppercase tracking-[0.22em] text-encre transition-colors duration-500 hover:border-violet hover:text-violet"
                    >
                      {t.book.privateSection}
                    </Link>

                    <p className="mt-4 text-[10px] leading-6 text-encre/70">
                      {t.book.privateNote}
                    </p>

                    <button
                      type="button"
                      onClick={() => setIsPrivatisation(false)}
                      className="mt-6 w-fit border-b border-encre/25 pb-2 text-[9px] uppercase tracking-[0.22em] text-encre transition-colors duration-500 hover:border-violet hover:text-violet"
                    >
                      {t.book.privateBack}
                    </button>
                  </div>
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
                  className="nubi-glass-jour max-w-2xl space-y-5 rounded-cadre px-6 py-8 md:px-9 md:py-10"
                >
                  <div>
                    <label className={labelClasses}>{t.book.nameLabel}</label>

                    <input
                      type="text"
                      value={guestInfo.name}
                      onChange={(event) =>
                        updateGuestInfo("name", event.target.value)
                      }
                      placeholder={t.book.namePlaceholder}
                      className={inputClasses}
                    />
                  </div>

                  <div>
                    <label className={labelClasses}>{t.book.phoneLabel}</label>

                    <div className="relative">
                      <div className="phone-field phone-field-jour">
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

                      <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-encre/45" />
                    </div>

                    <p className="mt-2 text-[10px] text-encre/70">
                      {t.book.phoneHelp}
                    </p>
                  </div>

                  <div>
                    <label className={labelClasses}>
                      {t.book.occasionLabel}
                    </label>

                    <select
                      value={guestInfo.occasion}
                      onChange={(event) =>
                        updateGuestInfo("occasion", event.target.value)
                      }
                      className={`${inputClasses} appearance-none`}
                    >
                      <option value="" className="bg-blanc text-encre">
                        {t.book.occasionPlaceholder}
                      </option>

                      {t.book.occasions.map((occasion) => (
                        <option
                          key={occasion.value}
                          value={occasion.value}
                          className="bg-blanc text-encre"
                        >
                          {occasion.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClasses}>{t.book.notesLabel}</label>

                    <textarea
                      value={guestInfo.notes}
                      onChange={(event) =>
                        updateGuestInfo("notes", event.target.value)
                      }
                      placeholder={t.book.notesPlaceholder}
                      rows={5}
                      className={`${inputClasses} leading-7`}
                    />
                  </div>

                  <button type="submit" className={primaryButton}>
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

                <div className="nubi-glass-jour max-w-2xl overflow-hidden rounded-cadre">
                  <div className="divide-y divide-encre/10">
                    {summaryRows.map((row) => (
                      <div
                        key={row.label}
                        className={[
                          "flex items-center justify-between px-6 py-5",
                          row.emphase ? "bg-perle/70" : "",
                        ].join(" ")}
                      >
                        <span className="flex items-center gap-3 text-xs text-encre/70">
                          <row.icon className="h-4 w-4 text-violet" />
                          {row.label}
                        </span>

                        <span
                          className={[
                            row.amount
                              ? "text-sm font-medium text-violet-profond"
                              : "text-xs text-encre",
                            row.capitalize ? "capitalize" : "",
                          ].join(" ")}
                        >
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="px-6 py-6">
                    {bookingReference ? (
                      <div className="rounded-carte border border-violet/30 bg-violet/6 px-6 py-8 text-center">
                        <p className="text-[9px] uppercase tracking-[0.2em] text-encre/70">
                          {t.book.referenceLabel}
                        </p>

                        <p className="mt-4 font-revolve text-[clamp(1.5rem,3vw,2rem)] leading-none text-violet-profond">
                          {bookingReference}
                        </p>

                        <p className="mx-auto mt-5 max-w-sm text-[10px] leading-5 text-encre/70">
                          {t.book.referenceSaved}
                        </p>

                        <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
                          <Cta
                            href={`tel:${CONTACT.phoneDial}`}
                            variant="noir"
                          >
                            {t.book.callTeam}
                          </Cta>

                          <button
                            type="button"
                            onClick={resetBooking}
                            className="text-[10px] uppercase tracking-[0.2em] text-encre/70 transition-colors hover:text-violet"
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
                          className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-50`}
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

                        <p className="mt-4 text-center text-[10px] leading-5 text-encre/70">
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
              <div className="mt-6 max-w-2xl rounded-carte border border-encre/35 bg-encre/6 px-4 py-4 text-xs text-encre">
                {errorMessage}
              </div>
            )}

            {/* BACK */}
            {step > 1 && step < 6 && (
              <button
                type="button"
                onClick={goBack}
                className="mt-8 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-encre/70 transition-colors hover:text-violet"
              >
                <ArrowLeft className="h-4 w-4" />
                {t.book.previousStep}
              </button>
            )}
          </section>

          {/* SUMMARY */}
          {step < 6 && (
            <aside>
              <div className="nubi-glass-jour sticky top-8 overflow-hidden rounded-cadre">
                <div className="border-b border-encre/12 px-6 py-5">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-encre/70">
                    {t.book.recapKicker}
                  </p>

                  <p className="mt-1 font-revolve text-lg leading-none text-violet">
                    {t.book.recapTitle}
                  </p>
                </div>

                <div className="divide-y divide-encre/10">
                  {recapRows.map((row) => (
                    <div key={row.label} className="px-6 py-5">
                      <div className="flex items-start gap-4">
                        <row.icon className="mt-0.5 h-4 w-4 text-violet/70" />

                        <div>
                          <p className="text-[9px] uppercase tracking-[0.15em] text-encre/70">
                            {row.label}
                          </p>

                          <p
                            className={[
                              "mt-1 text-xs text-encre/70",
                              row.capitalize ? "capitalize" : "",
                            ].join(" ")}
                          >
                            {row.value}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="bg-perle/70 px-6 py-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-[0.15em] text-encre/70">
                        {t.book.labelDeposit}
                      </span>

                      {/* La privatisation ne se paie pas en ligne : le
                          récapitulatif ne promet donc aucun acompte. */}
                      <span className="text-sm font-medium text-violet-profond">
                        {isPrivatisation
                          ? t.book.privateDeposit
                          : `${RESERVATION_AMOUNT.toLocaleString(intlLocale)} ${CURRENCY_LABEL}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* CONTACT — le seul noir de la page : horaires et coordonnées. */}
      <section className="nubi-voile text-blanc">
        <div className="nubi-shell nubi-vue grid gap-14 py-28 md:py-32 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Eyebrow rule>{t.book.contactEyebrow}</Eyebrow>

            <Display className="mt-6 text-[clamp(2.4rem,5.5vw,4.2rem)]">
              {t.book.contactTitle}
              <br />
              <span className="text-violet-clair">{t.book.contactAccent}</span>
            </Display>

            <p className="mt-7 max-w-md text-sm leading-7 text-mauve-clair/75">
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
            <p className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
              {t.book.hoursTitle}
            </p>

            <div className="mt-5 border-t border-mauve/25">
              {t.ui.hours.map((hour) => (
                <div
                  key={hour.days}
                  className="flex items-center justify-between border-b border-mauve/25 py-3.5"
                >
                  <span className="text-[13px] text-mauve-clair/75">
                    {hour.days}
                  </span>

                  <span
                    className={
                      hour.time === t.book.hoursClosed
                        ? "text-[13px] text-mauve-clair/75"
                        : "text-[13px] text-violet-clair"
                    }
                  >
                    {hour.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
              {t.book.coordsTitle}
            </p>

            <div className="mt-5 space-y-4">
              <a
                href={`tel:${CONTACT.phoneDial}`}
                className="block text-sm text-mauve-clair/75 transition-colors hover:text-violet-clair"
              >
                {CONTACT.phoneDisplay}
              </a>

              <a
                href={`mailto:${CONTACT.email}`}
                className="block text-sm text-mauve-clair/75 transition-colors hover:text-violet-clair"
              >
                {CONTACT.email}
              </a>

              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-mauve-clair/75 transition-colors hover:text-violet-clair"
              >
                {t.book.instagram}
              </a>
            </div>

            <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
              {t.book.universesTitle}
            </p>

            <div className="mt-4 flex flex-col gap-2">
              {NAV.experiences.map((experience) => (
                <Link
                  key={experience.href}
                  href={experience.href}
                  className="w-fit text-sm text-mauve-clair/75 transition-colors hover:text-violet-clair"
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
