"use client";

import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { PageHero } from "../components/nubi-ui";
import { CONTACT, NOMS_DES_JOURS, SEMAINE } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { sendContactMessage } from "@/lib/nubi/api";

/* =========================================================
   CONTACT (2026-11-05)
   Un fronton court sur la façade de nuit, puis deux colonnes : à gauche
   les trois façons de nous joindre et le bloc « Nous trouver » (adresse,
   itinéraire, horaires du jour en avant), à droite le formulaire.
========================================================= */

interface Form {
  name: string;
  telephone: string;
  email: string;
  message: string;
}

const VIDE: Form = { name: "", telephone: "", email: "", message: "" };
const CHAMP = "nubi-saisie w-full px-4 py-3";
const LIBELLE = "mb-2 block text-[13px] uppercase tracking-[0.2em] text-encre/70";
const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`;

const CANAUX = [
  { label: "Appeler", detail: "La réponse la plus rapide", value: CONTACT.phoneDisplay, href: `tel:${CONTACT.phoneDial}`, icon: Phone },
  { label: "WhatsApp", detail: "Un message, une photo, une question", value: CONTACT.phoneDisplay, href: `https://wa.me/${CONTACT.whatsapp}`, icon: MessageCircle, newTab: true },
  { label: "Email", detail: "Pour les demandes détaillées", value: CONTACT.email, href: `mailto:${CONTACT.email}`, icon: Mail },
];

/* Lundi en dernier, comme sur la carte des horaires. */
const ORDRE_DE_LA_SEMAINE = [2, 3, 4, 5, 6, 0, 1];

/* Le jour à Cotonou, lu après l'hydratation (le serveur ne le connaît pas). */
const JOUR_A_COTONOU = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Porto-Novo", weekday: "short" });
const JOURS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const lireLeJour = () => JOURS_EN.indexOf(JOUR_A_COTONOU.format(Date.now()));
const sAbonner = () => () => {};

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

  const aujourdhui = useSyncExternalStore(sAbonner, lireLeJour, () => -1);

  return (
    <main className="nubi-jour min-h-screen bg-blanc text-encre">
      <PageHero
        compact
        image={NUBI_IMAGES.facadeNuitLarge}
        alt="La façade du NUBI la nuit, l'enseigne violette allumée au-dessus du bar"
        eyebrow="Contact"
        title="Parlons"
        accent="ensemble."
        lead="Une table à réserver, une soirée à préparer ou simplement une question : l'équipe vous répond sous 24 h."
      />

      <div className="mx-auto grid w-full max-w-[1200px] gap-14 px-6 py-20 md:px-12 md:py-28 lg:grid-cols-12 lg:gap-16">
        <div className="nubi-douceur space-y-12 lg:col-span-5">
          <section>
            <p className="text-[13px] uppercase tracking-[0.3em] text-or">Nous joindre</p>
            <h2 className="mt-3 font-titre uppercase leading-[0.95] text-encre">
              Comme vous <span className="text-or">préférez.</span>
            </h2>

            <ul className="mt-8 space-y-3">
              {CANAUX.map(({ label, detail, value, href, icon: Icone, newTab }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-5 border border-black/10 p-5 transition-colors hover:border-black/30"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-black/10 text-encre transition-colors group-hover:border-transparent group-hover:bg-[var(--nubi-plaque)] group-hover:text-white">
                      <Icone className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] uppercase tracking-[0.2em] text-encre/70">{label}</span>
                      <span className="mt-1 block break-words text-encre">{value}</span>
                      <span className="mt-0.5 block text-[13px] text-encre/70">{detail}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-encre/40 transition-transform group-hover:translate-x-1 group-hover:text-encre" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-black/10 pt-10">
            <p className="text-[13px] uppercase tracking-[0.3em] text-or">Nous trouver</p>
            <div className="mt-5 flex items-start gap-4">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-encre" />
              <div>
                <p className="text-encre">{CONTACT.address.street}</p>
                <p className="text-encre/70">
                  {CONTACT.address.district} · {CONTACT.address.city}
                </p>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-3 inline-flex items-center gap-2 text-[13px] uppercase tracking-[0.2em] text-encre transition-colors hover:text-or"
                >
                  Itinéraire
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </div>

            <dl className="mt-8 border-t border-black/10 text-sm">
              {ORDRE_DE_LA_SEMAINE.map((jour) => {
                const h = SEMAINE[jour];
                const estAujourdhui = jour === aujourdhui;
                return (
                  <div
                    key={jour}
                    className={`flex justify-between gap-6 border-b border-black/10 px-3 py-2.5 ${estAujourdhui ? "bg-black/[0.04] font-medium" : ""}`}
                  >
                    <dt className={estAujourdhui ? "text-encre" : "text-encre/70"}>
                      {NOMS_DES_JOURS[jour]}
                      {estAujourdhui ? <span className="ml-2 text-[11px] uppercase tracking-[0.2em] text-or">Aujourd&apos;hui</span> : null}
                    </dt>
                    <dd className={`tabular-nums ${h ? "text-encre" : "text-encre/70"}`}>
                      {h ? `${h.ouvre} — ${h.ferme}` : "Fermé"}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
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
                  <p className="mt-3 text-sm leading-7 text-encre/70">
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
