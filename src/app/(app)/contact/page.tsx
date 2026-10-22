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
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
  UnderlineLink,
} from "../components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { sendContactMessage } from "@/lib/nubi/api";

interface Form {
  name: string;
  telephone: string;
  email: string;
  message: string;
}

const details = [
  {
    icon: MapPin,
    label: "Nous trouver",
    title: `${CONTACT.address.city}, ${CONTACT.address.country}`,
    description: `${CONTACT.address.district} · ${CONTACT.address.street}`,
  },
  {
    icon: Phone,
    label: "Nous appeler",
    title: CONTACT.phoneDisplay,
    description: "Du mardi au dimanche",
  },
  {
    icon: Mail,
    label: "Nous écrire",
    title: CONTACT.email,
    description: "Nous répondons rapidement",
  },
] as const;

const inputClasses =
 "nubi-saisie w-full px-4 py-3.5 text-sm";

const labelClasses =
 "mb-3 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60";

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
        image={NUBI_IMAGES.facadeNuit2}
        alt="La façade du NUBI la nuit, enseigne allumée sur la rue"
        eyebrow="Contact · NUBI"
        title="Parlons"
        accent="ensemble."
        lead="Une réservation, une question, une demande particulière ou simplement l'envie de nous écrire. Notre équipe vous accompagne avant, pendant et après votre venue."
        cta="Voir la carte"
        ctaHref="/carte"
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:block">Togbin · Cotonou</span>
          </>
        }
      />

      {/* COORDONNÉES */}
      <section className="nubi-shell relative border-t border-ivoire/10 py-28 md:py-40">
        <div className="nubi-halo-jour pointer-events-none absolute -left-40 -top-16 h-[520px] w-[520px] rounded-full blur-[150px]" />

        <div className="mb-16 grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionHeading
              eyebrow="Informations"
              title="Tout ce qu'il faut"
              accent="pour nous trouver."
            />
          </div>

          <p className="max-w-sm text-sm leading-7 text-ivoire/60 md:col-span-5">
            Trois façons de rejoindre NUBI — sur place, par téléphone ou par
            message. Nous répondons à toutes les demandes.
          </p>
        </div>

        {/* Les trois fiches étaient des panneaux d'encre posés en travers
            d'une page blanche : la page se lisait alors par trois trous noirs.
            Elles prennent le fond de la page et le blanc pur au survol —
            l'argent (#cdd8e2) est retiré du site, la nuance d'une fiche à
            l'autre se fait par la lumière, pas par une teinte métallique. Le
            survol de la pastille garde une écriture claire — loi du
            2026-10-06 : sur le jour, `lumiere` vaut l'argent profond
            (#4A5661) et le blanc s'y lit à 7,5:1, alors que l'encre sur ce
            même bleu ne montait qu'à 2,1. */}
        <div className="grid gap-px overflow-hidden border border-ivoire/10 bg-ivoire/10 sm:grid-cols-3">
          {details.map(({ icon: Icon, label, title, description }, index) => (
            <div
              key={label}
              className="group bg-blanc p-8 transition-colors duration-500 hover:bg-white md:p-10"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center border border-ivoire/15 text-or transition-colors duration-500 group-hover:bg-lumiere group-hover:text-blanc">
                  <Icon className="h-4 w-4 stroke-[1.5]" />
                </div>

                <span className="text-[9px] tracking-[0.2em] text-ivoire/60">
                  0{index + 1}
                </span>
              </div>

              <p className="mt-9 text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
                {label}
              </p>

              <p className="mt-3 break-words text-sm text-ivoire">
                {title}
              </p>

              <p className="mt-2 text-xs leading-6 text-ivoire/60">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HORAIRES — une bande de filet sur le blanc, pas un bandeau d'encre :
          la page est écrite sur la glace, le noir ne revient que par les
          cadres photo et le bandeau final. */}
      <section className="border-y border-ivoire/10">
        <div className="nubi-shell flex flex-col gap-10 py-12 md:flex-row md:items-center md:justify-between md:py-14">
          <div className="flex items-center gap-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-or/40 text-or">
              <Clock3 className="h-4 w-4 stroke-[1.5]" />
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
                Horaires d&apos;ouverture
              </p>

              <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
                {HOURS.map((hour) => (
                  <p key={hour.days} className="text-xs text-ivoire/60">
                    {hour.days}{" "}
                    <span className={hour.time === "Fermé" ? "text-ivoire/60" : "text-or"}>
                      {hour.time}
                    </span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          <UnderlineLink href="/book">Réserver une table</UnderlineLink>
        </div>
      </section>

      {/* CARTE */}
      <section className="nubi-shell py-28 md:py-40">
        <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow="Localisation" title="Nous trouver." />

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex w-fit items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ivoire/60 transition-colors hover:text-or"
          >
            Ouvrir dans Google Maps
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="relative overflow-hidden border border-ivoire/15">
          <div className="relative h-[390px] sm:h-[520px]">
            <iframe
              title="NUBI — Cotonou, Bénin"
              src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapsQuery)}&output=embed`}
              className="absolute inset-0 h-full w-full border-0 opacity-80 grayscale-[0.85] contrast-[0.95]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* Le voile plein cadre est retiré : la plaque d'adresse a son
                propre fond opaque (`bg-noir-profond/95`), il n'y avait plus
                rien à tenir sur la carte — seulement 60 % d'encre en plus
                sur les trois quarts de la surface. */}

            {/* La plaque d'adresse se dit `nubi-nuit` : son fond est un
                `bg-noir-profond/95`, et la variante d'opacité n'est pas le
                jeton exact `bg-noir-profond` — sans la marque de nuit, ses
                rôles métalliques restaient ceux du jour et le surtitre
                `text-metal` tombait à 2,52:1 sur l'encre. */}
            <div className="nubi-nuit absolute bottom-5 left-5 z-10 w-[calc(100%-2.5rem)] max-w-xs border border-ivoire/15 bg-noir-profond/95 p-5 backdrop-blur-sm sm:bottom-7 sm:left-7">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <Eyebrow>
                    <span className="font-revolve">NUBI</span>
                  </Eyebrow>

                  <p className="mt-3 text-sm text-ivoire">
                    {CONTACT.address.district} · {CONTACT.address.street}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-ivoire/60">
                    {CONTACT.address.city} · {CONTACT.address.country}
                  </p>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-blanc text-noir">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MESSAGE — la grande plaque du formulaire était une bande d'argent
          (#cdd8e2) posée en travers de la page : l'argent est retiré du site,
          il ne reste que le blanc de la marque (`bg-blanc`, #eef3f7) pour tout
          le jour et le noir pour les héros. La bande garde donc le fond de la
          page et ne doit sa séparation qu'au filet du haut ; le formulaire a
          déjà ses propres cloisons. */}
      <section className="border-t border-ivoire/10">
        <div className="nubi-shell grid gap-16 py-28 md:py-40 lg:grid-cols-[0.65fr_1.35fr] lg:gap-20">
          <div>
            <Eyebrow rule>Message</Eyebrow>

            <h2 className="mt-6 font-revolve text-[clamp(2.1rem,4.6vw,4.1rem)] leading-[0.86] tracking-[-0.02em]">
              Une question ?
              <br />
              <span className="text-or">Écrivez-nous.</span>
            </h2>

            <p className="mt-8 max-w-lg text-base leading-8 text-ivoire/60">
              Une demande particulière, un événement privé ou une question
              concernant NUBI ? Laissez-nous un message, l&apos;équipe vous
              répond.
            </p>

            <div className="mt-12 border-t border-ivoire/10 pt-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                Pour une réservation
              </p>

              <UnderlineLink href="/book" className="mt-4">
                Réserver directement
              </UnderlineLink>
            </div>
          </div>

          <form onSubmit={sendContact}>
            <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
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

                <p className="mt-2 text-[10px] text-ivoire/60">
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
                  rows={7}
                  className={`${inputClasses} resize-none leading-7`}
                />
              </div>
            </div>

            {errorMessage && (
              <div className="mt-8 border border-lumiere/30 bg-lumiere/10 px-4 py-4 text-sm text-lumiere">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mt-8 border border-ivoire/15 bg-ivoire/5 px-4 py-4 text-sm text-ivoire">
                {successMessage}
              </div>
            )}

            <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-[10px] leading-5 text-ivoire/60">
                Votre demande sera transmise directement à l&apos;équipe <span className="font-revolve">NUBI</span>.
              </p>

              <button
                type="submit"
                disabled={isSending}
                className="nubi-bouton group inline-flex items-center justify-center gap-3 px-8 py-4 text-[10px] uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

                {isSending ? "Envoi..." : "Envoyer le message"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Après le message, la porte est la programmation : réserver se fait
          déjà dans le header et dans le pied, et il reste deux liens de
          réservation contextuels plus haut dans la page. */}
      <ReserveBanner
        title="À bientôt"
        accent="chez NUBI."
        lead="La table, la terrasse ou la nuit — votre prochaine soirée commence ici, à Togbin."
        cta="L'agenda des soirées"
        ctaHref="/blog"
      />
    </main>
  );
}
