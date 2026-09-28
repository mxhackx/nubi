"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  Cta,
  Display,
  Eyebrow,
  Glow,
  UnderlineLink,
} from "../components/nubi-ui";
import {
  PAYMENT_STATUS_LABELS,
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
   et aux libellés français déjà utilisés par la maquette. */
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

const PROFILE_LINKS = [
  { label: "Réservations", href: "#reservations", icon: CalendarDays },
  {
    label: "Informations personnelles",
    href: "#profile",
    icon: User,
  },
  { label: "Paiements", href: "#payments", icon: CreditCard },
  { label: "Paramètres", href: "#settings", icon: Settings },
];

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatShortDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount);
}

function StatusBadge({ status }: { status: ReservationStatus }) {
  const config = {
    confirmed: {
      label: "Confirmée",
      icon: Check,
      className: "border-or/50 bg-or/10 text-or",
    },
    pending: {
      label: "En attente",
      icon: Clock3,
      className: "border-lumiere/50 bg-lumiere/10 text-lumiere",
    },
    completed: {
      label: "Terminée",
      icon: Check,
      className: "border-ivoire/20 text-ivoire/60",
    },
    cancelled: {
      label: "Annulée",
      icon: X,
      className: "border-ivoire/15 text-ivoire/35",
    },
    no_show: {
      label: "Non présenté",
      icon: X,
      className: "border-ivoire/15 text-ivoire/35",
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] ${current.className}`}
    >
      <Icon size={12} strokeWidth={2} />
      {current.label}
    </span>
  );
}

function ReservationCard({ reservation }: { reservation: Reservation }) {
  return (
    <div className="group border border-ivoire/10 bg-noir-profond transition-colors hover:border-or/40">
      <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-5">
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-ivoire/15 bg-noir">
            <span className="text-[10px] uppercase tracking-[0.18em] text-or">
              {new Intl.DateTimeFormat("fr-FR", {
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

              <span className="text-[10px] uppercase tracking-[0.2em] text-ivoire/35">
                {reservation.reference}
              </span>
            </div>

            <h3 className="font-revolve text-2xl leading-[0.9] tracking-[-0.02em] text-ivoire">
              {formatDate(reservation.date)}
            </h3>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm leading-7 text-ivoire/50">
              <span className="inline-flex items-center gap-2">
                <Clock3 size={15} />
                {reservation.time}
              </span>

              <span className="inline-flex items-center gap-2">
                <User size={15} />
                {reservation.guests}{" "}
                {reservation.guests > 1 ? "personnes" : "personne"}
              </span>

              <span className="inline-flex items-center gap-2">
                <span className="flex h-4 w-4 items-center justify-center rounded-full border border-or/60 text-[8px] text-or">
                  {reservation.spaceLabel.charAt(0)}
                </span>
                {reservation.spaceLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-6 border-t border-ivoire/10 pt-5 lg:min-w-[230px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
              Paiement
            </p>

            <p className="mt-1 text-sm text-ivoire">
              {PAYMENT_STATUS_LABELS[reservation.paymentStatus]}
            </p>

            <p className="mt-0.5 text-sm leading-7 text-ivoire/50">
              {formatAmount(reservation.amount)} FCFA
            </p>
          </div>

          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-ivoire/15 text-ivoire/50 transition-colors hover:border-or hover:bg-or hover:text-noir"
            aria-label={`Voir ${reservation.reference}`}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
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
            : "Impossible de charger votre compte."
        );
      })
      .finally(() => {
        if (cancelled) return;

        setIsLoadingAccount(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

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
        error instanceof Error ? error.message : "Impossible de modifier le profil."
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

      window.location.href = "/";
    } catch (error) {
      setAccountError(
        error instanceof Error ? error.message : "Impossible de se déconnecter."
      );
      setIsSigningOut(false);
    }
  }

  return (
    <main className="relative overflow-hidden bg-noir text-ivoire">
      <Glow color="#D4A44B" opacity="12" className="-left-32 top-0" size={520} />

      <div className="nubi-shell relative py-12 lg:py-16">
        <section className="border-b border-ivoire/10 pb-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:items-end">
            <div>
              <Eyebrow tone="or" rule className="mb-7">
                Espace personnel
              </Eyebrow>

              <Display as="h1" className="text-[clamp(2.8rem,7vw,5rem)]">
                Mon
                <br />
                <span className="text-ivoire/25">compte.</span>
              </Display>
            </div>

            <div className="max-w-xl lg:justify-self-end">
              <p className="text-sm leading-7 text-ivoire/50">
                Retrouvez vos réservations, vos informations personnelles et
                votre historique chez NUBI, entre la table, la terrasse et la
                nuit.
              </p>

              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/50 transition-colors hover:text-or"
              >
                Retour à l&apos;accueil
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-6 py-10 lg:grid-cols-[320px_1fr]">
          <aside className="h-fit border border-ivoire/10 bg-noir-profond">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-or text-[11px] uppercase tracking-[0.1em] text-noir">
                  {initials(fullName)}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-base text-ivoire">
                    {fullName || "Visiteur"}
                  </h2>

                  <p className="truncate text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
                    {fullName ? "Membre NUBI" : "Non connecté"}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-ivoire/10">
              {PROFILE_LINKS.map((item, index) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-6 py-4 text-sm text-ivoire/70 transition-colors hover:bg-ivoire/5 hover:text-or ${
                      index < PROFILE_LINKS.length - 1
                        ? "border-b border-ivoire/10"
                        : ""
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={16} />
                      {item.label}
                    </span>

                    <ChevronRight size={16} className="text-ivoire/30" />
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-ivoire/10 p-6">
              {user ? (
                <button
                  type="button"
                  onClick={signOut}
                  disabled={isSigningOut}
                  className="flex w-full items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/50 transition-colors hover:text-or disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSigningOut ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <LogOut size={16} />
                  )}
                  {isSigningOut ? "Déconnexion..." : "Se déconnecter"}
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex w-full items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/50 transition-colors hover:text-or"
                >
                  <User size={16} />
                  Se connecter
                </Link>
              )}
            </div>
          </aside>

          <div className="min-w-0">
            <section id="reservations">
              <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <Eyebrow>Votre activité</Eyebrow>

                  <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                    Réservations
                  </Display>
                </div>

                <UnderlineLink href="/book">Nouvelle réservation</UnderlineLink>
              </div>

              <div className="mb-5 flex border-b border-ivoire/10">
                <button
                  type="button"
                  onClick={() => setActiveTab("upcoming")}
                  className={`mr-7 border-b-2 px-1 pb-3 text-[10px] uppercase tracking-[0.25em] transition-colors ${
                    activeTab === "upcoming"
                      ? "border-or text-ivoire"
                      : "border-transparent text-ivoire/40 hover:text-ivoire"
                  }`}
                >
                  À venir
                  <span className="ml-2 text-ivoire/35">
                    {upcomingReservations.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className={`border-b-2 px-1 pb-3 text-[10px] uppercase tracking-[0.25em] transition-colors ${
                    activeTab === "history"
                      ? "border-or text-ivoire"
                      : "border-transparent text-ivoire/40 hover:text-ivoire"
                  }`}
                >
                  Historique
                  <span className="ml-2 text-ivoire/35">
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
                        className="mx-auto animate-spin text-or"
                        strokeWidth={1.5}
                      />
                    }
                    title="Chargement"
                    text="Vos réservations NUBI se chargent."
                  />
                ) : accountError ? (
                  <div className="border border-lumiere/30 bg-lumiere/10 px-6 py-6 text-sm leading-7 text-lumiere">
                    {accountError}
                  </div>
                ) : !user ? (
                  <PanelState
                    icon={
                      <CalendarDays
                        size={24}
                        className="mx-auto text-or"
                        strokeWidth={1.5}
                      />
                    }
                    title="Connectez-vous"
                    text="Vos réservations vous attendent. Connectez-vous à votre espace NUBI pour les retrouver, ou créez un compte pour votre prochaine venue."
                  >
                    <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
                      <Cta href="/login">Se connecter</Cta>

                      <Link
                        href="/register"
                        className="text-[10px] uppercase tracking-[0.2em] text-ivoire/50 transition-colors hover:text-or"
                      >
                        Créer un compte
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
              className="mt-14 border-t border-ivoire/10 pt-12"
            >
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <Eyebrow>Compte</Eyebrow>

                  <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                    Informations personnelles
                  </Display>
                </div>

                {user &&
                  (isEditingProfile ? (
                    <div className="flex items-center gap-6">
                      <button
                        type="button"
                        onClick={closeProfileEditor}
                        disabled={isSavingProfile}
                        className="inline-flex items-center gap-2 border-b border-ivoire/20 pb-1 text-[10px] uppercase tracking-[0.25em] text-ivoire/70 transition-colors hover:border-or hover:text-or disabled:opacity-40"
                      >
                        <X size={15} />
                        Annuler
                      </button>

                      <button
                        type="button"
                        onClick={saveProfile}
                        disabled={isSavingProfile}
                        className="inline-flex items-center gap-2 border-b border-or pb-1 text-[10px] uppercase tracking-[0.25em] text-or transition-colors hover:text-lumiere disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSavingProfile ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Check size={15} />
                        )}
                        {isSavingProfile ? "Enregistrement..." : "Enregistrer"}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={openProfileEditor}
                      className="inline-flex items-center gap-2 border-b border-ivoire/20 pb-1 text-[10px] uppercase tracking-[0.25em] text-ivoire/70 transition-colors hover:border-or hover:text-or"
                    >
                      <Pencil size={15} />
                      Modifier
                    </button>
                  ))}
              </div>

              <div className="grid border border-ivoire/10 sm:grid-cols-2">
                <InfoItem
                  icon={<User size={16} />}
                  label="Nom"
                  value={fullName || "—"}
                >
                  {isEditingProfile && user ? (
                    <ProfileField
                      label="Nom"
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
                  label="Email"
                  value={user?.email ?? "—"}
                />

                <InfoItem
                  icon={<Phone size={16} />}
                  label="Téléphone"
                  value={user?.phone?.trim() || "Non renseigné"}
                >
                  {isEditingProfile && user ? (
                    <ProfileField
                      label="Téléphone"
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
                  label="Localisation"
                  value="Cotonou, Bénin"
                />
              </div>

              {profileError && (
                <div className="mt-4 border border-lumiere/30 bg-lumiere/10 px-4 py-3 text-xs leading-6 text-lumiere">
                  {profileError}
                </div>
              )}
            </section>

            <section
              id="payments"
              className="mt-14 border-t border-ivoire/10 pt-12"
            >
              <div className="mb-6">
                <Eyebrow>Transactions</Eyebrow>

                <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                  Paiements
                </Display>
              </div>

              <div className="overflow-hidden border border-ivoire/10 bg-noir-profond">
                <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-ivoire/10 px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-ivoire/50 sm:grid-cols-[1fr_150px_130px]">
                  <span>Réservation</span>
                  <span>Date</span>
                  <span className="text-right">Montant</span>
                </div>

                {paidReservations.length === 0 ? (
                  <p className="px-5 py-6 text-sm leading-7 text-ivoire/40">
                    {user
                      ? "Aucun paiement confirmé sur votre compte pour le moment."
                      : "Connectez-vous pour retrouver vos paiements."}
                  </p>
                ) : (
                  paidReservations.map((reservation) => (
                    <div
                      key={reservation.id}
                      className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-ivoire/10 px-5 py-5 last:border-b-0 sm:grid-cols-[1fr_150px_130px]"
                    >
                      <div>
                        <p className="text-sm text-ivoire">
                          {reservation.reference}
                        </p>

                        <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-ivoire/40">
                          Paiement confirmé
                        </p>
                      </div>

                      <span className="text-sm leading-7 text-ivoire/50">
                        {formatShortDate(reservation.date)}
                      </span>

                      <span className="text-right text-sm text-or">
                        {formatAmount(reservation.amount)} FCFA
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section
              id="settings"
              className="mt-14 border-t border-ivoire/10 pt-12"
            >
              <div className="mb-6">
                <Eyebrow>Préférences</Eyebrow>

                <Display className="mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">
                  Paramètres
                </Display>
              </div>

              <div className="divide-y divide-ivoire/10 border border-ivoire/10 bg-noir-profond">
                <SettingsRow
                  title="Notifications"
                  description="Gérer les emails et rappels de réservation"
                />

                <SettingsRow
                  title="Sécurité"
                  description="Mot de passe et sécurité du compte"
                />

                <SettingsRow
                  title="Confidentialité"
                  description="Gérer vos données personnelles"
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
    <div className="border-b border-ivoire/10 p-5 last:border-b-0 sm:nth-[2n+1]:border-r">
      <div className="flex items-start gap-4">
        <div className="mt-0.5 text-ivoire/35">{icon}</div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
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
      className="mt-2 w-full rounded-lg border border-ivoire/15 bg-noir px-3 py-2 text-sm text-ivoire outline-none transition-colors placeholder:text-ivoire/30 focus:border-or disabled:opacity-50"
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

        <p className="mt-1 text-sm leading-7 text-ivoire/50">{description}</p>
      </div>

      <ChevronRight size={18} className="text-ivoire/35" />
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
    <div className="border border-ivoire/10 bg-noir-profond px-6 py-14 text-center">
      {icon}

      <Display className="mt-5 text-[clamp(1.7rem,3vw,2.2rem)]">
        {title}
      </Display>

      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ivoire/50">
        {text}
      </p>

      {children}
    </div>
  );
}

function EmptyReservations() {
  return (
    <PanelState
      icon={
        <CalendarDays size={24} className="mx-auto text-or" strokeWidth={1.5} />
      }
      title="Aucune réservation"
      text="Vous n'avez aucune réservation dans cette section."
    >
      <Cta href="/book" className="mt-8">
        Réserver une table
      </Cta>
    </PanelState>
  );
}
