"use client";

import {
  ArrowUpRight,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import {
  Display,
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
  UnderlineLink,
} from "@/components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT } from "@/lib/nubi/brand";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { sendContactMessage } from "@/lib/nubi/api";

interface Form {
  name: string;
  telephone: string;
  email: string;
  message: string;
}

/* Une saisie de jour : le blanc froid du lieu, l'écriture à l'encre,
   l'arête violet au focus. */
const inputClasses =
  "w-full rounded-champ border border-encre/20 bg-white px-4 py-3.5 text-sm text-encre outline-none transition-colors placeholder:text-encre/55 focus:border-violet";

const labelClasses =
  "mb-3 block text-[10px] uppercase tracking-[0.2em] text-encre/70";

export default function ContactPage() {
  const { t } = useI18n();

  const [form, setForm] = useState<Form>({
    name: "",
    telephone: "",
    email: "",
    message: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const details = [
    {
      icon: MapPin,
      label: t.contact.findLabel,
      title: `${CONTACT.address.city}, ${CONTACT.address.country}`,
      description: `${CONTACT.address.district} · ${CONTACT.address.street}`,
    },
    {
      icon: Phone,
      label: t.contact.callLabel,
      title: CONTACT.phoneDisplay,
      description: t.contact.callNote,
    },
    {
      icon: Mail,
      label: t.contact.writeLabel,
      title: CONTACT.email,
      description: t.contact.writeNote,
    },
  ];

  async function sendContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isSending) return;

    setErrorMessage("");
    setSuccessMessage("");
    setIsSending(true);

    try {
      /* /api/contact attend `phone` ; le formulaire, lui, affiche
         « Téléphone ». La passerelle fait le rapprochement. */
      await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.telephone.trim(),
        message: form.message.trim(),
      });

      setSuccessMessage(t.contact.success);

      setForm({
        name: "",
        telephone: "",
        email: "",
        message: "",
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : t.contact.error
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.facadeNuit2}
        eyebrow={t.contact.heroEyebrow}
        title={t.contact.heroTitle}
        accent={t.contact.heroAccent}
        lead={t.contact.heroLead}
        cta={t.ui.reserveTable}
        ctaHref="/book"
        secondary={t.ui.viewCarte}
        secondaryHref="/carte"
        scrim="clair"
        tone="brand"
        ctaTone="brand"
        imageAlt={t.contact.heroTitle}
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:block">{t.contact.heroLocation}</span>
          </>
        }
      />

      {/* COORDONNÉES */}
      <section className="border-t border-encre/12 py-28 md:py-40">
        <div className="nubi-shell nubi-vue">
          <div className="mb-16 grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <SectionHeading
                eyebrow={t.contact.infoEyebrow}
                title={t.contact.infoTitle}
                accent={t.contact.infoAccent}
                surface="clair"
                tone="brand"
              />
            </div>

            <p className="max-w-sm text-sm leading-7 text-encre/70 md:col-span-5">
              {t.contact.infoLead}
            </p>
          </div>

          {/* Les trois alvéoles se touchent : la grille ne se sépare que par
              son filet d'encre, comme au sol du bar. */}
          <div className="nubi-cascade grid gap-px border-y border-encre/12 bg-encre/12 sm:grid-cols-3">
            {details.map(({ icon: Icon, label, title, description }, index) => (
              <div
                key={label}
                className="group bg-blanc p-8 transition-colors duration-500 hover:bg-perle/60 md:p-10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-champ border border-encre/20 text-violet transition-colors duration-500 group-hover:border-violet group-hover:bg-violet group-hover:text-blanc">
                    <Icon className="h-4 w-4 stroke-[1.5]" />
                  </div>

                  <span className="text-[9px] tracking-[0.2em] text-encre/70">
                    0{index + 1}
                  </span>
                </div>

                <p className="mt-9 text-[10px] uppercase tracking-[0.22em] text-encre/70">
                  {label}
                </p>

                <p className="mt-3 break-words text-sm text-encre">{title}</p>

                <p className="mt-2 text-xs leading-6 text-encre/70">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HORAIRES — le peu de noir de la page */}
      <section className="nubi-voile py-12 md:py-14">
        <div className="nubi-shell nubi-vue flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-violet-clair/45 text-violet-clair">
              <Clock3 className="h-4 w-4 stroke-[1.5]" />
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-mauve-clair/75">
                {t.contact.hoursLabel}
              </p>

              <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
                {t.ui.hours.map((hour, index) => (
                  <p key={hour.days} className="text-xs text-mauve-clair/75">
                    {hour.days}{" "}
                    <span
                      className={
                        index === t.ui.hours.length - 1
                          ? "text-mauve-clair/75"
                          : "text-violet-clair"
                      }
                    >
                      {hour.time}
                    </span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          <UnderlineLink href="/book">{t.ui.reserveTable}</UnderlineLink>
        </div>
      </section>

      {/* CARTE */}
      <section className="border-t border-encre/12 bg-perle py-28 md:py-40">
        <div className="nubi-shell nubi-vue">
          <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow={t.contact.mapEyebrow}
              title={t.contact.mapTitle}
              surface="perle"
              tone="brand"
            />

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-fit items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-encre/70 transition-colors hover:text-violet"
            >
              {t.contact.mapLink}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <div className="relative overflow-hidden rounded-cadre border border-encre/15">
            <div className="relative h-[390px] sm:h-[520px]">
              <iframe
                title={t.contact.mapFrameTitle}
                src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapsQuery)}&output=embed`}
                className="absolute inset-0 h-full w-full border-0 opacity-90 grayscale-[0.7] contrast-[0.98]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Le cartouche d'adresse est une encre pleine posée sur la
                  carte : pas de voile, pas de flou. */}
              <div className="absolute bottom-5 left-5 z-10 w-[calc(100%-2.5rem)] max-w-xs rounded-carte bg-encre p-5 sm:bottom-7 sm:left-7">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <Eyebrow>
                      <span className="font-revolve">NUBI</span>
                    </Eyebrow>

                    <p className="mt-3 text-sm text-blanc">
                      {CONTACT.address.district} · {CONTACT.address.street}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-mauve-clair/75">
                      {CONTACT.address.city} · {CONTACT.address.country}
                    </p>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-violet text-blanc">
                    <MapPin className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MESSAGE */}
      <section className="border-t border-encre/12 py-28 md:py-40">
        <div className="nubi-shell nubi-vue grid gap-16 lg:grid-cols-[0.65fr_1.35fr] lg:gap-20">
          <div>
            <Eyebrow surface="clair">
              {t.contact.messageEyebrow}
            </Eyebrow>

            <Display
              surface="clair"
              as="h2"
              className="mt-6 text-[clamp(2.6rem,6.5vw,5.5rem)]"
            >
              {t.contact.messageTitle}
              <br />
              <span className="text-violet">{t.contact.messageAccent}</span>
            </Display>

            <p className="mt-8 max-w-sm text-sm leading-7 text-encre/70">
              {t.contact.messageLead}
            </p>

            <div className="mt-12 border-t border-encre/12 pt-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-encre/70">
                {t.contact.bookingCaption}
              </p>

              <UnderlineLink
                href="/book"
                surface="clair"
                tone="brand"
                className="mt-4"
              >
                {t.ui.reserveTable}
              </UnderlineLink>
            </div>
          </div>

          <form onSubmit={sendContact} className="nubi-glass-jour rounded-cadre px-6 py-8 md:px-9 md:py-10">
            <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={labelClasses}>
                  {t.contact.nameLabel}
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder={t.contact.namePlaceholder}
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.currentTarget.value,
                    })
                  }
                  required
                  className={inputClasses}
                />
              </div>

              <div>
                <label htmlFor="telephone" className={labelClasses}>
                  {t.contact.phoneLabel}
                </label>

                <div className="phone-field phone-field-jour">
                  <PhoneInput
                    defaultCountry="bj"
                    value={form.telephone}
                    onChange={(phone) =>
                      setForm({
                        ...form,
                        telephone: phone,
                      })
                    }
                    inputProps={{
                      id: "telephone",
                      name: "telephone",
                      autoComplete: "tel",
                      required: true,
                      placeholder: t.contact.phonePlaceholder,
                    }}
                  />
                </div>

                <p className="mt-2 text-[10px] text-encre/70">
                  {t.contact.phoneHelper}
                </p>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="email" className={labelClasses}>
                  {t.contact.emailLabel}
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder={t.contact.emailPlaceholder}
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.currentTarget.value,
                    })
                  }
                  required
                  className={inputClasses}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="message" className={labelClasses}>
                  {t.contact.messageLabel}
                </label>

                <textarea
                  id="message"
                  placeholder={t.contact.messagePlaceholder}
                  value={form.message}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      message: e.currentTarget.value,
                    })
                  }
                  required
                  rows={7}
                  className={`${inputClasses} resize-none leading-7`}
                />
              </div>
            </div>

            {errorMessage && (
              <div className="mt-8 rounded-champ border border-encre/35 bg-encre/6 px-4 py-4 text-sm text-encre">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mt-8 rounded-champ border border-violet/35 bg-violet/6 px-4 py-4 text-sm text-violet-profond">
                {successMessage}
              </div>
            )}

            <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-[10px] leading-5 text-encre/70">
                {t.contact.formNote}
              </p>

              <button
                type="submit"
                disabled={isSending}
                className="group inline-flex items-center justify-center gap-3 border border-encre bg-encre px-8 py-4 text-[10px] uppercase tracking-[0.2em] text-blanc transition-colors hover:border-violet hover:bg-violet hover:text-blanc disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

                {isSending ? t.contact.submitting : t.contact.submit}
              </button>
            </div>
          </form>
        </div>
      </section>

      <ReserveBanner
        title={t.contact.bannerTitle}
        accent={t.contact.bannerAccent}
        lead={t.contact.bannerLead}
      />
    </main>
  );
}
