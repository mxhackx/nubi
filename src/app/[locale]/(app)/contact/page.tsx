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

const inputClasses =
  "w-full border border-mauve/35 bg-transparent px-4 py-3.5 text-sm text-ivoire outline-none transition-colors placeholder:text-mauve-clair/75 focus:border-feu";

const labelClasses =
  "mb-3 block text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75";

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
    <main className="bg-noir text-ivoire">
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
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:block">{t.contact.heroLocation}</span>
          </>
        }
      />

      {/* COORDONNÉES */}
      <section className="nubi-shell border-t border-mauve/25 py-28 md:py-40">
        <div className="mb-16 grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionHeading
              eyebrow={t.contact.infoEyebrow}
              title={t.contact.infoTitle}
              accent={t.contact.infoAccent}
            />
          </div>

          <p className="max-w-sm text-sm leading-7 text-mauve-clair/75 md:col-span-5">
            {t.contact.infoLead}
          </p>
        </div>

        <div className="grid gap-px overflow-hidden border border-mauve/25 bg-ivoire/10 sm:grid-cols-3">
          {details.map(({ icon: Icon, label, title, description }, index) => (
            <div
              key={label}
              className="group bg-noir-profond p-8 transition-colors duration-500 hover:bg-noir md:p-10"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center border border-mauve/35 text-feu transition-colors duration-500 group-hover:bg-perle group-hover:text-noir">
                  <Icon className="h-4 w-4 stroke-[1.5]" />
                </div>

                <span className="text-[9px] tracking-[0.2em] text-mauve-clair/75">
                  0{index + 1}
                </span>
              </div>

              <p className="mt-9 text-[10px] uppercase tracking-[0.22em] text-mauve-clair/75">
                {label}
              </p>

              <p className="mt-3 break-words text-sm text-ivoire">
                {title}
              </p>

              <p className="mt-2 text-xs leading-6 text-mauve-clair/75">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HORAIRES */}
      <section className="border-y border-mauve/25 bg-noir-profond">
        <div className="nubi-shell flex flex-col gap-10 py-12 md:flex-row md:items-center md:justify-between md:py-14">
          <div className="flex items-center gap-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-feu/40 text-feu">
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
                    <span className={index === t.ui.hours.length - 1 ? "text-mauve-clair/75" : "text-feu"}>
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
      <section className="nubi-shell py-28 md:py-40">
        <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow={t.contact.mapEyebrow}
            title={t.contact.mapTitle}
          />

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex w-fit items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75 transition-colors hover:text-feu"
          >
            {t.contact.mapLink}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="relative overflow-hidden border border-mauve/35">
          <div className="relative h-[390px] sm:h-[520px]">
            <iframe
              title={t.contact.mapFrameTitle}
              src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapsQuery)}&output=embed`}
              className="absolute inset-0 h-full w-full border-0 opacity-80 grayscale-[0.85] contrast-[0.95]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* Le cartouche d'adresse est une encre pleine posée sur la
                carte : pas de voile, pas de flou. */}
            <div className="absolute bottom-5 left-5 z-10 w-[calc(100%-2.5rem)] max-w-xs border border-mauve/35 bg-noir-profond p-5 sm:bottom-7 sm:left-7">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <Eyebrow>
                    <span className="font-revolve">NUBI</span>
                  </Eyebrow>

                  <p className="mt-3 text-sm text-ivoire">
                    {CONTACT.address.district} · {CONTACT.address.street}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-mauve-clair/75">
                    {CONTACT.address.city} · {CONTACT.address.country}
                  </p>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-feu text-noir">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MESSAGE */}
      <section className="border-t border-mauve/25 bg-noir-profond">
        <div className="nubi-shell grid gap-16 py-28 md:py-40 lg:grid-cols-[0.65fr_1.35fr] lg:gap-20">
          <div>
            <Eyebrow rule>{t.contact.messageEyebrow}</Eyebrow>

            <Display as="h2" className="mt-6 text-[clamp(2.6rem,6.5vw,5.5rem)]">
              {t.contact.messageTitle}
              <br />
              <span className="text-feu">{t.contact.messageAccent}</span>
            </Display>

            <p className="mt-8 max-w-sm text-sm leading-7 text-mauve-clair/75">
              {t.contact.messageLead}
            </p>

            <div className="mt-12 border-t border-mauve/25 pt-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
                {t.contact.bookingCaption}
              </p>

              <UnderlineLink href="/book" className="mt-4">
                {t.ui.reserveTable}
              </UnderlineLink>
            </div>
          </div>

          <form onSubmit={sendContact}>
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

                <div className="phone-field">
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

                <p className="mt-2 text-[10px] text-mauve-clair/75">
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
              <div className="mt-8 border border-perle/30 bg-perle/10 px-4 py-4 text-sm text-perle">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mt-8 border border-mauve/35 bg-ivoire/5 px-4 py-4 text-sm text-ivoire">
                {successMessage}
              </div>
            )}

            <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-[10px] leading-5 text-mauve-clair/75">
                {t.contact.formNote}
              </p>

              <button
                type="submit"
                disabled={isSending}
                className="group inline-flex items-center justify-center gap-3 bg-feu px-8 py-4 text-[10px] uppercase tracking-[0.2em] text-noir transition-colors hover:bg-perle disabled:cursor-not-allowed disabled:opacity-50"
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
