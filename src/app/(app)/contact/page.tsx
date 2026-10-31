"use client";

import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { PageHero } from "../components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { sendContactMessage } from "@/lib/nubi/api";

interface Form {
  name: string;
  telephone: string;
  email: string;
  message: string;
}

/* =========================================================
   CONTACT — SIMPLE

   ORDRE DU 2026-10-31 — « refais la page de contact je veux un truc
   simple ». Les quatre chapitres numérotés et les trois cartes de la
   veille tombaient : la page tient maintenant en deux gestes. À gauche,
   les coordonnées et les horaires, à plat. À droite, le formulaire. En
   dessous, la carte. Rien d'autre.

   Les sources ne bougent pas : `CONTACT`, `HOURS` et `sendContactMessage`
   restent les seules vérités de la page.
========================================================= */

const PORTES = [
  {
    icon: MapPin,
    label: "Adresse",
    valeur: `${CONTACT.address.district}, ${CONTACT.address.city}`,
    detail: CONTACT.address.street,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`,
    externe: true,
  },
  {
    icon: Phone,
    label: "Téléphone",
    valeur: CONTACT.phoneDisplay,
    detail: "Du mardi au dimanche",
    href: `tel:${CONTACT.phoneDial}`,
    externe: false,
  },
  {
    icon: Mail,
    label: "Email",
    valeur: CONTACT.email,
    detail: null,
    href: `mailto:${CONTACT.email}`,
    externe: false,
  },
] as const;

const inputClasses = "nubi-saisie w-full px-4 py-3.5 text-sm";

const labelClasses =
  "mb-3 block text-[10px] uppercase tracking-[0.2em] text-encre/60";

export default function ContactPage() {
  const [form, setForm] = useState<Form>({
    name: "",
    telephone: "",
    email: "",
    message: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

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

      setSuccessMessage("Votre message a bien été envoyé.");

      setForm({
        name: "",
        telephone: "",
        email: "",
        message: "",
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur. Veuillez réessayer."
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.entreeSoiree}
        alt="L'entrée du NUBI à la nuit tombée, ouverte sur la rue"
        eyebrow="Contact"
        title="Parlons"
        accent="ensemble."
        lead="Une réservation, une question, un événement : l'équipe NUBI vous répond."
        cta="Nous écrire"
        ctaHref="#message"
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:block">{CONTACT.phoneDisplay}</span>
          </>
        }
      />

      <div className="nubi-accent-noir relative z-10">
        <section className="nubi-shell py-20 md:py-28">
          <div className="grid gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
            {/* COORDONNÉES — trois lignes, sans carte ni numéro. */}
            <div>
              <h1 className="font-revolve text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[0.95] tracking-[-0.02em]">
                Nous joindre.
              </h1>

              <p className="mt-5 max-w-md text-sm leading-7 text-encre/60">
                L&apos;adresse, le téléphone, la boîte mail. Choisissez la
                porte qui vous arrange.
              </p>

              <ul className="mt-10 border-t border-encre/10">
                {PORTES.map(
                  ({ icon: Icon, label, valeur, detail, href, externe }) => (
                    <li key={label} className="border-b border-encre/10">
                      <a
                        href={href}
                        {...(externe
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="group flex items-center gap-5 py-5"
                      >
                        <Icon
                          size={17}
                          className="shrink-0 text-encre/40 transition-colors duration-500 group-hover:text-or"
                        />

                        <span className="min-w-0">
                          <span className="block text-[10px] uppercase tracking-[0.25em] text-encre/50">
                            {label}
                          </span>

                          <span className="mt-1 block break-words font-revolve text-xl leading-tight tracking-[-0.01em] text-encre">
                            {valeur}
                          </span>

                          {detail && (
                            <span className="mt-1 block text-xs text-encre/50">
                              {detail}
                            </span>
                          )}
                        </span>

                        <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-encre/40 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-or" />
                      </a>
                    </li>
                  )
                )}
              </ul>

              {/* HORAIRES — le même registre, sans panneau. */}
              <div className="mt-12">
                <p className="text-[10px] uppercase tracking-[0.25em] text-encre/50">
                  Horaires
                </p>

                <dl className="mt-5">
                  {HOURS.map((hour) => (
                    <div
                      key={hour.days}
                      className="flex items-baseline justify-between gap-6 border-b border-encre/10 py-3 first:border-t first:border-encre/10"
                    >
                      <dt className="text-sm text-encre/60">{hour.days}</dt>

                      <dd
                        className={`text-sm ${
                          hour.time === "Fermé" ? "text-encre/40" : "text-encre"
                        }`}
                      >
                        {hour.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* FORMULAIRE — posé sur la page, sans plaque. */}
            <div id="message" className="scroll-mt-28">
              <h2 className="font-revolve text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[0.95] tracking-[-0.02em]">
                Envoyez un message.
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-encre/60">
                Une demande particulière ou un projet privé ? Écrivez-nous,
                l&apos;équipe revient vers vous.
              </p>

              <form onSubmit={sendContact} className="mt-9">
                <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className={labelClasses}>
                      Nom
                    </label>

                    <input
                      id="name"
                      type="text"
                      placeholder="Votre nom"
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
                      Téléphone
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
                          placeholder: "01 90 00 00 00",
                        }}
                      />
                    </div>

                    <p className="mt-2 text-[10px] text-encre/60">
                      Sélectionnez votre pays puis saisissez votre numéro.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="email" className={labelClasses}>
                      Adresse email
                    </label>

                    <input
                      id="email"
                      type="email"
                      placeholder="vous@exemple.com"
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
                      Votre message
                    </label>

                    <textarea
                      id="message"
                      placeholder="Écrivez votre message..."
                      value={form.message}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          message: e.currentTarget.value,
                        })
                      }
                      required
                      rows={6}
                      className={`${inputClasses} resize-none leading-7`}
                    />
                  </div>
                </div>

                {errorMessage && (
                  <div className="mt-7 border border-lumiere/30 bg-lumiere/10 px-4 py-4 text-sm text-lumiere">
                    {errorMessage}
                  </div>
                )}

                {successMessage && (
                  <div className="mt-7 border border-encre/15 bg-ivoire/5 px-4 py-4 text-sm text-encre">
                    {successMessage}
                  </div>
                )}

                <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-xs text-[10px] leading-5 text-encre/60">
                    Votre demande sera transmise directement à l&apos;équipe{" "}
                    <span className="font-revolve">NUBI</span>.
                  </p>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="nubi-bouton group inline-flex items-center justify-center gap-3 px-8 py-4 text-[10px] uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

                    {isSending ? "Envoi..." : "Envoyer"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* CARTE — seule la carte reste en pleine largeur. */}
        <section className="nubi-shell pb-20 md:pb-28">
          <div className="mb-5 flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-encre/50">
                Nous trouver
              </p>

              <p className="mt-2 font-revolve text-2xl leading-none tracking-[-0.01em]">
                {CONTACT.address.district} · {CONTACT.address.city}
              </p>
            </div>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex shrink-0 items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-encre/60 transition-colors hover:text-or"
            >
              Itinéraire
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <div className="relative h-[44vh] min-h-[340px] w-full overflow-hidden border border-encre/10 bg-perle">
            <iframe
              title="NUBI — Cotonou, Bénin"
              src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapsQuery)}&output=embed`}
              className="absolute inset-0 h-full w-full border-0 opacity-90 grayscale-[0.85] contrast-[0.95]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
