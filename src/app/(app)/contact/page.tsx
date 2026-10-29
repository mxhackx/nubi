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
    action: "Itinéraire",
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`,
    externe: true,
  },
  {
    icon: Phone,
    label: "Nous appeler",
    title: CONTACT.phoneDisplay,
    description: "Du mardi au dimanche",
    action: "Appeler",
    href: `tel:${CONTACT.phoneDial}`,
    externe: false,
  },
  {
    icon: Mail,
    label: "Nous écrire",
    title: CONTACT.email,
    description: "Nous répondons rapidement",
    action: "Écrire",
    href: `mailto:${CONTACT.email}`,
    externe: false,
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
        eyebrow="Contact"
        title="Parlons"
        accent="ensemble."
        lead="Une réservation, une question, une demande particulière ou simplement l'envie de nous écrire. Notre équipe vous accompagne avant, pendant et après votre venue."
        cta="Voir la carte"
        ctaHref="/carte"
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            {/* Le complément de droite ne redit pas la ville : elle est déjà
                dans l'adresse complète, mot pour mot. Sur la page qui sert à
                joindre le lieu, il porte le numéro. */}
            <span className="hidden md:block">{CONTACT.phoneDisplay}</span>
          </>
        }
      />

      {/* =========================================================
          LES COORDONNÉES — REFONTE DU 2026-10-29

          Ordre du jour : « redesign la page contact (la structure est bonne
          mais le design non) ». La structure ne bouge pas — trois
          coordonnées, les horaires, la carte, le message ; c'est leur
          dessin qui change.

          Ce qui part : la grille de fiches à `gap-px` et son damier de
          filets, qui faisait trois cases dans une boîte. Ce qui vient : une
          ligne de trois entrées séparées par l'air, chacune ouverte par un
          filet, son surtitre et son icône — puis la coordonnée écrite en
          Revolve (c'est elle le sujet, pas un paragraphe de plus), sa
          précision, et sa porte. Le numéro `01/02/03` tombe avec les cases :
          une adresse n'est pas une étape.
      ========================================================= */}

      <section className="nubi-shell relative border-t border-ivoire/10 py-24 md:py-32">
        <div className="nubi-halo-jour pointer-events-none absolute -left-40 -top-16 h-[520px] w-[520px] rounded-full blur-[150px]" />

        <div className="mb-16 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionHeading
              eyebrow="Informations"
              title="Tout ce qu'il faut"
              accent="pour nous trouver."
            />
          </div>

          <p className="max-w-sm text-sm leading-7 text-ivoire/60 md:col-span-4 md:col-start-9">
            Trois façons de rejoindre NUBI — sur place, par téléphone ou par
            message. Nous répondons à toutes les demandes.
          </p>
        </div>

        <ul className="grid gap-x-12 gap-y-12 sm:grid-cols-3">
          {details.map(
            ({ icon: Icon, label, title, description, action, href, externe }) => (
              <li key={label} className="group border-t border-ivoire/15 pt-7">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[10px] uppercase tracking-[0.28em] text-or">
                    {label}
                  </span>

                  <Icon className="h-4 w-4 shrink-0 text-ivoire/40 stroke-[1.5]" />
                </div>

                <p className="mt-9 break-words font-revolve text-[clamp(1.45rem,2.1vw,1.9rem)] leading-[1.05] tracking-[-0.01em] text-ivoire">
                  {title}
                </p>

                <p className="mt-3 text-sm leading-6 text-ivoire/60">
                  {description}
                </p>

                <a
                  href={href}
                  {...(externe
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-ivoire/60 transition-colors duration-500 hover:text-or"
                >
                  {action}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </li>
            )
          )}
        </ul>
      </section>

      {/* =========================================================
          LES HORAIRES — une page de registre, pas une rangée de pastilles

          Les sept horaires s'écrivaient en `flex-wrap` sur une seule ligne
          qui cassait au hasard de la largeur. Ils se lisent maintenant comme
          le registre du lieu : un titre à gauche, les jours en colonne à
          droite, chaque jour fermé par son filet et son heure. La porte de
          la réservation reste à l'arête droite.
      ========================================================= */}

      <section className="border-y border-ivoire/10">
        <div className="nubi-shell grid gap-10 py-14 md:grid-cols-12 md:items-start md:py-16">
          <div className="md:col-span-4">
            <Eyebrow>Horaires</Eyebrow>

            <h2 className="mt-5 font-revolve text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[0.9] tracking-[-0.02em]">
              La maison
              <br />
              <span className="text-or">ouvre.</span>
            </h2>
          </div>

          <dl className="md:col-span-5 md:col-start-6">
            {HOURS.map((hour) => (
              <div
                key={hour.days}
                className="flex items-baseline justify-between gap-6 border-b border-ivoire/10 py-3 first:border-t first:border-ivoire/10"
              >
                <dt className="text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
                  {hour.days}
                </dt>

                <dd
                  className={`text-xs ${
                    hour.time === "Fermé" ? "text-ivoire/60" : "text-or"
                  }`}
                >
                  {hour.time}
                </dd>
              </div>
            ))}
          </dl>

          <div className="md:col-span-3 md:col-start-10 md:justify-self-end">
            <UnderlineLink href="/book">Réserver une table</UnderlineLink>
          </div>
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

            {/* La plaque reprend le langage des coordonnées : un surtitre,
                le nom du quartier en Revolve, les deux lignes de l'adresse
                et sa porte. Le carré d'icône tombe — la carte dit déjà où
                l'on est, et le lien dit comment y aller. */}
            <div className="nubi-nuit absolute bottom-5 left-5 z-10 w-[calc(100%-2.5rem)] max-w-sm border border-ivoire/15 bg-noir-profond/95 p-6 backdrop-blur-sm sm:bottom-7 sm:left-7">
              <Eyebrow tone="lumiere">L&apos;adresse</Eyebrow>

              <p className="mt-3 font-revolve text-2xl leading-tight tracking-[-0.01em] text-ivoire">
                {CONTACT.address.district}
              </p>

              <p className="mt-2 text-xs leading-5 text-ivoire/70">
                {CONTACT.address.street}
                <br />
                {CONTACT.address.city} · {CONTACT.address.country}
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-lumiere transition-colors duration-500 hover:text-or"
              >
                Itinéraire
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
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
            <Eyebrow>Message</Eyebrow>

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

            {/* La porte de la réservation est déjà dans les horaires, au-
                dessus, et dans le chrome : la redire ici faisait une
                troisième plaque. Ce qui manque au visiteur pressé, c'est le
                téléphone — il prend donc la place, avec son cadran pour
                symbole. */}
            <div className="mt-12 border-t border-ivoire/10 pt-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                Le plus rapide
              </p>

              <a
                href={`tel:${CONTACT.phoneDial}`}
                className="mt-4 inline-flex w-fit items-center gap-4 border-b border-ivoire/20 pb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-colors duration-500 hover:border-or hover:text-or"
              >
                <Phone className="h-3.5 w-3.5" />
                {CONTACT.phoneDisplay}
              </a>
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
