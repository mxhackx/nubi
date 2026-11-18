"use client";

import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Minus, Phone, Plus, Users, Loader2, Building2 } from "lucide-react";
import { Suspense, useCallback, useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PhoneInput } from "react-international-phone";
import { Eyebrow } from "../components/nubi-ui";
import { ParcoursPrivatisation } from "../components/parcours-privatisation";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT } from "@/lib/nubi/brand";
import { createReservation, type ApiReservation } from "@/lib/nubi/api";
import { ESPACES_OUVERTS, MAX_ONLINE_GUESTS, SPACE_API_VALUES, creneauxPour, grouperCreneaux, type SpaceType } from "@/lib/nubi/reservation";
import { Photo } from "@/components/photo";
import { Step, GuestInfo, SPACE_OPTIONS, OCCASIONS, ORDRE_DES_ETAPES, rangDe, ETAPES_DANS_L_ORDRE, toDateKey, StepHeading, LectureDuParcours } from "./etapes";

export default function BookPage() {
  const [step, setStep] = useState<Step>(ORDRE_DES_ETAPES[0]);

  const [calendarDate, setCalendarDate] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  });

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSpace, setSelectedSpace] = useState<SpaceType | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [guests, setGuests] = useState(2);

  const router = useRouter();
  const [parcours, setParcours] = useState<"reservation" | "privatisation">("reservation");

  const allerAuParcours = useCallback(
    (cible: "reservation" | "privatisation") => {
      router.push(cible === "privatisation" ? "/book?parcours=privatisation" : "/book", {
        scroll: false,
      });
      setParcours(cible);
      requestAnimationFrame(() =>
        document.getElementById("parcours")?.scrollIntoView({ behavior: "smooth" })
      );
    },
    [router]
  );

  const ouvrirPrivatisation = useCallback(() => allerAuParcours("privatisation"), [allerAuParcours]);
  const revenirALaReservation = useCallback(() => allerAuParcours("reservation"), [allerAuParcours]);

  const [guestInfo, setGuestInfo] = useState<GuestInfo>({
    name: "",
    telephone: "",
    occasion: "",
    notes: "",
  });

  const [isSubmittingReservation, setIsSubmittingReservation] =
    useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [booking, setBooking] = useState<ApiReservation | null>(
    null
  );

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

  /* La main mise par la porte rapide. */
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);

    const dateClé = query.get("date") ?? "";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateClé)) return;

    const [annee = 0, mois = 0, jour = 0] = dateClé.split("-").map(Number);

    const date = new Date(annee, mois - 1, jour);

    if (toDateKey(date) !== dateClé || date < today) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de l'URL, impossible au rendu serveur (voir plus haut)
    setSelectedDate(date);
    setCalendarDate(new Date(annee, mois - 1, 1));

    const espace = query.get("space") as SpaceType | null;

    if (!espace || !ESPACES_OUVERTS.some((option) => option.id === espace)) return;

    setSelectedSpace(espace);

    const heure = query.get("time") ?? "";

    if (!creneauxPour(espace, toDateKey(date)).includes(heure)) {
      setStep(4);

      return;
    }

    setSelectedTime(heure);

    const couverts = Number(query.get("guests"));

    if (
      !Number.isInteger(couverts) ||
      couverts < 1 ||
      couverts > MAX_ONLINE_GUESTS
    ) {
      setStep(4);

      return;
    }

    setGuests(couverts);
    setStep(5);
  }, [today]);

  const selectedSpaceData = SPACE_OPTIONS.find(
    (space) => space.id === selectedSpace
  );

  const availableTimeSlots = useMemo(
    () =>
      selectedSpace
        ? creneauxPour(selectedSpace, selectedDate ? toDateKey(selectedDate) : undefined)
        : [],
    [selectedSpace, selectedDate]
  );

  useEffect(() => {
    if (selectedTime && !availableTimeSlots.includes(selectedTime)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- l'heure suit la rangée du jour
      setSelectedTime("");
    }
  }, [availableTimeSlots, selectedTime]);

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
    setStep(5);
  }

  function goBack() {
    setErrorMessage("");

    const rang = ORDRE_DES_ETAPES.indexOf(step);
    if (rang <= 0) return;

    setStep(ORDRE_DES_ETAPES[rang - 1]);
  }

  function apresLesConvives(): Step {
    if (!selectedDate) return 1;
    if (!selectedSpace) return 2;
    if (!selectedTime) return 3;
    return 5;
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

    if (!guestInfo.telephone.trim()) {
      setErrorMessage("Veuillez renseigner votre numéro de téléphone.");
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
      setErrorMessage("Votre réservation est incomplète.");
      return;
    }

    if (isSubmittingReservation || booking) return;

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

      setBooking(reservation);
    } catch (error) {
      console.error("Erreur enregistrement réservation :", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de l'enregistrement de votre réservation."
      );

      setIsSubmittingReservation(false);
    }
  }

  function resetBooking() {
    setStep(ORDRE_DES_ETAPES[0]);
    setSelectedDate(null);
    setSelectedSpace(null);
    setSelectedTime("");
    setGuests(2);

    setGuestInfo({
      name: "",
      telephone: "",
      occasion: "",
      notes: "",
    });

    setBooking(null);
    setErrorMessage("");
    setIsSubmittingReservation(false);
  }

  return (
    <main className="nubi-jour bg-blanc text-encre">

      <section
        data-nubi-chrome="fronton"
        className="nubi-fronton-blanc nubi-nuit relative overflow-hidden text-ivoire"
      >

        <Photo
          src={NUBI_IMAGES.soireeTerrasseBar}
          alt="Une soirée au bar des terrasses du NUBI, tables occupées sous les lumières"
          className="\n absolute\n inset-0\n h-full\n w-full\n object-cover\n min-[1200px]:object-[50%_15%]\n "
          fill
          sizes="100vw"
          priority
        />

        <div aria-hidden="true" className="absolute inset-0 bg-[rgb(10_8_16/0.22)]" />

        <div className="relative z-10 mx-auto flex min-h-[calc(52vh_+_88px)] w-full max-w-[1400px] flex-col items-start justify-end px-3 pb-14 pt-[200px] text-left md:px-12">

          <Eyebrow tone="ivoire" className="[&_span]:text-ivoire/80">{parcours === "privatisation" ? "Privatisation" : "Réservation"}</Eyebrow>

          <h1 className="mt-5 font-revolve uppercase tracking-[0.06em] text-ivoire">
            {parcours === "privatisation" ? "Le lieu," : "Réservez"}{" "}
            <span>
              {parcours === "privatisation" ? "rien que pour vous." : "votre soirée."}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-ivoire/85">
            {parcours === "privatisation"
              ? `Au-delà de ${MAX_ONLINE_GUESTS} convives, NUBI s'ouvre en exclusivité : composez votre demande, l'équipe vous répond avec une proposition.`
              : "Une date, un univers, une heure. La terrasse ou la nuit — votre expérience NUBI se compose ici, à Cotonou."}
          </p>

          {parcours === "reservation" && (
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={ouvrirPrivatisation}
                className="nubi-bouton nubi-bouton-pleine group inline-flex items-center gap-4 px-7 py-4 text-[13px] uppercase tracking-[0.2em]"
              >
                Privatiser le lieu
                <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </button>
              <span className="text-[13px] uppercase tracking-[0.2em] text-ivoire/80">
                Plus de {MAX_ONLINE_GUESTS} convives
              </span>
            </div>
          )}
        </div>
      </section>

      <div id="parcours" className="scroll-mt-24" />
      <Suspense fallback={null}>
        <LectureDuParcours onChange={setParcours} />
      </Suspense>

      {parcours === "privatisation" ? (
        <ParcoursPrivatisation
          dateInitiale={selectedDate ? toDateKey(selectedDate) : ""}
          onRetour={revenirALaReservation}
        />
      ) : (
      <>

      <section>
        <div className="nubi-shell py-7">
          <div className="flex items-center justify-between">
            {ETAPES_DANS_L_ORDRE.map((item, index) => {
              const rang = rangDe(item.id as Step);
              const active = rangDe(step) >= rang;
              const current = step === item.id;

              return (
                <div key={item.id} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={[
 "flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-medium transition-colors duration-500",
                        active
                          ? "border-brun-clair bg-brun-clair text-creme-clair"
                          : "border-brun-clair/25 bg-creme text-brun/70",
                        current ? "ring-4 ring-brun-clair/15" : "",
                      ].join(" ")}
                    >
                      {rangDe(step) > rang ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        rang
                      )}
                    </div>

                    <span
                      className={[
 "mt-2 hidden text-[8px] uppercase tracking-[0.15em] sm:block",
                        active ? "text-brun" : "text-brun/55",
                      ].join(" ")}
                    >
                      {item.label}
                    </span>
                  </div>

                  {index < 5 && (
                    <div
                      className={[
 "mx-2 h-px flex-1 transition-colors duration-500",
                        rangDe(step) > rang ? "bg-brun-clair" : "bg-brun-clair/20",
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

        <div
          className={
            step === 6
              ? "mx-auto grid w-full max-w-xl gap-10"
              : "grid gap-10 lg:grid-cols-[1fr_360px]"
          }
        >
          <section>
            {/* STEP 1 — DATE */}
            {step === 1 && (
              <div>
                <StepHeading
                  number="Étape 02"
                  title="Choisissez votre date"
                  sub="Sélectionnez le jour auquel vous souhaitez profiter de votre expérience."
                />

                <div className="max-w-2xl border border-ivoire/15 bg-blanc">
                  <div className="flex items-center justify-between border-b border-ivoire/10 px-5 py-5">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      className="flex h-9 w-9 items-center justify-center border border-ivoire/15 text-ivoire/60 transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="text-center">
                      <p className="text-sm capitalize text-ivoire">
                        {monthLabel}
                      </p>

                      <CalendarDays className="mx-auto mt-2 h-4 w-4 text-metal" />
                    </div>

                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      className="flex h-9 w-9 items-center justify-center border border-ivoire/15 text-ivoire/60 transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 border-b border-ivoire/10">
                    {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(
                      (day) => (
                        <div
                          key={day}
                          className="py-4 text-center text-[8px] uppercase tracking-[0.15em] text-ivoire/60"
                        >
                          {day}
                        </div>
                      )
                    )}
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
                              : "text-ivoire/70 hover:bg-or",
                            selected
                              ? "bg-or"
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
                  number="Étape 03"
                  title="Choisissez votre espace"
                  sub={formattedDate}
                />

                <div className="grid max-w-3xl gap-4 md:grid-cols-2">
                  {SPACE_OPTIONS.map((space) => {
                    const Icon = space.icon;
                    const selected = selectedSpace === space.id;

                    return (
                      <button
                        key={space.id}
                        type="button"
                        onClick={() => selectSpace(space.id)}
                        className={[
 "nubi-bouton group relative flex min-h-[230px] flex-col justify-between p-6 text-left",
                          selected ? "nubi-bouton-pleine" : "nubi-bouton-fruste",
                        ].join(" ")}
                      >
                        <div
                          className={[
 "flex h-12 w-12 items-center justify-center border",
                            selected
                              ? "border-ivoire/20 bg-ivoire/10"
                              : "border-ivoire/15",
                          ].join(" ")}
                        >
                          <Icon
                            className={[
 "h-5 w-5",
                              selected ? "text-current" : "text-ivoire/60",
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
                                ? "opacity-70"
                                : "text-ivoire/60",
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
                            selected ? "text-blanc" : "text-ivoire/60",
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
                  number="Étape 04"
                  title="Choisissez votre heure"
                  sub={`${formattedDate} · ${selectedSpaceData?.label}`}
                />

                <div className="flex max-w-3xl flex-col gap-8">
                  {grouperCreneaux(availableTimeSlots).map((moment) => (
                    <div key={moment.titre}>
                      <p className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
                        <Clock3 className="h-3.5 w-3.5" />
                        {moment.titre}
                      </p>

                      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                        {moment.heures.map((time) => (
                          <button
                            key={time}
                            type="button"
                            onClick={() => selectTime(time)}
                            className="nubi-bouton nubi-bouton-fruste flex items-center justify-center px-3 py-4 text-sm tabular-nums"
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <StepHeading
                  number="Étape 01"
                  title="Combien serez-vous ?"
                  sub={`Jusqu'à ${MAX_ONLINE_GUESTS} personnes, la table se réserve ici en quelques étapes. Au-delà, NUBI s'ouvre en privatisation.`}
                />

                <div className="max-w-2xl border border-ivoire/15 bg-blanc p-6 md:p-10">
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="flex h-16 w-16 items-center justify-center border border-ivoire/15">
                      <Users className="h-7 w-7 text-metal" />
                    </div>

                    <p className="mt-6 text-[9px] uppercase tracking-[0.18em] text-ivoire/60">
                      Nombre de personnes
                    </p>

                    <p className="mt-2 text-xs text-ivoire/60">
                      De 1 à {MAX_ONLINE_GUESTS} personnes en ligne
                    </p>

                    <div className="mt-8 flex items-center border border-ivoire/15">
                      <button
                        type="button"
                        disabled={guests <= 1}
                        onClick={() =>
                          setGuests((value) => Math.max(1, value - 1))
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-l-xl text-ivoire/70 transition-colors hover:bg-or disabled:opacity-20 disabled:hover:bg-transparent"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="flex h-12 w-16 items-center justify-center border-x border-ivoire/10 text-base text-ivoire">
                        {guests}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          if (guests >= MAX_ONLINE_GUESTS) {
                            ouvrirPrivatisation();

                            return;
                          }

                          setGuests((value) => value + 1);
                        }}
                        className="flex h-12 w-12 items-center justify-center rounded-r-xl text-ivoire/70 transition-colors hover:bg-or"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage("");
                        ouvrirPrivatisation();
                      }}
                      className="nubi-bouton nubi-bouton-fruste group mt-9 inline-flex items-center justify-center gap-3 px-6 py-3.5 text-[9px] uppercase tracking-[0.18em]"
                    >
                      Plus de {MAX_ONLINE_GUESTS} ? Privatiser le lieu
                      <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage("");
                      setStep(apresLesConvives());
                    }}
                    className="nubi-bouton group mt-8 flex w-full items-center justify-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em]"
                  >
                    Continuer

                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div>
                <StepHeading
                  number="Étape 05"
                  title="Vos informations"
                  sub="Un nom et un numéro suffisent. Aucun compte à créer, aucun mot de passe à retenir : l'équipe NUBI vous appelle sur ce numéro."
                />

                <form
                  onSubmit={goToConfirmationStep}
                  className="max-w-2xl space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Nom complet
                    </label>

                    <input
                      type="text"
                      value={guestInfo.name}
                      onChange={(event) =>
                        updateGuestInfo("name", event.target.value)
                      }
                      placeholder="Votre nom"
                      className="nubi-saisie w-full px-4 py-3.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Numéro de téléphone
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
                            placeholder: "01 90 00 00 00",
                          }}
                          className="w-full"
                          hideDropdown={false}
                        />
                      </div>

                      <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ivoire/60" />
                    </div>

                    <p className="mt-2 text-[10px] text-ivoire/60">
                      Sélectionnez votre pays puis indiquez votre numéro :
                      c&apos;est là que l&apos;équipe vous rappelle.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Occasion
                    </label>

                    <select
                      value={guestInfo.occasion}
                      onChange={(event) =>
                        updateGuestInfo("occasion", event.target.value)
                      }
                      className="nubi-saisie w-full appearance-none px-4 py-3.5 text-sm"
                    >
                      <option value="" className="bg-blanc text-encre">
                        Sélectionner une occasion
                      </option>

                      {OCCASIONS.map((occasion) => (
                        <option
                          key={occasion}
                          value={occasion}
                          className="bg-blanc text-encre"
                        >
                          {occasion}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Notes
                    </label>

                    <textarea
                      value={guestInfo.notes}
                      onChange={(event) =>
                        updateGuestInfo("notes", event.target.value)
                      }
                      placeholder="Une demande particulière ?"
                      rows={5}
                      className="nubi-saisie w-full resize-none px-4 py-3.5 text-sm leading-7"
                    />
                  </div>

                  <button
                    type="submit"
                    className="nubi-bouton group flex w-full items-center justify-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em]"
                  >
                    Vérifier ma réservation

                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </form>
              </div>
            )}

            {/* STEP 6 — CONFIRMATION */}
            {step === 6 && (
              <div>
                <StepHeading
                  number="Étape 06"
                  title="Confirmez votre réservation"
                  centered
                  sub={
                    booking
                      ? "Votre réservation est enregistrée."
                      : "Vérifiez les informations ci-dessous avant de confirmer votre réservation."
                  }
                />

                <div className="border border-ivoire/15 bg-blanc">
                  <div className="divide-y divide-ivoire/5">
                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <CalendarDays className="h-4 w-4 text-metal" />
                        Date
                      </span>

                      <span className="text-xs capitalize text-ivoire">
                        {formattedDate}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <Building2 className="h-4 w-4 text-metal" />
                        Espace
                      </span>

                      <span className="text-xs text-ivoire">
                        {selectedSpaceData?.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <Clock3 className="h-4 w-4 text-metal" />
                        Heure
                      </span>

                      <span className="text-xs text-ivoire">
                        {selectedTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <Users className="h-4 w-4 text-metal" />
                        Invités
                      </span>

                      <span className="text-xs text-ivoire">
                        {guests} {guests > 1 ? "personnes" : "personne"}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    {booking ? (
                      <div className="border border-bleu/30 bg-bleu/[0.06] px-6 py-8 text-center">
                        <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                          Référence de votre réservation
                        </p>

                        <p className="mt-4 font-revolve text-[min(clamp(1.5rem,3vw,2rem),var(--nubi-plainte))] leading-none text-bleu">
                          {booking.reference}
                        </p>

                        <p className="mx-auto mt-5 max-w-sm text-[10px] leading-5 text-ivoire/60">
                          Notez cette référence : l&apos;équipe NUBI vous la
                          demandera au téléphone pour retrouver votre
                          table.
                        </p>

                        <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
                          <a
                            href={`tel:${CONTACT.phoneDial}`}
                            className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60 transition-colors hover:text-bleu"
                          >
                            Appeler l&apos;équipe
                          </a>

                          <button
                            type="button"
                            onClick={resetBooking}
                            className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60 transition-colors hover:text-bleu"
                          >
                            Nouvelle réservation
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={submitReservation}
                          disabled={isSubmittingReservation}
                          className="nubi-bouton group flex w-full items-center justify-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSubmittingReservation ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Enregistrement...
                            </>
                          ) : (
                            <>
                              Confirmer ma réservation
                              <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                            </>
                          )}
                        </button>

                        <p className="mt-4 text-center text-[10px] leading-5 text-ivoire/60">
                          Votre réservation est enregistrée dès confirmation.
                          La référence NUBI s&apos;affiche ici : notez-la,
                          l&apos;équipe vous la demandera.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ERROR */}
            {errorMessage && (
              <div className="mt-6 max-w-2xl border border-lumiere/30 bg-lumiere/10 px-4 py-4 text-xs text-lumiere">
                {errorMessage}
              </div>
            )}

            {rangDe(step) > 1 && (step < 6 || !booking) && (
              <button
                type="button"
                onClick={goBack}
                className={[
                  "mt-8 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-ivoire/60 transition-colors hover:text-or",
                  step === 6 ? "mx-auto justify-center" : "",
                ].join(" ")}
              >
                <ArrowLeft className="h-4 w-4" />
                Étape précédente
              </button>
            )}
          </section>

          {/* SUMMARY */}
          {step < 6 && (
            <aside>

              <div className="sticky top-8 space-y-6">
              <div className="border border-ivoire/15 bg-white">
                <div className="border-b border-ivoire/10 px-6 py-5">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                    Votre réservation
                  </p>

                  <p className="mt-1 font-revolve text-lg leading-none text-or">
                    Récapitulatif
                  </p>
                </div>

                <div className="divide-y divide-ivoire/5">
                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <CalendarDays className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Date
                        </p>

                        <p className="mt-1 text-xs capitalize text-ivoire/80">
                          {formattedDate || "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Building2 className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Espace
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {selectedSpaceData?.label || "Non sélectionné"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Clock3 className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Heure
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {selectedTime || "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Users className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Invités
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {guests} {guests > 1 ? "personnes" : "personne"}
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              <div className="relative overflow-hidden border border-ivoire/15 bg-noir">
                <Photo
                  src={NUBI_IMAGES.nuitTerrasseTables}
                  alt="Les tables de la terrasse du NUBI, de nuit"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover opacity-50"
                  fill
                  sizes="100vw"
                  priority
                />
                <div className="nubi-nuit relative p-6 text-ivoire">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/80">
                    Soirée privée
                  </p>
                  <p className="mt-3 font-revolve text-2xl leading-tight">
                    Plus de {MAX_ONLINE_GUESTS} convives ?
                  </p>
                  <p className="mt-2 text-xs leading-6 text-ivoire/80">
                    La terrasse, la salle, la boîte ou le lieu entier, rien
                    que pour vous.
                  </p>
                  <button
                    type="button"
                    onClick={ouvrirPrivatisation}
                    className="nubi-bouton group mt-5 flex w-full items-center justify-center gap-3 px-6 py-3.5 text-[9px] uppercase tracking-[0.18em]"
                  >
                    Privatiser le lieu
                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
              </div>
            </aside>
          )}
        </div>
      </div>
      </>
      )}

    </main>
  );
}
