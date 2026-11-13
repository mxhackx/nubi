"use client";

import { ArrowRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { CONTACT } from "@/lib/nubi/brand";
import { sendContactMessage } from "@/lib/nubi/api";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { PageHero } from "../components/nubi-ui";

/* =========================================================
   CONTACT
   Un fronton comme les autres pages, puis les coordonnées et le
   formulaire côte à côte sur le fond clair de la maison.
========================================================= */

interface Form {
  name: string;
  telephone: string;
  email: string;
  message: string;
}

const VIDE: Form = { name: "", telephone: "", email: "", message: "" };
const CHAMP = "nubi-saisie w-full px-4 py-3.5";
const LIBELLE = "mb-2 block text-[12px] uppercase tracking-[0.2em] text-encre/70";
const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`;
const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(CONTACT.mapsQuery)}&output=embed`;

/* Les filets de saisie de la maison sont tenus à 26 % de l'accent, ce qui
   les efface sur la carte blanche du formulaire. Ici ils montent à 45 % au
   repos et 70 % sous la main — sans peindre les champs (loi du 2026-10-18 :
   une saisie se reconnaît à son filet). Les deux variables sont lues par
   `.nubi-saisie` comme par `.phone-field`, un seul réglage suffit donc. */
const FILETS = {
  "--nubi-filet-saisie": "45%",
  "--nubi-filet-survol": "70%",
} as CSSProperties;

const COORDONNEES = [
  { label: "Adresse", value: `${CONTACT.address.street}, ${CONTACT.address.district} · ${CONTACT.address.city}`, href: mapsHref, lien: "Itinéraire", newTab: true },
  { label: "WhatsApp", value: CONTACT.phoneDisplay, href: `https://wa.me/${CONTACT.whatsapp}`, lien: "Écrire", newTab: true },
  { label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, lien: "Écrire" },
  { label: "Instagram", value: "@nubi.cotonou", href: CONTACT.instagram, lien: "Suivre", newTab: true },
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
      {/* LE FRONTON — 2026-11-10 : la page s'ouvre comme les autres sur la
          photographie de l'entrée du lieu (« passez nous voir »), le titre
          centré dessus et les deux gestes du contact dans le même cadre :
          écrire, ou venir. Le chrome se fond dans la photo (`/contact` est
          entré dans `PORTEES_SUR_FRONTON`) ; la mesure de nuit qui l'y
          autorise est celle de `chrome.ts`, tenue à 0,001 sur ses trois
          zones de lecture. La page perd sa réserve haute (`pt-[152px]`) :
          c'est le fronton qui occupe désormais le dessus. */}
      <PageHero
        image={NUBI_IMAGES.entreeSoiree}
        alt="L'entrée du NUBI à la nuit tombée, ouverte sur la rue"
        eyebrow="Contact"
        title="Parlons"
        accent="ensemble."
        lead="Une table à réserver, une soirée à préparer ou simplement une question : écrivez-nous, ou passez nous voir à Togbin. L'équipe vous répond sous 24 h."
        cta="Nous écrire"
        ctaHref="#formulaire"
        cta2="Itinéraire"
        cta2Href={mapsHref}
        cta2NewTab
        texte="haut"
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:block">{CONTACT.phoneDisplay}</span>
          </>
        }
      />

      <div className="mx-auto grid w-full max-w-[1200px] gap-14 px-6 py-20 md:px-12 md:py-28 lg:grid-cols-12 lg:gap-20">
        <div className="nubi-douceur lg:col-span-5">
          <p className="text-[13px] uppercase tracking-[0.3em] text-or">Nous joindre</p>
          <h2 className="mt-4 font-revolve uppercase leading-[0.95] text-encre">
            Choisissez <span className="text-or">votre porte.</span>
          </h2>
          <p className="mt-6 max-w-md leading-8 text-encre/70">
            De vive voix, sur WhatsApp ou par email : votre message arrive à l&apos;équipe, qui
            repart vers vous sur le même canal.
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
        </div>

        <div id="formulaire" className="nubi-douceur nubi-douceur-2 scroll-mt-24 lg:col-span-7">
          <div
            className="border border-black/10 bg-white p-6 shadow-[0_28px_70px_-50px_rgb(10_8_16/0.45)] md:p-10"
            style={FILETS}
          >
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

        {/* LA CARTE — sous les deux colonnes : le formulaire et le bloc de
            texte qui l'accompagne finissent ensemble, et l'adresse se lit en
            situation sur toute la largeur. Le pied de la carte garde la porte
            « Itinéraire ». */}
        <div className="overflow-hidden border border-black/10 bg-white lg:col-span-12">
          <iframe
            title="Le NUBI sur Google Maps"
            src={mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="block h-[300px] w-full border-0 md:h-[380px]"
          />
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-6 border-t border-black/10 px-5 py-4"
          >
            <span className="min-w-0">
              <span className="block text-[12px] uppercase tracking-[0.2em] text-encre/55">Adresse</span>
              <span className="mt-1 block break-words text-encre transition-colors group-hover:text-or">
                {CONTACT.address.full}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-[12px] uppercase tracking-[0.2em] text-encre/60 transition-colors group-hover:text-or">
              Itinéraire
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </div>
      </div>
    </main>
  );
}
