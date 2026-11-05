"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  MapPinned,
  MoonStar,
  Phone,
  PartyPopper,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { Cta, Display, Eyebrow } from "./nubi-ui";
import { CONTACT } from "@/lib/nubi/brand";
import { MAX_ONLINE_GUESTS } from "@/lib/nubi/reservation";

/* =========================================================
   LE PARCOURS PRIVATISATION — la seconde piste de `/book`

   La page de réservation garde un seul parcours en vue : réserver une
   table. Celui-ci ne s'ouvre que sur demande — le lien du fronton, la
   carte « Soirée privée » du récapitulatif, le passage au-delà de
   `MAX_ONLINE_GUESTS` couverts, ou l'adresse `/book?parcours=privatisation`
   que portent le bandeau et les anciennes adresses `/privatisation`.

   Il suit la grammaire de la réservation (titre d'étape, carte bordée,
   récapitulatif à droite) mais ne réserve rien : il compose une demande
   et la confie à l'équipe par WhatsApp ou par téléphone. Rien n'est
   enregistré ici et aucun acompte n'est demandé en ligne.
========================================================= */

const ESPACES = [
  { id: "terrasse", label: "Les terrasses", note: "En plein air, face à l'eau", icon: Building2, privatisable: true },
  /* Le restaurant gastronomique se montre mais ne se privatise pas
     (2026-11-05) : il reste ouvert à la réservation classique. */
  { id: "salle", label: "Le restaurant gastronomique", note: "Sur réservation classique uniquement", icon: UtensilsCrossed, privatisable: false },
  { id: "boite", label: "La boîte de nuit", note: "La piste et le bar", icon: MoonStar, privatisable: true },
  { id: "lieu", label: "Le lieu entier", note: "Les terrasses et la boîte, rien que pour vous", icon: MapPinned, privatisable: true },
] as const;

const JAUGES = ["11 à 20", "21 à 50", "51 à 100", "Plus de 100"];

const OCCASIONS = [
  "Anniversaire",
  "Mariage",
  "Lancement",
  "Dîner d'entreprise",
  "Soirée privée",
  "Autre",
];

const ETAPES = [
  { id: 1, label: "Espace" },
  { id: 2, label: "Date" },
  { id: 3, label: "Soirée" },
  { id: 4, label: "Envoi" },
] as const;

type Etape = 1 | 2 | 3 | 4;

const champ = "nubi-saisie w-full px-4 py-3.5 text-sm";
const etiquette = "mb-3 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60";

function TitreEtape({ numero, titre, sous }: { numero: string; titre: string; sous?: string }) {
  return (
    <div className="mb-10">
      <Eyebrow>{numero}</Eyebrow>
      <Display className="mt-5 text-[min(clamp(2.2rem,5vw,3.4rem),var(--nubi-plainte))]">{titre}</Display>
      {sous && <p className="mt-4 max-w-xl text-sm leading-7 text-ivoire/60">{sous}</p>}
    </div>
  );
}

function Choix({
  actif,
  onClick,
  children,
}: {
  actif: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={actif}
      onClick={onClick}
      className={`border px-4 py-3 text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ${
        actif
          ? "border-or bg-or text-blanc"
          : "border-ivoire/15 text-ivoire/70 hover:border-or/60 hover:text-ivoire"
      }`}
    >
      {children}
    </button>
  );
}

export function ParcoursPrivatisation({
  dateInitiale = "",
  onRetour,
}: {
  /* La date déjà choisie dans la réservation, au format AAAA-MM-JJ. */
  dateInitiale?: string;
  onRetour: () => void;
}) {
  const [etape, setEtape] = useState<Etape>(1);
  const [espace, setEspace] = useState<(typeof ESPACES)[number]["id"] | null>(null);
  const [date, setDate] = useState(dateInitiale);
  const [flexible, setFlexible] = useState(false);
  const [jauge, setJauge] = useState("");
  const [occasion, setOccasion] = useState("");
  const [souhaits, setSouhaits] = useState("");
  const [nom, setNom] = useState("");

  const espaceChoisi = ESPACES.find((item) => item.id === espace);
  const dateLisible = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  const quand = flexible ? `${dateLisible || "date à définir"} (date flexible)` : dateLisible;

  const message = [
    `Bonjour NUBI, je souhaite privatiser ${espaceChoisi?.label.toLowerCase() ?? "le lieu"}.`,
    quand && `Date : ${quand}.`,
    jauge && `Convives : ${jauge}.`,
    occasion && `Occasion : ${occasion}.`,
    souhaits.trim() && `Souhaits : ${souhaits.trim()}`,
    nom.trim() && `${nom.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappHref = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
  const mailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    "Demande de privatisation"
  )}&body=${encodeURIComponent(message)}`;

  const peutContinuer =
    (etape === 1 && espace !== null) ||
    (etape === 2 && (date !== "" || flexible)) ||
    (etape === 3 && jauge !== "") ||
    etape === 4;

  const aujourdhui = new Date().toISOString().slice(0, 10);

  return (
    <>
      {/* LES ÉTAPES DU PARCOURS */}
      <section>
        <div className="nubi-shell py-7">
          <div className="flex items-center justify-between">
            {ETAPES.map((item, index) => {
              const fait = etape > item.id;
              const courant = etape === item.id;

              return (
                <div key={item.id} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={[
                        "flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-medium transition-colors duration-500",
                        etape >= item.id
                          ? "border-encre/40 bg-encre/15 text-encre"
                          : "border-encre/10 bg-perle text-encre/60",
                        courant ? "ring-4 ring-or/10" : "",
                      ].join(" ")}
                    >
                      {fait ? <Check className="h-3.5 w-3.5" /> : item.id}
                    </div>
                    <span className="mt-2 hidden text-[8px] uppercase tracking-[0.15em] text-ivoire/70 sm:block">
                      {item.label}
                    </span>
                  </div>
                  {index < ETAPES.length - 1 && (
                    <div
                      className={`mx-2 h-px flex-1 transition-colors duration-500 ${
                        fait ? "bg-or" : "bg-ivoire/10"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="nubi-shell py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <section>
            {etape === 1 && (
              <div>
                <TitreEtape
                  numero="Étape 01"
                  titre="Quel espace vous tente ?"
                  sous={`Au-delà de ${MAX_ONLINE_GUESTS} convives, NUBI s'ouvre en exclusivité : un espace, ou le lieu entier.`}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  {ESPACES.map((item) => {
                    const Icone = item.icon;
                    const actif = espace === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={actif}
                        disabled={!item.privatisable}
                        onClick={() => setEspace(item.id)}
                        className={`flex items-start gap-4 border bg-blanc p-6 text-left transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-45 ${
                          actif ? "border-or" : "border-ivoire/15 enabled:hover:border-or/60"
                        }`}
                      >
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center border ${
                            actif ? "border-or text-or" : "border-ivoire/15 text-metal"
                          }`}
                        >
                          <Icone className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block font-revolve text-xl leading-tight text-ivoire">
                            {item.label}
                          </span>
                          <span className="mt-1 block text-xs leading-6 text-ivoire/60">
                            {item.note}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {etape === 2 && (
              <div>
                <TitreEtape
                  numero="Étape 02"
                  titre="Pour quel soir ?"
                  sous="Une date précise, ou une période si vous n'êtes pas encore fixé : l'équipe vous dira ce qui est libre."
                />
                <div className="max-w-md border border-ivoire/15 bg-blanc p-6 md:p-8">
                  <label className={etiquette} htmlFor="privatisation-date">
                    Date souhaitée
                  </label>
                  <input
                    id="privatisation-date"
                    type="date"
                    min={aujourdhui}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className={champ}
                  />
                  <label className="mt-6 flex cursor-pointer items-center gap-3 text-sm text-ivoire/70">
                    <input
                      type="checkbox"
                      checked={flexible}
                      onChange={(event) => setFlexible(event.target.checked)}
                      className="h-4 w-4 accent-[var(--nubi-violet)]"
                    />
                    Ma date est flexible
                  </label>
                </div>
              </div>
            )}

            {etape === 3 && (
              <div>
                <TitreEtape
                  numero="Étape 03"
                  titre="Votre soirée"
                  sous="Le nombre de convives et l'occasion suffisent pour une première proposition."
                />
                <div className="space-y-8 border border-ivoire/15 bg-blanc p-6 md:p-8">
                  <fieldset>
                    <legend className={etiquette}>Nombre de convives</legend>
                    <div className="flex flex-wrap gap-3">
                      {JAUGES.map((item) => (
                        <Choix key={item} actif={jauge === item} onClick={() => setJauge(item)}>
                          {item}
                        </Choix>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className={etiquette}>Occasion</legend>
                    <div className="flex flex-wrap gap-3">
                      {OCCASIONS.map((item) => (
                        <Choix
                          key={item}
                          actif={occasion === item}
                          onClick={() => setOccasion(occasion === item ? "" : item)}
                        >
                          {item}
                        </Choix>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <label className={etiquette} htmlFor="privatisation-souhaits">
                      Vos souhaits (facultatif)
                    </label>
                    <textarea
                      id="privatisation-souhaits"
                      rows={4}
                      value={souhaits}
                      onChange={(event) => setSouhaits(event.target.value)}
                      placeholder="Horaires, menu, musique, décoration…"
                      className={`${champ} resize-none leading-7`}
                    />
                  </div>
                </div>
              </div>
            )}

            {etape === 4 && (
              <div>
                <TitreEtape
                  numero="Étape 04"
                  titre="Envoyez votre demande"
                  sous="Votre demande est déjà rédigée : il ne reste qu'à l'envoyer. L'équipe vous répond du mardi au dimanche avec une proposition."
                />
                <div className="max-w-2xl border border-ivoire/15 bg-blanc p-6 md:p-8">
                  <label className={etiquette} htmlFor="privatisation-nom">
                    Votre nom (facultatif)
                  </label>
                  <input
                    id="privatisation-nom"
                    value={nom}
                    onChange={(event) => setNom(event.target.value)}
                    placeholder="Votre nom ou celui de votre structure"
                    className={champ}
                  />

                  <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                    Votre message
                  </p>
                  <p className="mt-3 whitespace-pre-line border-l-2 border-or/40 pl-4 text-sm leading-7 text-ivoire/80">
                    {message}
                  </p>

                  <div className="mt-8 space-y-3">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nubi-bouton group inline-flex w-full items-center justify-center gap-4 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em]"
                    >
                      <Phone className="h-4 w-4" />
                      Envoyer sur WhatsApp
                      <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                    </a>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Cta className="w-full" href={`tel:${CONTACT.phoneDial}`} variant="outline">
                        Appeler NUBI
                      </Cta>
                      <Cta className="w-full" href={mailHref} variant="outline">
                        Envoyer par email
                      </Cta>
                    </div>
                  </div>

                  <p className="mt-6 text-[10px] leading-6 text-ivoire/60">
                    Rien n&apos;est enregistré ici et aucun acompte n&apos;est
                    demandé en ligne : le format, les horaires et le budget se
                    conviennent avec l&apos;équipe.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-5">
              {etape < 4 && (
                <button
                  type="button"
                  disabled={!peutContinuer}
                  onClick={() => setEtape((valeur) => (valeur + 1) as Etape)}
                  className="nubi-bouton group flex items-center justify-center gap-3 px-8 py-4 text-[9px] uppercase tracking-[0.18em] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continuer
                  <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                </button>
              )}

              {etape > 1 && (
                <button
                  type="button"
                  onClick={() => setEtape((valeur) => (valeur - 1) as Etape)}
                  className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-ivoire/60 transition-colors hover:text-or"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Étape précédente
                </button>
              )}

              <button
                type="button"
                onClick={onRetour}
                className="border-b border-ivoire/20 pb-2 text-[9px] uppercase tracking-[0.22em] text-ivoire/60 transition-colors duration-500 hover:border-or hover:text-or"
              >
                Revenir à la réservation d&apos;une table
              </button>
            </div>
          </section>

          {/* LE RÉCAPITULATIF DE LA DEMANDE */}
          <aside>
            <div className="sticky top-8 border border-ivoire/15 bg-white">
              <div className="border-b border-ivoire/10 px-6 py-5">
                <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                  Votre demande
                </p>
                <p className="mt-1 font-revolve text-lg leading-none text-or">
                  Privatisation
                </p>
              </div>
              <div className="divide-y divide-ivoire/5">
                {[
                  { icone: Building2, label: "Espace", valeur: espaceChoisi?.label },
                  { icone: CalendarDays, label: "Date", valeur: quand },
                  { icone: Users, label: "Convives", valeur: jauge },
                  { icone: PartyPopper, label: "Occasion", valeur: occasion },
                ].map(({ icone: Icone, label, valeur }) => (
                  <div key={label} className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Icone className="mt-0.5 h-4 w-4 text-metal/70" />
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          {label}
                        </p>
                        <p className="mt-1 text-xs text-ivoire/80">
                          {valeur || "À préciser"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="bg-ivoire/5 px-6 py-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                      Acompte
                    </span>
                    <span className="text-sm text-ivoire">À convenir</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
