"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import type { Locale } from "@/lib/nubi/i18n/config";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Settings,
  User,
  X,
} from "lucide-react";
import {
  Contour,
  Cta,
  Display,
  Eyebrow,
  UnderlineLink,
} from "@/components/nubi-ui";
import {
  SPACE_LABELS,
  fetchAccountReservations,
  fetchAccountUser,
  logOutUser,
  toReservationDateKey,
  updateAccountProfile,
  type ApiAuthUser,
  type ApiReservation,
  type PaymentStatusValue,
  type ReservationStatusValue,
} from "@/lib/nubi/api";

type ReservationStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled"
  | "no_show";

type Reservation = {
  id: string;
  reference: string;
  /* Clé YYYY-MM-DD derivée du DateTime renvoyé par l'API. */
  date: string;
  time: string;
  guests: number;
  spaceLabel: string;
  status: ReservationStatus;
  amount: number;
  paymentStatus: PaymentStatusValue;
};

/* Les enums Prisma arrivent en majuscules : on les ramène aux statuts
   de la maquette ; les libellés affichés viennent du dictionnaire. */
const RESERVATION_STATUS_VIEWS: Record<
  ReservationStatusValue,
  ReservationStatus
> = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
  NO_SHOW: "no_show",
};

function toReservation(reservation: ApiReservation): Reservation {
  return {
    id: reservation.id,
    reference: reservation.reference,
    date: toReservationDateKey(reservation.date),
    time: reservation.time,
    guests: reservation.guests,
    spaceLabel:
      reservation.spaceRelation?.name ?? SPACE_LABELS[reservation.space],
    status: RESERVATION_STATUS_VIEWS[reservation.status] ?? "pending",
    amount: reservation.depositAmount,
    paymentStatus: reservation.paymentStatus,
  };
}

/* Le compte ne stocke qu'un `name` : on retrouve les deux initiales
   de la maquette sur la première et la dernière partie du nom. */
function initials(name: string | null | undefined) {
  if (!name) return "";

  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "";

  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";

  return `${first}${last}`.toUpperCase();
}

/* Les dates suivent la langue ouverte : mêmes options Intl, simple
   changement de locuteur. Aucun fuseau n'est posé ici, on garde la
   valeur par défaut du navigateur. */
function intlDateLocale(locale: Locale) {
  return locale === "en" ? "en-US" : "fr-FR";
}

const PROFILE_LINKS: {
  href: string;
  icon: typeof CalendarDays;
  labelKey:
    | "linkReservations"
    | "linkProfile"
    | "linkPayments"
    | "linkSettings";
}[] = [
  { href: "#reservations", icon: CalendarDays, labelKey: "linkReservations" },
  { href: "#profile", icon: User, labelKey: "linkProfile" },
  { href: "#payments", icon: CreditCard, labelKey: "linkPayments" },
  { href: "#settings", icon: Settings, labelKey: "linkSettings" },
];

function formatDate(date: string, intlLocale: string) {
  return new Intl.DateTimeFormat(intlLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatShortDate(date: string, intlLocale: string) {
  return new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount);
}

function StatusBadge({ status }: { status: ReservationStatus }) {
  const { t } = useI18n();

  const config = {
    confirmed: {
      icon: Check,
      className: "border-feu/50 bg-feu/10 text-feu",
    },
    pending: {
      icon: Clock3,
      className: "border-perle/50 bg-perle/10 text-perle",
    },
    completed: {
      icon: Check,
      className: "border-mauve/40 text-mauve-clair/75",
    },
    cancelled: {
      icon: X,
      className: "border-mauve/35 text-mauve-clair/75",
    },
    no_show: {
      icon: X,
      className: "border-mauve/35 text-mauve-clair/75",
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] ${current.className}`}
    >
      <Icon size={12} strokeWidth={2} />
      {t.account.statusLabels[status]}
    </span>
  );
}

function ReservationCard({ reservation }: { reservation: Reservation }) {
  const { t, locale } = useI18n();
  const intlLocale = intlDateLocale(locale);

  return (
    <div className="group border border-mauve/25 bg-noir-profond transition-colors hover:border-feu/40">
      <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-5">
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-mauve/35 bg-noir">
            <span className="text-[10px] uppercase tracking-[0.18em] text-feu">
              {new Intl.DateTimeFormat(intlLocale, {
                month: "short",
              })
                .format(new Date(`${reservation.date}T12:00:00`))
                .replace(".", "")}
            </span>

            <span className="font-revolve mt-1 text-2xl leading-none text-ivoire">
              {new Date(`${reservation.date}T12:00:00`).getDate()}
            </span>
          </div>

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <StatusBadge status={reservation.status} />

              <span className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
                {reservation.reference}
              </span>
            </div>

            <h3 className="font-revolve text-2xl leading-[0.9] tracking-[-0.02em] text-ivoire">
              {formatDate(reservation.date, intlLocale)}
            </h3>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm leading-7 text-mauve-clair/75">
              <span className="inline-flex items-center gap-2">
                <Clock3 size={15} />
                {reservation.time}
              </span>

              <span className="inline-flex items-center gap-2">
                <User size={15} />
                {reservation.guests}{" "}
                {reservation.guests > 1
                  ? t.account.guestsMany
                  : t.account.guestsOne}
              </span>

              <span className="inline-flex items-center gap-2">
                <span className="flex h-4 w-4 items-center justify-center border border-feu/60 text-[8px] text-feu">
                  {reservation.spaceLabel.charAt(0)}
                </span>
                {reservation.spaceLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-6 border-t border-mauve/25 pt-5 lg:min-w-[230px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
              {t.account.paymentLabel}
            </p>

            <p className="mt-1 text-sm text-ivoire">
              {t.account.paymentStatusLabels[reservation.paymentStatus]}
            </p>

            <p className="mt-0.5 text-sm leading-7 text-mauve-clair/75">
              {formatAmount(reservation.amount)} FCFA
            </p>
          </div>

          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-mauve/35 text-mauve-clair/75 transition-colors hover:border-feu hover:bg-feu hover:text-noir"
            aria-label={t.account.viewReservationAria.replace(
              "{reference}",
              reservation.reference
            )}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  const { t, locale, path } = useI18n();
  const intlLocale = intlDateLocale(locale);

  const [activeTab, setActiveTab] = useState<"upcoming" | "history">(
    "upcoming"
  );

  const [user, setUser] = useState<ApiAuthUser | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoadingAccount, setIsLoadingAccount] = useState(true);
  const [accountError, setAccountError] = useState("");

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [profileError, setProfileError] = useState("");

  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchAccountUser(), fetchAccountReservations()])
      .then(([account, rows]) => {
        if (cancelled) return;

        setUser(account);
        setReservations(rows.map(toReservation));
      })
      .catch((reason: unknown) => {
        if (cancelled) return;

        setAccountError(
          reason instanceof Error
            ? reason.message
            : t.account.loadError
        );
      })
      .finally(() => {
        if (cancelled) return;

        setIsLoadingAccount(false);
      });

    return () => {
      cancelled = true;
    };
  }, [t.account.loadError]);

  const upcomingReservations = useMemo(() => {
    return reservations.filter(
      (reservation) =>
        reservation.status === "confirmed" || reservation.status === "pending"
    );
  }, [reservations]);

  const historyReservations = useMemo(() => {
    return reservations.filter(
      (reservation) =>
        reservation.status === "completed" ||
        reservation.status === "cancelled" ||
        reservation.status === "no_show"
    );
  }, [reservations]);

  const paidReservations = useMemo(
    () =>
      reservations.filter(
        (reservation) => reservation.paymentStatus === "PAID"
      ),
    [reservations]
  );

  const fullName = user?.name?.trim() ?? "";

  function openProfileEditor() {
    setProfileError("");
    setProfileForm({
      name: fullName,
      phone: user?.phone ?? "",
    });
    setIsEditingProfile(true);
  }

  function closeProfileEditor() {
    setProfileError("");
    setIsEditingProfile(false);
  }

  async function saveProfile() {
    if (isSavingProfile) return;

    setProfileError("");
    setIsSavingProfile(true);

    try {
      const updated = await updateAccountProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
      });

      setUser(updated);
      setIsEditingProfile(false);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : t.account.profileSaveError
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function signOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);
    setAccountError("");

    try {
      await logOutUser();

      window.location.href = path("/");
    } catch (error) {
      setAccountError(
        error instanceof Error ? error.message : t.account.signOutError
      );
      setIsSigningOut(false);
    }
  }

  return (
    <main className="bg-encre text-blanc">
      <div className="nubi-shell py-12 lg:py-16">
        <Contour className="mb-10" />

        <section className="border-b border-mauve/25 pb-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:items-end">
            <div>
              <Eyebrow tone="feu" rule className="mb-7">
                {t.account.heroEyebrow}
              </Eyebrow>

              <Display as="h1" className="text-[clamp(2.8rem,7vw,5rem)]">
                {t.account.heroTitle}
                <br />
                <span className="text-mauve-clair/75">{t.account.heroTitleAccent}</span>
              </Display>
            </div>

            <div className="max-w-xl lg:justify-self-end">
              <p className="text-sm leading-7 text-mauve-clair/75">
                {t.account.heroLead}
              </p>

              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors hover:text-feu"
              >
                {t.account.backToHome}
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-6 py-10 lg:grid-cols-[320px_1fr]">
          <aside className="h-fit border border-mauve/25 bg-noir-profond">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-feu text-[11px] uppercase tracking-[0.1em] text-noir">
                  {initials(fullName)}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-base text-ivoire">
                    {fullName || t.account.visitor}
                  </h2>

                  <p className="truncate text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
                    {fullName ? t.account.memberBadge : t.account.notConnected}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-mauve/25">
              {PROFILE_LINKS.map((item, index) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-6 py-4 text-sm text-mauve-clair/75 transition-colors hover:bg-ivoire/5 hover:text-feu ${
                      index < PROFILE_LINKS.length - 1
                        ? "border-b border-mauve/25"
                        : ""
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={16} />
                      {t.account[item.labelKey]}
                    </span>

                    <ChevronRight size={16} className="text-mauve-clair/75" />
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-mauve/25 p-6">
              {user ? (
                <button
                  type="button"
                  onClick={signOut}
                  disabled={isSigningOut}
                  className="flex w-full items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors hover:text-feu disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSigningOut ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <LogOut size={16} />
                  )}
                  {isSigningOut ? t.account.signingOut : t.account.signOut}
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex w-full items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors hover:text-feu"
                >
                  <User size={16} />
                  {t.account.signIn}
                </Link>
              )}
            </div>
          </aside>

          <div className="min-w-0">
            <section id="reservations">
              <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <Eyebrow>{t.account.activityEyebrow}</Eyebrow>

                  <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                    {t.account.reservationsTitle}
                  </Display>
                </div>

                <UnderlineLink href="/book">
                  {t.account.newReservation}
                </UnderlineLink>
              </div>

              <div className="mb-5 flex border-b border-mauve/25">
                <button
                  type="button"
                  onClick={() => setActiveTab("upcoming")}
                  className={`mr-7 border-b-2 px-1 pb-3 text-[10px] uppercase tracking-[0.25em] transition-colors ${
                    activeTab === "upcoming"
                      ? "border-feu text-ivoire"
                      : "border-transparent text-mauve-clair/75 hover:text-ivoire"
                  }`}
                >
                  {t.account.tabUpcoming}
                  <span className="ml-2 text-mauve-clair/75">
                    {upcomingReservations.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className={`border-b-2 px-1 pb-3 text-[10px] uppercase tracking-[0.25em] transition-colors ${
                    activeTab === "history"
                      ? "border-feu text-ivoire"
                      : "border-transparent text-mauve-clair/75 hover:text-ivoire"
                  }`}
                >
                  {t.account.tabHistory}
                  <span className="ml-2 text-mauve-clair/75">
                    {historyReservations.length}
                  </span>
                </button>
              </div>

              <div className="space-y-4">
                {isLoadingAccount ? (
                  <PanelState
                    icon={
                      <Loader2
                        size={24}
                        className="mx-auto animate-spin text-feu"
                        strokeWidth={1.5}
                      />
                    }
                    title={t.account.loadingTitle}
                    text={t.account.loadingText}
                  />
                ) : accountError ? (
                  <div className="border border-perle/30 bg-perle/10 px-6 py-6 text-sm leading-7 text-perle">
                    {accountError}
                  </div>
                ) : !user ? (
                  <PanelState
                    icon={
                      <CalendarDays
                        size={24}
                        className="mx-auto text-feu"
                        strokeWidth={1.5}
                      />
                    }
                    title={t.account.loginTitle}
                    text={t.account.loginText}
                  >
                    <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
                      <Cta href="/login">{t.account.signIn}</Cta>

                      <Link
                        href="/register"
                        className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75 transition-colors hover:text-feu"
                      >
                        {t.account.createAccount}
                      </Link>
                    </div>
                  </PanelState>
                ) : activeTab === "upcoming" ? (
                  upcomingReservations.length > 0 ? (
                    upcomingReservations.map((reservation) => (
                      <ReservationCard
                        key={reservation.id}
                        reservation={reservation}
                      />
                    ))
                  ) : (
                    <EmptyReservations />
                  )
                ) : historyReservations.length > 0 ? (
                  historyReservations.map((reservation) => (
                    <ReservationCard
                      key={reservation.id}
                      reservation={reservation}
                    />
                  ))
                ) : (
                  <EmptyReservations />
                )}
              </div>
            </section>

            <section
              id="profile"
              className="mt-14 border-t border-mauve/25 pt-12"
            >
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <Eyebrow>{t.account.profileEyebrow}</Eyebrow>

                  <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                    {t.account.profileTitle}
                  </Display>
                </div>

                {user &&
                  (isEditingProfile ? (
                    <div className="flex items-center gap-6">
                      <button
                        type="button"
                        onClick={closeProfileEditor}
                        disabled={isSavingProfile}
                        className="inline-flex items-center gap-2 border-b border-mauve/40 pb-1 text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors hover:border-feu hover:text-feu disabled:opacity-40"
                      >
                        <X size={15} />
                        {t.account.cancel}
                      </button>

                      <button
                        type="button"
                        onClick={saveProfile}
                        disabled={isSavingProfile}
                        className="inline-flex items-center gap-2 border-b border-feu pb-1 text-[10px] uppercase tracking-[0.25em] text-feu transition-colors hover:text-perle disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSavingProfile ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Check size={15} />
                        )}
                        {isSavingProfile
                          ? t.account.saving
                          : t.account.save}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={openProfileEditor}
                      className="inline-flex items-center gap-2 border-b border-mauve/40 pb-1 text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors hover:border-feu hover:text-feu"
                    >
                      <Pencil size={15} />
                      {t.account.edit}
                    </button>
                  ))}
              </div>

              <div className="grid border border-mauve/25 sm:grid-cols-2">
                <InfoItem
                  icon={<User size={16} />}
                  label={t.account.labelName}
                  value={fullName || "—"}
                >
                  {isEditingProfile && user ? (
                    <ProfileField
                      label={t.account.labelName}
                      value={profileForm.name}
                      disabled={isSavingProfile}
                      onChange={(value) =>
                        setProfileForm((current) => ({ ...current, name: value }))
                      }
                    />
                  ) : null}
                </InfoItem>

                <InfoItem
                  icon={<Mail size={16} />}
                  label={t.account.labelEmail}
                  value={user?.email ?? "—"}
                />

                <InfoItem
                  icon={<Phone size={16} />}
                  label={t.account.labelPhone}
                  value={user?.phone?.trim() || t.account.notProvided}
                >
                  {isEditingProfile && user ? (
                    <ProfileField
                      label={t.account.labelPhone}
                      value={profileForm.phone}
                      disabled={isSavingProfile}
                      onChange={(value) =>
                        setProfileForm((current) => ({
                          ...current,
                          phone: value,
                        }))
                      }
                    />
                  ) : null}
                </InfoItem>

                <InfoItem
                  icon={<MapPin size={16} />}
                  label={t.account.labelLocation}
                  value={t.account.locationValue}
                />
              </div>

              {profileError && (
                <div className="mt-4 border border-perle/30 bg-perle/10 px-4 py-3 text-xs leading-6 text-perle">
                  {profileError}
                </div>
              )}
            </section>

            <section
              id="payments"
              className="mt-14 border-t border-mauve/25 pt-12"
            >
              <div className="mb-6">
                <Eyebrow>{t.account.paymentsEyebrow}</Eyebrow>

                <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                  {t.account.paymentsTitle}
                </Display>
              </div>

              <div className="overflow-hidden border border-mauve/25 bg-noir-profond">
                <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-mauve/25 px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75 sm:grid-cols-[1fr_150px_130px]">
                  <span>{t.account.thReservation}</span>
                  <span>{t.account.thDate}</span>
                  <span className="text-right">{t.account.thAmount}</span>
                </div>

                {paidReservations.length === 0 ? (
                  <p className="px-5 py-6 text-sm leading-7 text-mauve-clair/75">
                    {user
                      ? t.account.noPaymentsMember
                      : t.account.noPaymentsGuest}
                  </p>
                ) : (
                  paidReservations.map((reservation) => (
                    <div
                      key={reservation.id}
                      className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-mauve/25 px-5 py-5 last:border-b-0 sm:grid-cols-[1fr_150px_130px]"
                    >
                      <div>
                        <p className="text-sm text-ivoire">
                          {reservation.reference}
                        </p>

                        <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
                          {t.account.paymentConfirmed}
                        </p>
                      </div>

                      <span className="text-sm leading-7 text-mauve-clair/75">
                        {formatShortDate(reservation.date, intlLocale)}
                      </span>

                      <span className="text-right text-sm text-feu">
                        {formatAmount(reservation.amount)} FCFA
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section
              id="settings"
              className="mt-14 border-t border-mauve/25 pt-12"
            >
              <div className="mb-6">
                <Eyebrow>{t.account.settingsEyebrow}</Eyebrow>

                <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                  {t.account.settingsTitle}
                </Display>
              </div>

              <div className="divide-y divide-mauve/25 border border-mauve/25 bg-noir-profond">
                <SettingsRow
                  title={t.account.notificationsTitle}
                  description={t.account.notificationsDescription}
                />

                <SettingsRow
                  title={t.account.securityTitle}
                  description={t.account.securityDescription}
                />

                <SettingsRow
                  title={t.account.privacyTitle}
                  description={t.account.privacyDescription}
                />
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoItem({
  icon,
  label,
  value,
  children,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b border-mauve/25 p-5 last:border-b-0 sm:nth-[2n+1]:border-r">
      <div className="flex items-start gap-4">
        <div className="mt-0.5 text-mauve-clair/75">{icon}</div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
            {label}
          </p>

          {children ?? <p className="mt-2 text-sm text-ivoire">{value}</p>}
        </div>
      </div>
    </div>
  );
}

/* Champ de saisie en ligne du profil : mêmes classes que la fiche,
   simplement substitué à la valeur lecture seule. */
function ProfileField({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="text"
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.currentTarget.value)}
      className="mt-2 w-full border border-mauve/35 bg-noir px-3 py-2 text-sm text-ivoire outline-none transition-colors placeholder:text-mauve-clair/75 focus:border-feu disabled:opacity-50"
    />
  );
}

function SettingsRow({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between px-5 py-5 text-left transition-colors hover:bg-ivoire/5"
    >
      <div>
        <p className="text-sm text-ivoire">{title}</p>

        <p className="mt-1 text-sm leading-7 text-mauve-clair/75">{description}</p>
      </div>

      <ChevronRight size={18} className="text-mauve-clair/75" />
    </button>
  );
}

/* Panneau d'état (chargement, vide, visiteur) dans l'habillage
   déjà utilisé par la liste des réservations. */
function PanelState({
  icon,
  title,
  text,
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="border border-mauve/25 bg-noir-profond px-6 py-14 text-center">
      {icon}

      <Display className="mt-5 text-[clamp(1.7rem,3vw,2.2rem)]">
        {title}
      </Display>

      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-mauve-clair/75">
        {text}
      </p>

      {children}
    </div>
  );
}

function EmptyReservations() {
  const { t } = useI18n();

  return (
    <PanelState
      icon={
        <CalendarDays size={24} className="mx-auto text-feu" strokeWidth={1.5} />
      }
      title={t.account.emptyTitle}
      text={t.account.emptyText}
    >
      <Cta href="/book" className="mt-8">
        {t.account.emptyCta}
      </Cta>
    </PanelState>
  );
}
