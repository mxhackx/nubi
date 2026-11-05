"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { sendContactMessage } from "@/lib/nubi/api";

/* =========================================================
   CONTACT — simple, sans photo (2026-11-05)
   Un accueil et les coordonnées à gauche, le formulaire dans un cadre à
   droite. Versions précédentes : `page.tsx.avant-minimaliste-05-11`,
   `page.tsx.avant-adouci-05-11`.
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
  { label: "Adresse", value: `${CONTACT.address.street}, ${CONTACT.address.district} · ${CONTACT.address.city}`, href: mapsHref, lien: "Itinéraire", newTab: true },
  { label: "Téléphone", value: CONTACT.phoneDisplay, href: `tel:${CONTACT.phoneDial}`, lien: "Appeler" },
  { label: "WhatsApp", value: CONTACT.phoneDisplay, href: `https://wa.me/${CONTACT.whatsapp}`, lien: "Écrire", newTab: true },
  { label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, lien: "Écrire" },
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
      {/* ADOUCIE LE 2026-11-05 — « la page de contact est simple mais c'est
          brusque ». Le titre commençait à 56 px du haut, sous un bandeau fixe
          de 88 : il arrivait collé au chrome, puis une rangée de liens en
          capitales et le formulaire s'enchaînaient sans respirer. La page
          reste sans photo, mais elle prend la réserve du bandeau, s'ouvre en
          deux colonnes, détaille les coordonnées et se pose en fondu.
          Version précédente : `page.tsx.avant-adouci-05-11`. */}
      <div className="mx-auto grid w-full max-w-[1200px] gap-14 px-6 pb-24 pt-[152px] md:px-12 md:pb-32 md:pt-[184px] lg:grid-cols-12 lg:gap-20">
        <div className="nubi-douceur lg:col-span-5">
          <p className="text-[13px] uppercase tracking-[0.3em] text-or">Contact</p>
          <h1 className="mt-4 font-revolve uppercase leading-[0.95] text-encre">
            Parlons <span className="text-or">ensemble.</span>
          </h1>
          <p className="mt-6 max-w-md leading-8 text-encre/70">
            Une table à réserver, une soirée à préparer ou simplement une question : écrivez-nous,
            appelez-nous, ou passez nous voir à Togbin. L&apos;équipe vous répond sous 24 h.
          </p>

          <ul className="mt-12 border-t border-black/10">
            {COORDONNEES.map((c) => (
              <li key={c.label} className="border-b border-black/10">
                <a
                  href={c.href}
                  {...(c.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center justify-between gap-6 py-5"
                >
                  <span className="min-w-0">
                    <span className="block text-[12px] uppercase tracking-[0.2em] text-encre/55">{c.label}</span>
                    <span className="mt-1 block break-words text-encre transition-colors group-hover:text-or">
                      {c.value}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-[12px] uppercase tracking-[0.2em] text-encre/60 transition-colors group-hover:text-or">
                    {c.lien}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <p className="text-[12px] uppercase tracking-[0.2em] text-encre/55">Horaires</p>
            <dl className="mt-4 space-y-2 text-sm">
              {HOURS.map((h) => (
                <div key={h.days} className="flex justify-between gap-6">
                  <dt className="text-encre/70">{h.days}</dt>
                  <dd className="tabular-nums text-encre">{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="nubi-douceur nubi-douceur-2 lg:col-span-7">
          <div className="border border-black/10 p-6 md:p-10">
            {envoye ? (
              <div role="status" className="py-10 text-center">
                <p className="text-[13px] uppercase tracking-[0.3em] text-or">Message reçu</p>
                <p className="mx-auto mt-5 max-w-sm leading-8 text-encre">
                  Merci de nous avoir écrit. L&apos;équipe NUBI revient vers vous sous 24 h, par
                  téléphone ou par email.
                </p>
                <button
                  type="button"
                  onClick={() => setEnvoye(false)}
                  className="mt-8 text-[13px] uppercase tracking-[0.2em] text-encre transition-colors hover:text-or"
                >
                  Écrire un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={envoyer} className="space-y-6">
                <div>
                  <p className="text-[13px] uppercase tracking-[0.3em] text-or">Écrivez-nous</p>
                  <p className="mt-3 text-sm leading-7 text-encre/60">
                    Quelques mots suffisent, nous vous recontactons.
                  </p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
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
                    rows={5}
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
        </div>
      </div>
    </main>
  );
}
