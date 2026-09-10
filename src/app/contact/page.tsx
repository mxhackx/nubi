"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Clock3,
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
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

export default function ContactPage() {
  const [form, setForm] = useState<Form>({
    name: "",
    telephone: "",
    email: "",
    message: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const details = [
    [MapPin, "Adresse", "42 rue de la Table\n75011 Paris"],
    [Phone, "Téléphone", "01 43 57 28 10"],
    [Mail, "Email", "bonjour@restaurant.fr"],
  ] as const;

  async function sendContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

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
        "Erreur lors de la connexion avec le serveur."
      );
    }
  }

  return (
    <main className="min-h-screen bg-white text-neutral-950">
      {/* Header + informations */}
      <section className="mx-auto max-w-5xl px-6 py-20 md:px-10">
        <Link
          href="/"
          className="group flex w-fit items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
          Retour à l&apos;accueil
        </Link>

        <h1 className="mt-16 text-6xl font-semibold tracking-[-0.07em] sm:text-8xl">
          Parlons-nous
          <span className="font-normal italic">.</span>
        </h1>

        {/* Informations */}
        <div className="mt-16 grid gap-10 sm:grid-cols-3">
          {details.map(([Icon, title, text]) => (
            <div
              key={title}
              className="border-t-2 border-neutral-950 pt-5"
            >
              <Icon className="h-5 w-5" />

              <h2 className="mt-6 font-semibold">
                {title}
              </h2>

              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-neutral-500">
                {text}
              </p>
            </div>
          ))}
        </div>

        {/* Horaires */}
        <div className="mt-16 flex items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-6">
          <Clock3 className="mt-1 h-5 w-5 shrink-0" />

          <div>
            <h2 className="font-semibold">
              Horaires
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Mardi — Samedi
              <br />
              12h00 — 14h30 · 19h00 — 23h30
            </p>
          </div>
        </div>

        {/* Google Maps */}
        <div className="mt-16 overflow-hidden rounded-3xl border border-neutral-200">
          <div className="relative h-[360px] w-full">
            <iframe
              title="Restaurant - Google Maps"
              src="https://www.google.com/maps?q=42%20rue%20de%20la%20Table%2C%2075011%20Paris&output=embed"
              className="absolute inset-0 h-full w-full border-0 grayscale"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="flex flex-col gap-5 border-t border-neutral-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400">
                Nous trouver
              </p>

              <p className="mt-2 text-sm font-medium">
                42 rue de la Table · 75011 Paris
              </p>
            </div>

            <a
              href="https://www.google.com/maps/search/?api=1&query=42%20rue%20de%20la%20Table%2C%2075011%20Paris"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-fit items-center gap-2 text-[12px] font-medium underline decoration-neutral-300 underline-offset-8 transition hover:decoration-neutral-950"
            >
              Ouvrir dans Google Maps

              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section className="mx-auto max-w-5xl px-6 pb-24 md:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          {/* Introduction */}
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">
              Contact
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Une question ?
              <br />

              <span className="font-normal italic">
                Écrivez-nous.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-neutral-500">
              Une demande particulière, une réservation ou
              simplement envie de nous parler ? Nous vous
              répondrons dans les meilleurs délais.
            </p>

            <Link
              href="/book"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-300 underline-offset-8 transition hover:decoration-neutral-950"
            >
              Réserver une table

              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Formulaire */}
          <form
            onSubmit={sendContact}
            className="rounded-3xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8"
          >
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Nom */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-neutral-500"
                >
                  Nom
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder="Jean Dupont"
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.currentTarget.value,
                    })
                  }
                  required
                  className="h-[50px] w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition placeholder:text-neutral-300 focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                />
              </div>

              {/* Téléphone */}
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-neutral-500">
                  Téléphone
                </label>

                <div className="phone-field">
                  <PhoneInput
                    defaultCountry="fr"
                    value={form.telephone}
                    onChange={(phone) =>
                      setForm({
                        ...form,
                        telephone: phone,
                      })
                    }
                    className="w-full"
                    inputClassName="!h-[48px] !w-full !border-0 !bg-transparent !text-sm !text-neutral-950 !shadow-none !outline-none"
                    countrySelectorStyleProps={{
                      buttonClassName:
                        "!h-[48px] !border-0 !bg-transparent !px-3 hover:!bg-neutral-100",
                    }}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-neutral-500"
                >
                  Adresse email
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="jean@exemple.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.currentTarget.value,
                    })
                  }
                  required
                  className="h-[50px] w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition placeholder:text-neutral-300 focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                />
              </div>

              {/* Message */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="message"
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-neutral-500"
                >
                  Message
                </label>

                <textarea
                  id="message"
                  placeholder="Votre message..."
                  value={form.message}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      message: e.currentTarget.value,
                    })
                  }
                  required
                  rows={6}
                  className="w-full resize-none rounded-xl border border-neutral-200 bg-white px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-neutral-300 focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                />
              </div>
            </div>

            {/* Messages */}
            {errorMessage && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {successMessage}
              </div>
            )}

            {/* Bouton */}
            <button
              type="submit"
              className="mt-6 flex h-[52px] w-full items-center justify-center rounded-xl bg-neutral-950 px-6 text-sm font-medium text-white transition hover:bg-neutral-800 active:scale-[0.99]"
            >
              Envoyer le message
            </button>

            <p className="mt-4 text-center text-xs text-neutral-400">
              Nous vous répondrons dès que possible.
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
