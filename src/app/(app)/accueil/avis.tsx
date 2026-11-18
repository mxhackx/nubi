"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { fetchReviews, sendReviewMessage, type ApiReview } from "@/lib/nubi/api";
import { Photo } from "@/components/photo";
import { PAGE, BANDE, EnTete, Apparition } from "./commun";

/* ---------- 4. La galerie ---------- */

type Tuile = { src: string; alt: string; position?: string };

const TUILES: Tuile[] = [
  { src: NUBI_IMAGES.nuitPisteFoule, alt: "La piste du NUBI en pleine soirée" },
  { src: NUBI_IMAGES.soireeBarHote, alt: "Une invitée verre à la main sous le néon du NUBI", position: "50% 35%" },
  { src: NUBI_IMAGES.tableCoupleEclate, alt: "Un couple éclate de rire devant un cocktail" },
  { src: NUBI_IMAGES.nuitTableConvives, alt: "Deux amies partagent leurs assiettes en terrasse", position: "50% 40%" },
  { src: NUBI_IMAGES.nuitDuoSurPiste, alt: "Un couple danse sur la piste" },
  { src: NUBI_IMAGES.tableToastsPergola, alt: "Un toast entre amis autour d'une pizza", position: "50% 40%" },
  { src: NUBI_IMAGES.tableRobeNoireCocktail, alt: "Une invitée savoure son cocktail" },
  { src: NUBI_IMAGES.terrassePizzaWeekend3, alt: "Deux amies rient à table" },
  { src: NUBI_IMAGES.tablePartageTroisAges, alt: "Trois amies autour des plats à partager", position: "50% 35%" },
];

export function LaGalerie() {
  return (
    <section aria-label="Galerie" className={BANDE}>
      <div className={PAGE}>
        <EnTete
          etiquette="Galerie"
          titre="Et si c'était"
          accent="vous, ce soir ?"
          texte="Des rires, des verres levés, une piste qui ne se vide pas. Il ne manque que votre place."
          lien={{ href: "/galerie", label: "Toute la galerie" }}
        />
      </div>
      <div className="nubi-defile-zone overflow-x-auto motion-reduce:overflow-x-scroll md:overflow-hidden">
        <ul className="nubi-defile flex w-max">
          {[...TUILES, ...TUILES].map((t, k) => (
            <li
              key={k}
              aria-hidden={k >= TUILES.length}
              className="group h-[340px] w-[260px] shrink-0 overflow-hidden sm:h-[430px] sm:w-[330px] md:h-[570px] md:w-[430px]"
            >
              <Link href="/galerie" tabIndex={k >= TUILES.length ? -1 : 0} className="relative block h-full w-full">
                <Photo
                  src={t.src}
                  alt={t.alt}
                  style={{ objectPosition: t.position }}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 5. Les avis ---------- */

type Avis = { id: string; texte: string; auteur: string; lieu: string; note: number };

const versAvis = (r: ApiReview): Avis => ({
  id: r.id,
  texte: r.content,
  auteur: r.name,
  lieu: r.space?.name ?? "",
  note: Math.min(5, Math.max(1, Math.round(r.rating ?? 5))),
});

function Etoiles({ note, className = "h-4 w-4" }: { note: number; className?: string }) {
  return (
    <span className="flex gap-1 text-or" aria-label={`${note} sur 5`}>
      {[1, 2, 3, 4, 5].map((v) => (
        <Star key={v} aria-hidden="true" className={className} fill={v <= note ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

export function LesAvis() {
  const [avis, setAvis] = useState<Avis[] | null>(null);
  const [rang, setRang] = useState(0);
  const [pause, setPause] = useState(false);

  useEffect(() => {
    let annule = false;
    fetchReviews()
      .then((r) => {
        if (!annule) setAvis(r.map(versAvis));
      })
      .catch(() => {
        if (!annule) setAvis([]);
      });
    return () => {
      annule = true;
    };
  }, []);

  const total = avis?.length ?? 0;

  useEffect(() => {
    if (pause || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const minuteur = window.setInterval(() => setRang((r) => (r + 1) % total), 8000);
    return () => window.clearInterval(minuteur);
  }, [pause, total]);

  const courant = avis && total > 0 ? avis[rang % total] : null;

  const moyenne = total > 0 ? (avis!.reduce((t, v) => t + v.note, 0) / total).toFixed(1).replace(".", ",") : null;
  const initiale = courant ? courant.auteur.trim().charAt(0).toUpperCase() : "";

  return (
    <section aria-label="Avis" className={BANDE}>
      <div className={PAGE}>
        <EnTete
          etiquette="Avis"
          titre="Ils"
          accent="l'ont vécu."
          texte="Ce que racontent celles et ceux qui ont passé une soirée chez nous."
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Apparition className="lg:col-span-7">
            <figure
              onMouseEnter={() => setPause(true)}
              onMouseLeave={() => setPause(false)}
              aria-live="polite"
              className={`relative ${courant ? "md:min-h-[400px]" : ""}`}
            >
              {courant ? (
                <div key={courant.id} className="relative [animation:nubi-fondu_.5s_ease]">
                  <Quote aria-hidden="true" className="h-10 w-10 text-or/35 md:h-12 md:w-12" fill="currentColor" stroke="none" />
                  <Etoiles note={courant.note} className="mt-6 h-5 w-5" />
                  <blockquote className="mt-6">
                    <p className="text-pretty text-xl font-light leading-relaxed text-ivoire md:text-[1.7rem] md:leading-[1.5]">
                      {courant.texte}
                    </p>
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-or font-revolve text-lg text-white" aria-hidden="true">
                      {initiale}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[15px] uppercase tracking-[0.18em] text-ivoire">{courant.auteur}</span>
                      {courant.lieu ? <span className="mt-1 text-[14px] text-ivoire/60">{courant.lieu}</span> : null}
                    </span>
                  </figcaption>
                </div>
              ) : (
                <p className="relative text-lg text-ivoire/60">
                  {avis === null ? "Chargement des avis…" : "Soyez le premier à raconter votre soirée."}
                </p>
              )}

              {total > 1 ? (
                <div className="relative mt-10 flex items-center gap-6">
                  <span className="flex gap-2">
                    {avis!.map((v, i) => (
                      <button
                        key={v.id}
                        type="button"
                        aria-label={`Avis ${i + 1} sur ${total}`}
                        aria-current={i === rang % total}
                        onClick={() => setRang(i)}
                        className={`h-[3px] transition-all duration-500 ${i === rang % total ? "w-12 bg-or" : "w-6 bg-ivoire/20 hover:bg-ivoire/40"}`}
                      />
                    ))}
                  </span>
                  <span className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Avis précédent"
                      onClick={() => setRang((r) => (r - 1 + total) % total)}
                      className="grid h-11 w-11 place-items-center border border-ivoire/20 text-ivoire transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Avis suivant"
                      onClick={() => setRang((r) => (r + 1) % total)}
                      className="grid h-11 w-11 place-items-center border border-ivoire/20 text-ivoire transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </span>
                </div>
              ) : null}
            </figure>
          </Apparition>

          <Apparition delai={200} className="lg:col-span-5">
            <div className="self-start bg-sable-clair p-8 md:p-10">
              {moyenne ? (
                <div className="flex items-end gap-4">
                  <span className="font-revolve text-6xl leading-none text-ivoire">{moyenne}</span>
                  <span className="pb-1">
                    <Etoiles note={Math.round(Number(moyenne.replace(",", ".")))} />
                    <span className="mt-2 block text-[14px] text-ivoire/65">
                      sur 5, {total} avis
                    </span>
                  </span>
                </div>
              ) : null}
              <p className="mt-6 text-[17px] leading-relaxed text-ivoire/85">
                Vous êtes passé au NUBI ? Dites-nous comment c&apos;était, votre avis est relu avant d&apos;être publié.
              </p>
              <details className="group mt-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-brun px-7 py-5 text-[14px] font-medium uppercase tracking-[0.2em] text-white shadow-[0_10px_24px_-10px_rgba(49,30,23,0.55)] transition-colors hover:bg-brun-clair group-open:bg-brun-fonce [&::-webkit-details-marker]:hidden">
                  Raconter ma soirée
                  <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
                </summary>
                <div className="mt-8">
                  <FormulaireAvis />
                </div>
              </details>
            </div>
          </Apparition>
        </div>
      </div>
    </section>
  );
}

const CHAMP = "nubi-saisie w-full px-4 py-3";

const LIBELLE = "mb-2 block text-[13px] uppercase tracking-[0.14em] text-ivoire/70";

function FormulaireAvis() {
  const [nom, setNom] = useState("");
  const [note, setNote] = useState(5);
  const [texte, setTexte] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  async function envoyer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (envoi) return;
    if (nom.trim().length < 2) return setErreur("Indiquez un prénom, au minimum deux lettres.");
    if (texte.trim().length < 20) return setErreur("Encore quelques mots : un avis utile commence à vingt caractères.");
    setErreur("");
    setEnvoi(true);
    try {
      await sendReviewMessage({ name: nom.trim(), rating: note, content: texte.trim() });
      setEnvoye(true);
      setNom("");
      setTexte("");
      setNote(5);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : "Impossible d'atteindre le serveur. Réessayez.");
    } finally {
      setEnvoi(false);
    }
  }

  if (envoye) {
    return (
      <div role="status">
        <p className="text-[13px] uppercase tracking-[0.14em] text-or">Merci</p>
        <h3 className="mt-3 font-revolve uppercase text-ivoire">Votre avis est bien reçu.</h3>
        <p className="mt-3 text-ivoire/70">Il est relu par l&apos;équipe avant d&apos;être publié sur cette page.</p>
        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="mt-6 text-[13px] uppercase tracking-[0.14em] text-ivoire transition-colors hover:text-or"
        >
          Écrire un autre avis
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} noValidate>
      <p className="text-[13px] uppercase tracking-[0.14em] text-or">Votre soirée</p>
      <h3 className="mt-3 font-revolve uppercase text-ivoire">Racontez-la.</h3>

      <div className="mt-8 space-y-5">
        <div>
          <label htmlFor="avis-prenom" className={LIBELLE}>
            Prénom
          </label>
          <input
            id="avis-prenom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Aïcha"
            maxLength={40}
            autoComplete="given-name"
            className={CHAMP}
          />
        </div>
        <fieldset>
          <legend className={LIBELLE}>Votre note</legend>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                type="button"
                aria-label={`${v} sur 5`}
                aria-pressed={note === v}
                onClick={() => setNote(v)}
                className="p-1 text-or"
              >
                <Star aria-hidden="true" className="h-5 w-5" fill={v <= note ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="avis-texte" className={LIBELLE}>
            Votre avis
          </label>
          <textarea
            id="avis-texte"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="La terrasse, le service, un plat ou un cocktail qui vous a marqué…"
            rows={4}
            maxLength={400}
            className={`${CHAMP} resize-none`}
          />
        </div>
      </div>

      {erreur ? (
        <p role="alert" className="mt-4 text-[13px] text-or">
          {erreur}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={envoi}
          className="nubi-bouton inline-flex items-center justify-center gap-3 px-7 py-3.5 text-[13px] uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {envoi ? "Envoi…" : "Envoyer mon avis"}
        </button>
        <span className="text-[13px] text-ivoire/70">Publié après relecture.</span>
      </div>
    </form>
  );
}
