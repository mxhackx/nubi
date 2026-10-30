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
  Cta,
  Eyebrow,
  PageHero,
  SectionHeading,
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

/* =========================================================
   LES TROIS PORTES

   ORDRE DU 2026-10-30 — « revois la page contact c'est naze ». La page
   n'est plus une liste de coordonnées avec une fiche d'horaires posée à
   côté : elle se lit comme les pages refaites du lieu (`/carte`,
   `/terrasse`), en chapitres numérotés. Les trois façons de joindre la
   maison deviennent trois portes égales — l'adresse, le téléphone, le
   mail — chacune avec son geste au pied. L'heure, la carte et le message
   suivent le même rythme : 01 les portes, 02 les horaires, 03 le lieu,
   04 le message.

   Les sources ne bougent pas : `CONTACT`, `HOURS` et `sendContactMessage`
   restent les seules vérités de la page. Seul le dessin change.
========================================================= */

const PORTES = [
  {
    numero: "01",
    icon: MapPin,
    label: "Nous trouver",
    valeur: CONTACT.address.district,
    precision: `${CONTACT.address.street}\n${CONTACT.address.city} · ${CONTACT.address.country}`,
    action: "Ouvrir l'itinéraire",
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`,
    externe: true,
  },
  {
    numero: "02",
    icon: Phone,
    label: "Nous appeler",
    valeur: CONTACT.phoneDisplay,
    precision: "Du mardi au dimanche, dès l'ouverture.",
    action: "Appeler l'équipe",
    href: `tel:${CONTACT.phoneDial}`,
    externe: false,
  },
  {
    numero: "03",
    icon: Mail,
    label: "Nous écrire",
    valeur: CONTACT.email,
    precision: "Une réponse de l'équipe, sans détour.",
    action: "Écrire un message",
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
        lead="Une table à réserver, une question, un projet privé : l'équipe NUBI vous répond avant, pendant et après votre visite."
        cta="Écrire à l'équipe"
        ctaHref="#message"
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

      {/* `nubi-accent-noir` rend l'accent à l'encre sur tout le corps de la
          page, comme `/carte` et `/terrasse` : le violet reste la couleur de
          la plaque et du néon, jamais celle d'une ligne de texte. */}
      <div className="nubi-accent-noir relative z-10">
        {/* =========================================================
            01 — LES PORTES
        ========================================================= */}

        <section className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40">
          <div className="nubi-shell relative z-10">
            <div className="mb-16 grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:items-end">
              <div>
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-2 w-2 rounded-full bg-encre" />

                  <Eyebrow tone="or">01 / Les coordonnées</Eyebrow>
                </div>

                <SectionHeading
                  title="TROIS PORTES,"
                  accent="UNE MAISON."
                  tone="or"
                />
              </div>

              <p className="max-w-md text-base leading-8 text-encre/60 md:justify-self-end">
                L&apos;adresse, le téléphone, la boîte mail. Choisissez la
                porte qui vous arrange : derrière chacune, la même équipe.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {PORTES.map(
                ({
                  numero,
                  icon: Icon,
                  label,
                  valeur,
                  precision,
                  action,
                  href,
                  externe,
                }) => (
                  <article
                    key={label}
                    className="group flex flex-col border border-encre/10 bg-perle p-8 transition-colors duration-500 hover:border-encre/40"
                  >
                    <div className="flex items-start justify-between gap-6">
                      <span className="font-revolve text-4xl leading-none text-encre/25">
                        {numero}
                      </span>

                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-encre/15 bg-blanc text-encre">
                        <Icon size={18} />
                      </span>
                    </div>

                    <p className="mt-10 text-[10px] uppercase tracking-[0.28em] text-encre/50">
                      {label}
                    </p>

                    <p className="mt-4 break-words font-revolve text-[clamp(1.45rem,2.1vw,1.95rem)] leading-[1.02] tracking-[-0.02em] text-encre">
                      {valeur}
                    </p>

                    <p className="mt-3 min-h-[3rem] whitespace-pre-line text-sm leading-6 text-encre/60">
                      {precision}
                    </p>

                    <a
                      href={href}
                      {...(externe
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="mt-8 inline-flex items-center gap-3 border-t border-encre/10 pt-6 text-[10px] uppercase tracking-[0.25em] text-encre transition-colors duration-500 hover:text-or"
                    >
                      {action}

                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </a>
                  </article>
                )
              )}
            </div>
          </div>
        </section>

        {/* =========================================================
            02 — LES HORAIRES
        ========================================================= */}

        <section className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40">
          <div className="nubi-shell relative z-10">
            <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="02 / Les horaires"
                title="LA MAISON"
                accent="OUVRE."
                tone="or"
              />

              <div className="max-w-[350px]">
                <p className="text-sm leading-7 text-encre/60">
                  Du mardi au dimanche, la table et le bar suivent la lumière.
                  Le lundi, la maison se repose.
                </p>

                <Cta href="/book" variant="outline" className="mt-7">
                  Réserver une table
                </Cta>
              </div>
            </div>

            <dl className="border-t border-encre/10">
              {HOURS.map((hour, index) => (
                <div
                  key={hour.days}
                  className="grid grid-cols-[44px_1fr_auto] items-baseline gap-5 border-b border-encre/10 py-6 md:grid-cols-[80px_1fr_auto] md:gap-8 md:py-7"
                >
                  <span className="font-revolve text-xl leading-none text-encre/25 md:text-2xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <dt className="text-[11px] uppercase tracking-[0.25em] text-encre/60">
                    {hour.days}
                  </dt>

                  <dd
                    className={`font-revolve text-xl leading-none tracking-[-0.01em] md:text-2xl ${
                      hour.time === "Fermé" ? "text-encre/35" : "text-encre"
                    }`}
                  >
                    {hour.time}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* =========================================================
            03 — LE LIEU
        ========================================================= */}

        <section
          id="lieu"
          className="relative scroll-mt-24 overflow-hidden border-b border-encre/10 py-28 md:py-40"
        >
          <div className="nubi-shell mb-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="03 / Le lieu"
              title="NOUS"
              accent="TROUVER."
              tone="or"
            />

            <Cta
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
              variant="outline"
              newTab
            >
              Ouvrir dans Google Maps
            </Cta>
          </div>

          <div className="relative h-[58vh] min-h-[420px] max-h-[720px] w-full overflow-hidden bg-perle">
            <iframe
              title="NUBI — Cotonou, Bénin"
              src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapsQuery)}&output=embed`}
              className="absolute inset-0 h-full w-full border-0 opacity-90 grayscale-[0.85] contrast-[0.95]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* La plaque reprend le langage des portes : un surtitre, le nom
                du quartier en Revolve, les deux lignes de l'adresse et sa
                sortie. Elle est la seule surface d'écriture posée sur la
                carte — le fond, lui, n'est plus qu'une donnée. */}
            <div className="nubi-nuit absolute bottom-6 left-6 z-10 w-[calc(100%-3rem)] max-w-sm border border-ivoire/15 bg-noir-profond/95 p-6 backdrop-blur-sm md:bottom-10 md:left-10">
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
        </section>

        {/* =========================================================
            04 — LE MESSAGE
        ========================================================= */}

        <section id="message" className="scroll-mt-24 py-28 md:py-40">
          <div className="nubi-shell">
            <div className="grid gap-14 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-2 w-2 rounded-full bg-encre" />

                  <Eyebrow tone="or">04 / Le message</Eyebrow>
                </div>

                <h2 className="font-revolve text-[clamp(2.1rem,4.6vw,4.1rem)] leading-[0.86] tracking-[-0.02em]">
                  Une question ?
                  <br />
                  <span className="text-or">Écrivez-nous.</span>
                </h2>

                <p className="mt-8 max-w-lg text-base leading-8 text-encre/60">
                  Une demande particulière, un événement privé ou une question
                  concernant NUBI ? Laissez-nous un message, l&apos;équipe vous
                  répond.
                </p>

                {/* La porte de la réservation est déjà au-dessus et dans le
                    chrome : ce qui manque au visiteur pressé, c'est le
                    téléphone. Il prend donc la place, avec son cadran pour
                    symbole. */}
                <div className="mt-12 border-t border-encre/10 pt-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-encre/60">
                    Le plus direct
                  </p>

                  <a
                    href={`tel:${CONTACT.phoneDial}`}
                    className="mt-4 inline-flex w-fit items-center gap-4 border-b border-encre/20 pb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-encre transition-colors duration-500 hover:border-or hover:text-or"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {CONTACT.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="border border-encre/10 bg-perle p-6 sm:p-10">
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
                    <div className="mt-8 border border-encre/15 bg-ivoire/5 px-4 py-4 text-sm text-encre">
                      {successMessage}
                    </div>
                  )}

                  <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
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

                      {isSending ? "Envoi..." : "Envoyer le message"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ORDRE DU 2026-10-30 — « retire tous les final CTA sauf celui de la
          page d'accueil ». La page se ferme sur le formulaire, qui EST sa
          porte. L'agenda, la table et les coordonnées restent dans le bandeau
          du haut, la réservation rapide et le pied. */}
    </main>
  );
}
