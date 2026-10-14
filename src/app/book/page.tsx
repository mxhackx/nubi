"use client";

/* =========================================================
   RÉSERVER

   La réservation en ligne du NUBI écrit ses demandes en base et
   encaisse un acompte. Ce site, lui, n'a pas de backend : il ne
   fait donc pas semblant d'enregistrer quoi que ce soit. Il compose
   la demande, la relit, et l'ouvre sur WhatsApp — le canal que
   l'équipe surveille, le même que celui de la privatisation.

   Le parcours garde la structure de la version en ligne : date,
   espace, heure, convives, coordonnées. Au onzième convive, il
   bascule sur la privatisation, comme elle.
========================================================= */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import ReserveBand from "@/components/ReserveBand";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import { CONTACT } from "@/lib/content";
import {
  CHAMPS,
  ESPACES_RESERVATION,
  ERREURS,
  HEROS_RESERVATION,
  MAX_ONLINE_GUESTS,
  OCCASIONS,
  PRIVATISATION,
  SUCCES,
  lienMail,
  lienWhatsApp,
  messagePrivatisation,
  messageReservation,
} from "@/lib/reservation";

type Demande = {
  date: string;
  espace: string;
  heure: string;
  convives: number;
  nom: string;
  telephone: string;
  occasion: string;
  notes: string;
};

const VIDE: Demande = {
  date: "",
  espace: "",
  heure: "",
  convives: 2,
  nom: "",
  telephone: "",
  occasion: OCCASIONS[0],
  notes: "",
};

/** Date du jour, en heures fixes : une borne d'<input type="date"> ne
    se lit pas dans un autre fuseau que celui du formulaire. */
function aujourdhui() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function versDate(valeur: string) {
  return new Date(`${valeur}T12:00:00`);
}

function dateLisible(valeur: string) {
  if (!valeur) return "—";
  return versDate(valeur).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ReservePage() {
  const [demande, setDemande] = useState<Demande>(VIDE);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [envoyee, setEnvoyee] = useState(false);
  /* Le récapitulatif est la seule réponse du formulaire : c'est vers lui
     qu'on descend, sinon la confirmation resterait hors champ sur mobile. */
  const recap = useRef<HTMLDivElement | null>(null);

  const espace = ESPACES_RESERVATION.find((item) => item.slug === demande.espace);
  const grandGroupe = demande.convives > MAX_ONLINE_GUESTS;

  const message = useMemo(
    () =>
      messageReservation({
        ...demande,
        date: dateLisible(demande.date),
        espace: espace?.label ?? "—",
      }),
    [demande, espace]
  );

  const maj = <Key extends keyof Demande>(cle: Key, valeur: Demande[Key]) => {
    setDemande((actuelle) => ({ ...actuelle, [cle]: valeur }));
    setEnvoyee(false);
  };

  const verifier = () => {
    const issues: string[] = [];

    if (!demande.date) issues.push(ERREURS.date);
    else {
      const jour = versDate(demande.date);
      if (jour < versDate(aujourdhui())) issues.push(ERREURS.date);
      /* Le lundi, la maison est fermée : HOURS le dit, le formulaire le vérifie. */
      else if (jour.getDay() === 1) issues.push("Le NUBI est fermé le lundi — choisissez un autre jour.");
    }
    if (!espace?.reservable) issues.push(ERREURS.espace);
    if (!demande.heure) issues.push(ERREURS.heure);
    if (demande.nom.trim().length < 2) issues.push(ERREURS.nom);
    if (demande.telephone.replace(/\D/g, "").length < 8) issues.push(ERREURS.telephone);

    setErreurs(issues);
    return issues.length === 0;
  };

  const soumettre = (event: React.FormEvent) => {
    event.preventDefault();
    if (grandGroupe) return;
    const complete = verifier();
    setEnvoyee(complete);
    if (complete) {
      window.requestAnimationFrame(() =>
        recap.current?.scrollIntoView({ block: "start" })
      );
    }
  };

  const choixEspace = (slug: string) => {
    maj("espace", slug);
    maj("heure", "");
  };

  return (
    <Subpage>
      <SubpageHero
        breadcrumb="Réserver"
        eyebrow={HEROS_RESERVATION.eyebrow}
        title={HEROS_RESERVATION.title}
        lede={HEROS_RESERVATION.lede}
        image="/images/terrasse-canapes-tresses.webp"
        alt="Le salon de terrasse du NUBI"
        imagePosition="50% 88%"
      >
        <SpecularButton href="#demande" size="md">
          Composer une demande
        </SpecularButton>
        <SpecularButton
          href={`tel:${CONTACT.phoneDial}`}
          size="md"
          tone="line"
          accent="wine"
          textColor="#ffffff"
        >
          {CONTACT.phoneDisplay}
        </SpecularButton>
      </SubpageHero>

      <Section id="demande">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          {/* -----------------------------------------------------------
              La demande, dans l'ordre où la salle la lit
          ----------------------------------------------------------- */}
          <form onSubmit={soumettre} noValidate className="space-y-12">
            {/* Date */}
            <div>
              <p className="eyebrow">{CHAMPS.date}</p>
              <input
                type="date"
                className="field mt-4 max-w-xs"
                value={demande.date}
                min={aujourdhui()}
                onChange={(event) => maj("date", event.target.value)}
                aria-label="Date souhaitée"
              />
              <p className="mt-3 text-xs text-ink-soft">
                Ouvert du mardi au dimanche à partir de 18:00, et dès le midi sur la terrasse.
              </p>
            </div>

            {/* Espace */}
            <fieldset>
              <legend className="eyebrow">{CHAMPS.espace}</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {ESPACES_RESERVATION.map((option) => {
                  const actif = option.slug === demande.espace;

                  return (
                    <button
                      key={option.slug}
                      type="button"
                      onClick={() => choixEspace(option.slug)}
                      aria-pressed={actif}
                      className={`rounded-[var(--radius-card)] border p-4 text-left transition-[border-color,background-color] duration-300 ${
                        actif
                          ? "border-[var(--color-brand)] bg-surface-raised"
                          : "border-[var(--color-line)] hover:border-[var(--color-line-strong)]"
                      } ${option.reservable ? "" : "opacity-70"}`}
                    >
                      <span className="block text-[0.9375rem] font-medium">
                        {option.label}
                        {!option.reservable && (
                          <span className="ml-2 align-middle text-[0.625rem] uppercase tracking-[0.14em] text-wine">
                            Bientôt
                          </span>
                        )}
                      </span>
                      <span className="mt-1.5 block text-xs leading-relaxed text-ink-soft">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              {espace && !espace.reservable && (
                <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
                  {espace.note}{" "}
                  <a href={`mailto:${CONTACT.email}`} className="navlink">
                    Écrire à l’équipe
                  </a>
                  .
                </p>
              )}
            </fieldset>

            {/* Heure */}
            <fieldset disabled={!(espace?.reservable ?? false)}>
              <legend className="eyebrow">{CHAMPS.heure}</legend>
              {espace?.reservable ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {espace.slots.map((creneau) => {
                    const actif = creneau === demande.heure;

                    return (
                      <button
                        key={creneau}
                        type="button"
                        onClick={() => maj("heure", creneau)}
                        aria-pressed={actif}
                        className={`rounded-[var(--radius-control)] border px-3 py-1.5 text-sm tabular-nums transition-colors duration-300 ${
                          actif
                            ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-canvas"
                            : "border-[var(--color-line)] text-ink-soft hover:border-[var(--color-line-strong)] hover:text-ink"
                        }`}
                      >
                        {creneau}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-4 text-sm text-ink-soft">
                  Choisissez d’abord un espace ouvert.
                </p>
              )}
            </fieldset>

            {/* Convives */}
            <div>
              <p className="eyebrow">{CHAMPS.convives}</p>
              <div className="mt-4 flex items-center gap-5">
                <div className="flex items-center gap-4 rounded-[var(--radius-card)] border border-[var(--color-line)] bg-surface-raised px-3 py-2">
                  <button
                    type="button"
                    onClick={() => maj("convives", Math.max(1, demande.convives - 1))}
                    className="h-7 w-7 rounded-[var(--radius-control)] text-lg leading-none text-ink-soft transition-colors duration-300 hover:bg-[var(--color-canvas)] hover:text-ink"
                    aria-label="Retirer un couvert"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-[0.9375rem] tabular-nums">
                    {demande.convives}
                  </span>
                  <button
                    type="button"
                    onClick={() => maj("convives", demande.convives + 1)}
                    className="h-7 w-7 rounded-[var(--radius-control)] text-lg leading-none text-ink-soft transition-colors duration-300 hover:bg-[var(--color-canvas)] hover:text-ink"
                    aria-label="Ajouter un couvert"
                  >
                    +
                  </button>
                </div>
                <p className="text-sm text-ink-soft">
                  De 1 à {MAX_ONLINE_GUESTS} personnes en ligne.
                </p>
              </div>

              {/* Au onzième convive, on ne réserve plus une table : on privatise. */}
              {grandGroupe && (
                <div className="mt-6 max-w-xl rounded-[var(--radius-card)] border border-[var(--color-wine)] p-6">
                  <p className="eyebrow">{PRIVATISATION.hero.eyebrow}</p>
                  <h3 className="mt-3 text-[1.35rem]">{PRIVATISATION.hero.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {PRIVATISATION.hero.lede}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <SpecularButton
                      href={lienWhatsApp(
                        messagePrivatisation({
                          convives: `${demande.convives} personnes`,
                          date: dateLisible(demande.date),
                          cadre: espace?.label ?? "à définir",
                        })
                      )}
                      size="md"
                      accent="wine"
                    >
                      {PRIVATISATION.relais.whatsapp}
                    </SpecularButton>
                    <Link href="/privatisation" className="navlink text-sm font-medium text-ink">
                      {PRIVATISATION.relais.sectionPrivee}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Coordonnées */}
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs text-ink-soft">{CHAMPS.nom}</span>
                <input
                  className="field"
                  type="text"
                  value={demande.nom}
                  onChange={(event) => maj("nom", event.target.value)}
                  placeholder="Votre nom"
                  autoComplete="name"
                  maxLength={60}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs text-ink-soft">{CHAMPS.telephone}</span>
                <input
                  className="field"
                  value={demande.telephone}
                  onChange={(event) => maj("telephone", event.target.value)}
                  placeholder="01 90 00 00 00"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                />
                <span className="mt-1.5 block text-xs text-ink-soft">
                  C’est sur ce numéro que l’équipe vous rappelle.
                </span>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs text-ink-soft">{CHAMPS.occasion}</span>
                <select
                  className="field"
                  value={demande.occasion}
                  onChange={(event) => maj("occasion", event.target.value)}
                >
                  {OCCASIONS.map((occasion) => (
                    <option key={occasion} value={occasion}>
                      {occasion}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs text-ink-soft">{CHAMPS.notes}</span>
                <textarea
                  className="field min-h-24 resize-y"
                  value={demande.notes}
                  onChange={(event) => maj("notes", event.target.value)}
                  placeholder="Une demande particulière ?"
                  maxLength={400}
                />
              </label>
            </div>

            {/* L'erreur, où elle doit être lue : sous le formulaire, avant l'action. */}
            {erreurs.length > 0 && !envoyee && (
              <ul
                aria-live="polite"
                className="space-y-1.5 border-t border-[var(--color-line)] pt-5 text-sm text-wine-deep"
              >
                {erreurs.map((erreur) => (
                  <li key={erreur}>· {erreur}</li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-4 border-t border-[var(--color-line)] pt-7">
              <SpecularButton type="submit" size="lg" accent="wine">
                Vérifier ma réservation
              </SpecularButton>
              <p className="text-xs text-ink-soft">Aucun acompte, aucun compte à créer.</p>
            </div>
          </form>

          {/* -----------------------------------------------------------
              Le récapitulatif : il suit la demande, ligne par ligne
          ----------------------------------------------------------- */}
          <div id="recap" ref={recap} className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[var(--radius-card)] border border-[var(--color-line)] bg-surface-raised p-7 shadow-[var(--shadow-card)]">
              <p className="eyebrow">Récapitulatif</p>
              <h2 className="mt-3 text-[1.5rem]">Votre réservation</h2>

              {envoyee ? (
                <div className="mt-6">
                  <p className="text-[0.9375rem] font-medium">{SUCCES.titre}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{SUCCES.lede}</p>

                  <pre className="mt-5 overflow-x-auto whitespace-pre-wrap rounded-[var(--radius-control)] border border-[var(--color-line)] bg-[var(--color-canvas)] p-4 font-[family-name:var(--font-sans)] text-[0.8125rem] leading-relaxed">
                    {message}
                  </pre>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <SpecularButton href={lienWhatsApp(message)} size="md">
                      {SUCCES.whatsapp}
                    </SpecularButton>
                    <SpecularButton href={`tel:${CONTACT.phoneDial}`} size="md" tone="line">
                      {SUCCES.appel}
                    </SpecularButton>
                    <a href={lienMail(message)} className="navlink text-sm font-medium text-ink">
                      {SUCCES.ecrire}
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEnvoyee(false)}
                    className="navlink mt-5 block text-sm"
                  >
                    {SUCCES.modifier}
                  </button>
                </div>
              ) : (
                <>
                  <dl className="mt-6 space-y-3 text-sm">
                    {(
                      [
                        [CHAMPS.date, dateLisible(demande.date)],
                        [CHAMPS.espace, espace?.label ?? "—"],
                        [CHAMPS.heure, demande.heure || "—"],
                        [CHAMPS.convives, `${demande.convives} ${demande.convives > 1 ? "personnes" : "personne"}`],
                        ["À qui", demande.nom.trim() || "—"],
                        ["Téléphone", demande.telephone.trim() || "—"],
                      ] as const
                    ).map(([label, valeur]) => (
                      <div
                        key={label}
                        className="flex justify-between gap-6 border-b border-[var(--color-line)] pb-3 last:border-b-0"
                      >
                        <dt className="text-ink-soft">{label}</dt>
                        <dd className="min-w-0 text-right capitalize">{valeur}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mt-6 text-xs leading-relaxed text-ink-soft">{SUCCES.note}</p>
                </>
              )}
            </div>

            {/* Ce que la demande déclenche, dans l'ordre. */}
            <ol className="mt-8">
              {[
                {
                  title: "Vous envoyez la demande",
                  text: "Elle arrive sur le WhatsApp de la maison, écrite telle que vous l’avez relue.",
                },
                {
                  title: "L’équipe vous rappelle",
                  text: "Du mardi au dimanche, sur le numéro indiqué. Aucun compte, aucun mot de passe.",
                },
                {
                  title: "La date est gardée",
                  text: "Jusqu’à votre accord. Rien n’est débité en ligne.",
                },
              ].map((etape, index) => (
                <Reveal as="li" key={etape.title} delay={index * 90}>
                  <div className="flex gap-5 border-t border-[var(--color-line)] py-5">
                    <span className="eyebrow w-6 shrink-0 pt-1 text-[0.625rem]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[1.0625rem]">{etape.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{etape.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* Les horaires et l'adresse, rappelés là où la question se pose. */}
      <Section
        heading={
          <SectionHeading
            eyebrow="Bon à savoir"
            title="Avant de réserver."
            lede="Les tables partent vite le week-end, surtout celles de la terrasse à l’heure du sunset."
          />
        }
        aside={
          <>
            <Link href="/about" className="navlink block font-medium text-ink">
              Découvrir les trois espaces
            </Link>
            <Link href="/carte" className="navlink mt-3 block font-medium text-ink">
              Voir la carte avant de choisir
            </Link>
          </>
        }
      >
        <ul className="grid gap-x-16 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "L’accès reste libre",
              text: "Réserver, c’est garder une table. Sans réservation, on vous asseoit selon la place prise.",
            },
            {
              title: "Dix couverts, pas un de plus",
              text: "Au-delà, ce n’est plus une table mais le lieu entier : la privatisation s’ouvre à la onzième personne.",
            },
            {
              title: "Le lundi, maison close",
              text: "Fermé le lundi. Le vendredi et le samedi, la musique tient jusqu’à trois heures.",
            },
          ].map((point, index) => (
            <Reveal as="li" key={point.title} delay={index * 90}>
              <h3 className="text-[1.15rem]">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{point.text}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <ReserveBand
        title="Vous serez plus de dix ?"
        lede="Le lieu se privatise entier : la terrasse, la table ou la boîte. Rien n’est enregistré ici, aucun acompte demandé."
        primary={{ label: "Privatiser le lieu", href: "/privatisation" }}
        secondary={{ label: "Découvrir NUBI", href: "/about" }}
      />
    </Subpage>
  );
}
