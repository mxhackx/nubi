"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { sendContactMessage } from "@/lib/nubi/api";

/* =========================================================
   CONTACT — version minimaliste (2026-11-05)
   Pas de photo, pas de cartes : un titre, les coordonnées en liste,
   un formulaire. Version précédente : `page.tsx.avant-minimaliste-05-11`.
========================================================= */

interface Form {
  name: string;
  telephone: string;
  email: string;
  message: string;
}

const VIDE: Form = { name: "", telephone: "", email: "", message: "" };
const CHAMP = "nubi-saisie w-full px-4 py-3";
const LIBELLE = "mb-2 block text-[13px] uppercase tracking-[0.2em] text-encre/60";
const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`;

const COORDONNEES = [
  { label: "Adresse", value: `${CONTACT.address.street}, ${CONTACT.address.district} · ${CONTACT.address.city}`, href: mapsHref, lien: "Itinéraire", court: "Itinéraire", newTab: true },
  { label: "Téléphone", value: CONTACT.phoneDisplay, href: `tel:${CONTACT.phoneDial}`, lien: "Appeler", court: CONTACT.phoneDisplay },
  { label: "WhatsApp", value: CONTACT.phoneDisplay, href: `https://wa.me/${CONTACT.whatsapp}`, lien: "Écrire", court: "WhatsApp", newTab: true },
  { label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, lien: "Écrire", court: CONTACT.email },
];

export default function ContactPage() {
  const [form, setForm] = useState<Form>(VIDE);
  const [erreur, setErreur] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (envoi) return;
    setErreur("");
    setEnvoi(true);
    try {
      await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.telephone.trim(),
        message: form.message.trim(),
      });
      setEnvoye(true);
      setForm(VIDE);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : "Impossible de contacter le serveur. Veuillez réessayer.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <main className="nubi-jour min-h-screen bg-blanc text-encre">
      {/* Compact et minimaliste (2026-11-05) : une colonne, tout tient sur un écran. */}
      <div className="mx-auto w-full max-w-2xl px-6 pb-20 pt-14 md:pb-24 md:pt-20">
        <p className="text-[13px] uppercase tracking-[0.3em] text-or">Contact</p>
        <h1 className="mt-3 font-revolve uppercase leading-[0.95] text-encre">
          Parlons <span className="text-or">ensemble.</span>
        </h1>
        <p className="mt-4 text-encre/70">Une question, une réservation, un événement : réponse sous 24 h.</p>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-y border-black/10 py-4 text-[13px] uppercase tracking-[0.15em]">
          {COORDONNEES.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                {...(c.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="text-encre transition-colors hover:text-or"
              >
                {c.court}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-encre/55">
          {HOURS.map((h) => `${h.days} ${h.time}`).join(" · ")}
        </p>

        {envoye ? (
          <div role="status" className="mt-10">
            <p className="text-encre">Merci, votre message est bien parti. Nous vous répondons sous 24 h.</p>
            <button
              type="button"
              onClick={() => setEnvoye(false)}
              className="mt-4 text-[13px] uppercase tracking-[0.2em] text-encre transition-colors hover:text-or"
            >
              Écrire un autre message
            </button>
          </div>
        ) : (
          <form onSubmit={envoyer} className="mt-10 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={LIBELLE}>Nom</label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Votre nom"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.currentTarget.value })}
                  required
                  className={CHAMP}
                />
              </div>
              <div>
                <label htmlFor="email" className={LIBELLE}>Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="vous@exemple.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.currentTarget.value })}
                  required
                  className={CHAMP}
                />
              </div>
            </div>
            <div>
              <label htmlFor="telephone" className={LIBELLE}>Téléphone</label>
              <div className="phone-field">
                <PhoneInput
                  defaultCountry="bj"
                  value={form.telephone}
                  onChange={(phone) => setForm({ ...form, telephone: phone })}
                  inputProps={{ id: "telephone", name: "telephone", autoComplete: "tel", required: true, placeholder: "01 90 00 00 00" }}
                />
              </div>
            </div>
            <div>
              <label htmlFor="message" className={LIBELLE}>Message</label>
              <textarea
                id="message"
                placeholder="Votre message…"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.currentTarget.value })}
                required
                rows={4}
                className={`${CHAMP} resize-none`}
              />
            </div>

            {erreur && (
              <p role="alert" className="text-[13px] text-or">
                {erreur}
              </p>
            )}

            <button
              type="submit"
              disabled={envoi}
              className="nubi-bouton inline-flex w-full items-center justify-center gap-3 px-7 py-3.5 text-[13px] uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {envoi ? "Envoi…" : "Envoyer"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
