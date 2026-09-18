"use client";

import Link from "next/link";
import {
  ArrowLeft,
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
    title: "Cotonou, Bénin",
    description: "Cotonou · Cotonou",
  },
  {
    icon: Phone,
    label: "Nous appeler",
    title: "+229 21 30 28 10",
    description: "Du mardi au dimanche",
  },
  {
    icon: Mail,
    label: "Nous écrire",
    title: "bonjour@nubi.bj",
    description: "Nous répondons rapidement",
  },
] as const;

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

    setErrorMessage("");
    setSuccessMessage("");
    setIsSending(true);

    try {
      const result = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contact`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await result.json();

      if (!result.ok) {
        setErrorMessage(
          data?.message || "Une erreur est survenue lors de l'envoi."
        );
        return;
      }

      setSuccessMessage("Votre message a bien été envoyé.");

      setForm({
        name: "",
        telephone: "",
        email: "",
        message: "",
      });
    } catch {
      setErrorMessage(
        "Impossible de contacter le serveur. Veuillez réessayer."
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#111214]">
      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative border-b border-neutral-200">
        {/* Subtle decorative grid */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.035]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, #111214 1px, transparent 1px), linear-gradient(to bottom, #111214 1px, transparent 1px)",
              backgroundSize: "72px 72px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-8 sm:px-10 lg:px-16 lg:pb-32">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400 transition-colors hover:text-[#111214]"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            Retour à l'accueil
          </Link>

          <div className="mt-24 max-w-6xl lg:mt-32">
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-[#344054]" />

              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#344054]">
                Contact · <span className="font-revolve">NUBI</span>
              </p>
            </div>

            <h1 className="mt-8 max-w-5xl text-[clamp(4rem,10vw,9.5rem)] font-medium leading-[0.82] tracking-[-0.08em]">
              Parlons
              <br />
              <span className="text-neutral-300">ensemble.</span>
            </h1>

            <div className="mt-14 flex max-w-2xl items-start gap-5 sm:gap-7">
              <div className="mt-2 h-12 w-px shrink-0 bg-[#344054]" />

              <div>
                <p className="text-base leading-8 text-neutral-600 sm:text-lg">
                  Une réservation, une question, une demande particulière ou
                  simplement l&apos;envie de nous écrire.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-400">
                  Notre équipe est disponible pour vous accompagner avant,
                  pendant et après votre venue chez{" "}
                  <span className="font-revolve">NUBI</span>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          CONTACT DETAILS
      ========================================================= */}
      <section className="border-b border-neutral-200">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[0.6fr_1.4fr]">
          <div className="border-b border-neutral-200 px-6 py-14 sm:px-10 lg:border-b-0 lg:border-r lg:px-16 lg:py-20">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              Informations
            </p>

            <h2 className="mt-5 max-w-xs text-3xl font-medium leading-[1.05] tracking-[-0.05em] sm:text-4xl">
              Tout ce qu'il faut
              <br />
              pour nous trouver.
            </h2>
          </div>

          <div className="grid sm:grid-cols-3">
            {details.map(
              ({ icon: Icon, label, title, description }, index) => (
                <div
                  key={label}
                  className={`group relative px-6 py-10 sm:px-8 lg:px-10 lg:py-14 ${
                    index !== details.length - 1
                      ? "border-b border-neutral-200 sm:border-b-0 sm:border-r"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center border border-neutral-200 bg-neutral-50 transition-colors group-hover:border-[#344054] group-hover:bg-[#344054] group-hover:text-white">
                      <Icon className="h-4 w-4 stroke-[1.5]" />
                    </div>

                    <span className="text-[9px] font-medium tracking-[0.2em] text-neutral-300">
                      0{index + 1}
                    </span>
                  </div>

                  <p className="mt-9 text-[9px] font-semibold uppercase tracking-[0.22em] text-neutral-400">
                    {label}
                  </p>

                  <p className="mt-3 break-words text-sm font-semibold tracking-[-0.015em]">
                    {title}
                  </p>

                  <p className="mt-2 text-xs leading-6 text-neutral-400">
                    {description}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          HOURS
      ========================================================= */}
      <section className="bg-[#f5f6f7]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-16 lg:py-12">
          <div className="flex items-center gap-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#111214] text-white">
              <Clock3 className="h-4 w-4 stroke-[1.5]" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-neutral-400">
                  Horaires
                </p>

                <span className="h-1 w-1 rounded-full bg-neutral-300" />

                <p className="text-xs font-medium text-neutral-700">
                  Mardi — Dimanche
                </p>
              </div>

              <p className="mt-1 text-sm text-neutral-500">
                12h00 — 15h00 · 19h00 — 02h00
              </p>
            </div>
          </div>

          <Link
            href="/book"
            className="group inline-flex w-fit items-center gap-3 border-b border-neutral-300 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition hover:border-[#111214]"
          >
            Réserver une table
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </section>

      {/* =========================================================
          MAP
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-28">
        <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#344054]" />

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#344054]">
                Localisation
              </p>
            </div>

            <h2 className="mt-4 text-4xl font-medium tracking-[-0.06em] sm:text-5xl">
              Nous trouver.
            </h2>
          </div>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Cotonou%2C%20Benin"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex w-fit items-center gap-2 text-xs font-medium text-neutral-500 transition hover:text-[#344054]"
          >
            Ouvrir dans Google Maps
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="relative overflow-hidden border border-neutral-200 bg-[#e9edf0]">
          {/* Map accent */}
          <div className="absolute left-0 top-0 z-10 h-1 w-28 bg-[#344054]" />

          <div className="relative h-[390px] sm:h-[500px]">
            <iframe
              title="NUBI — Cotonou, Bénin"
              src="https://www.google.com/maps?q=Cotonou%2C%20Benin&output=embed"
              className="absolute inset-0 h-full w-full border-0 grayscale-[0.85] contrast-[0.95] brightness-[1.02]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* Map location card */}
            <div className="absolute bottom-5 left-5 z-10 w-[calc(100%-2.5rem)] max-w-xs bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.10)] sm:bottom-7 sm:left-7">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#344054]">
                    <span className="font-revolve">NUBI</span>
                  </p>

                  <p className="mt-2 text-sm font-semibold tracking-[-0.02em]">
                    Cotonou · Cotonou
                  </p>

                  <p className="mt-1 text-xs leading-5 text-neutral-400">
                    Bénin
                  </p>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#344054] text-white">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          FORM SECTION
      ========================================================= */}
      <section className="border-t border-neutral-200 bg-[#f5f6f7]">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[0.65fr_1.35fr]">
          {/* Intro */}
          <div className="border-b border-neutral-200 px-6 py-16 sm:px-10 lg:border-b-0 lg:border-r lg:px-16 lg:py-24">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#344054]" />

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#344054]">
                Message
              </p>
            </div>

            <h2 className="mt-6 text-4xl font-medium leading-[0.95] tracking-[-0.06em] sm:text-5xl">
              Une question ?
              <br />
              <span className="text-neutral-400">Écrivez-nous.</span>
            </h2>

            <p className="mt-8 max-w-sm text-sm leading-7 text-neutral-500">
              Une demande particulière, une réservation ou une question
              concernant <span className="font-revolve">NUBI</span> ? Laissez-nous un message.
            </p>

            <div className="mt-12 border-t border-neutral-200 pt-6">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                Pour une réservation
              </p>

              <Link
                href="/book"
                className="group mt-3 inline-flex items-center gap-2 text-sm font-medium"
              >
                Réserver directement
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          {/* Form */}
          <div className="px-6 py-12 sm:px-10 lg:px-16 lg:py-24">
            <form onSubmit={sendContact}>
              <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
                {/* Nom */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-3 block text-[9px] font-semibold uppercase tracking-[0.22em] text-neutral-400"
                  >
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
                    className="h-14 w-full border border-neutral-200 bg-white px-4 text-sm outline-none transition placeholder:text-neutral-300 hover:border-neutral-300 focus:border-[#344054] focus:ring-1 focus:ring-[#344054]/10"
                  />
                </div>

                {/* Téléphone */}
                <div>
                  <label
                    htmlFor="telephone"
                    className="mb-3 block text-[9px] font-semibold uppercase tracking-[0.22em] text-neutral-400"
                  >
                    Téléphone
                  </label>

                  {/* Custom wrapper for react-international-phone */}
                  <div className="phone-input-container relative flex h-14 w-full items-center border border-neutral-200 bg-white transition hover:border-neutral-300 focus-within:border-[#344054] focus-within:ring-1 focus-within:ring-[#344054]/10">
                    <PhoneInput
                      defaultCountry="bj"
                      value={form.telephone}
                      onChange={(phone) =>
                        setForm({
                          ...form,
                          telephone: phone,
                        })
                      }
                      className="!flex !h-full !w-full"
                      inputProps={{
                        id: "telephone",
                        name: "telephone",
                        autoComplete: "tel",
                        required: true,
                        placeholder: "01 90 00 00 00",
                      }}
                      inputClassName="!h-[52px] !w-full !border-0 !bg-transparent !px-3 !text-sm !text-neutral-950 !shadow-none !outline-none !ring-0 placeholder:!text-neutral-300"
                      countrySelectorStyleProps={{
                        className: "!h-full !shrink-0",
                        buttonClassName:
                          "!flex !h-full !items-center !gap-2 !border-0 !border-r !border-neutral-200 !bg-transparent !px-3 !text-neutral-900 !shadow-none hover:!bg-neutral-50",
                        flagClassName: "!h-[18px] !w-[24px]",
                        dropdownStyleProps: {
                          className:
                            "!z-50 !mt-1 !border !border-neutral-200 !bg-white !shadow-[0_15px_40px_rgba(0,0,0,0.12)]",
                        },
                      }}
                    />
                  </div>

                  <p className="mt-2 text-[10px] text-neutral-400">
                    Sélectionnez votre pays puis saisissez votre numéro.
                  </p>
                </div>

                {/* Email */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="email"
                    className="mb-3 block text-[9px] font-semibold uppercase tracking-[0.22em] text-neutral-400"
                  >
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
                    className="h-14 w-full border border-neutral-200 bg-white px-4 text-sm outline-none transition placeholder:text-neutral-300 hover:border-neutral-300 focus:border-[#344054] focus:ring-1 focus:ring-[#344054]/10"
                  />
                </div>

                {/* Message */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="message"
                    className="mb-3 block text-[9px] font-semibold uppercase tracking-[0.22em] text-neutral-400"
                  >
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
                    className="w-full resize-none border border-neutral-200 bg-white px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-neutral-300 hover:border-neutral-300 focus:border-[#344054] focus:ring-1 focus:ring-[#344054]/10"
                  />
                </div>
              </div>

              {/* Messages */}
              {errorMessage && (
                <div className="mt-8 border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-600">
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div className="mt-8 border border-[#cfd6dc] bg-white px-4 py-4 text-sm text-neutral-700">
                  {successMessage}
                </div>
              )}

              {/* Submit */}
              <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xs text-[10px] leading-5 text-neutral-400">
                  Votre demande sera transmise directement à l'équipe{" "}
                  <span className="font-revolve">NUBI</span>.
                </p>

                <button
                  type="submit"
                  disabled={isSending}
                  className="group inline-flex h-14 items-center justify-center gap-3 bg-[#111214] px-8 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

                  {isSending ? "Envoi..." : "Envoyer le message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =========================================================
          FINAL CTA
      ========================================================= */}
      <section className="relative overflow-hidden bg-[#111214] px-6 py-24 text-white sm:px-10 lg:px-16 lg:py-32">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#344054]/20 blur-3xl" />

        <div className="relative mx-auto flex max-w-7xl flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-white/35">
              <span className="font-revolve">NUBI</span> · Cotonou
            </p>

            <h2 className="mt-6 max-w-3xl text-5xl font-medium leading-[0.88] tracking-[-0.07em] sm:text-7xl lg:text-8xl">
              À bientôt
              <br />
              <span className="text-white/25">
                chez <span className="font-revolve">NUBI</span>.
              </span>
            </h2>
          </div>

          <Link
            href="/book"
            className="group inline-flex w-fit items-center gap-3 border-b border-white/25 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] transition hover:border-white"
          >
            Réserver une table

            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </section>
    </main>
  );
}