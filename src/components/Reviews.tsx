"use client";

/* =========================================================
   AVIS — le paquet
   La carte du dessus glisse hors du paquet et la suivante remonte
   depuis le dessous, comme quand on distribue les cartes.
   À côté : un formulaire pour déposer le sien.
========================================================= */

import { useCallback, useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";
import Bouton from "./ui/Bouton";
import { REVIEWS, type Review } from "@/lib/content";

type Card = Review & { id: string };

const CARDS: Card[] = REVIEWS.map((review, index) => ({ ...review, id: `seed-${index}` }));
const HOLD = 5600;
const SWAP = 620;

/* Une seule recette de verre pour la section entière : même rayon, même flou,
   même teinte. Seule la surface qu'elle habille change. */
const GLASS = { borderRadius: 4, blur: 7, displace: 6 };
const GLASS_TINT = "color-mix(in srgb, var(--color-surface) 74%, transparent)";
const GLASS_LAYER: React.CSSProperties = { position: "absolute", inset: 0 };

export default function Reviews() {
  const [cards, setCards] = useState<Card[]>(CARDS);
  const [order, setOrder] = useState<string[]>(CARDS.map((card) => card.id));
  const [leaving, setLeaving] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  const orderRef = useRef(order);
  const swapRef = useRef<number | null>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  const advance = useCallback(() => {
    const current = orderRef.current;
    if (current.length < 2 || busyRef.current) return;
    busyRef.current = true;
    setLeaving(current[0]);
    swapRef.current = window.setTimeout(() => {
      setOrder(([first, ...rest]) => [...rest, first]);
      setLeaving(null);
      busyRef.current = false;
    }, SWAP);
  }, []);

  useEffect(
    () => () => {
      if (swapRef.current) window.clearTimeout(swapRef.current);
    },
    []
  );

  useEffect(() => {
    if (paused || order.length < 2) return;
    const timer = window.setTimeout(advance, HOLD);
    return () => window.clearTimeout(timer);
  }, [paused, order, advance]);

  /* Le compteur suit la carte du dessus, pas le nombre de tours :
     une carte ajoutée depuis le formulaire change le compte sans tout décaler. */
  const frontIndex = Math.max(0, cards.findIndex((card) => card.id === order[0]));

  /* La carte du dessus s'incline au passage du pointeur : 3°, pas davantage.
     Le geste est écrit dans des variables CSS, la carte garde sa transition. */
  const tiltTo = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--deck-tilt-x", `${(-y * 3).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--deck-tilt-y", `${(x * 3).toFixed(2)}deg`);
  };

  const tiltHome = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--deck-tilt-x", "0deg");
    event.currentTarget.style.setProperty("--deck-tilt-y", "0deg");
  };

  return (
    <section id="avis" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {/* --------- Le paquet --------- */}
          <div className="flex h-full flex-col">
            {/* Le titre se centre en portrait, comme les autres rangs de tête ;
                le paquet de cartes, lui, garde sa composition. */}
            <div className="text-center lg:text-left">
              <Reveal>
                <p className="eyebrow">Avis</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="face-display mx-auto mt-5 max-w-md text-[clamp(2.1rem,4.8vw,3.2rem)] lg:mx-0">
                  Le public en parle.
                </h2>
              </Reveal>
            </div>

            <Reveal delay={150} className="mt-12 flex-1">
              <div
                className="deck"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                aria-live="off"
              >
                {order.map((id, position) => {
                  const card = cards.find((c) => c.id === id);
                  if (!card) return null;
                  const depth = Math.min(position, 3);
                  const isFront = position === 0;
                  return (
                    <article
                      key={id}
                      className={`deck-card rounded-[var(--radius-card)]${
                        isFront ? "" : " border border-[var(--color-line)]"
                      }`}
                      data-leaving={leaving === id}
                      style={{
                        transform: `translate3d(0, ${-depth * 11}px, 0) scale(${1 - depth * 0.035}) rotate(${
                          depth === 0 ? 0 : depth % 2 ? 0.7 : -0.8
                        }deg)`,
                        opacity: position > 2 ? 0 : 1,
                        zIndex: 40 - depth,
                        pointerEvents: isFront ? "auto" : "none",
                        boxShadow: isFront ? "var(--shadow-card)" : "none",
                      }}
                      aria-hidden={!isFront}
                    >
                      <div
                        className="deck-tilt"
                        onPointerMove={isFront ? tiltTo : undefined}
                        onPointerLeave={tiltHome}
                      >
                        {/* Le verre n’habille que la carte du dessus : elle seule a un fond
                            à traverser — les cartes serrées juste derrière elle. */}
                        {isFront && <GlassSurface style={GLASS_LAYER} {...GLASS} tint={GLASS_TINT} />}

                        {/* La note et la citation forment un bloc centré dans la carte,
                            la signature reste collée en bas : une carte d'un paquet a une
                            taille à elle, le blanc qui reste se répartit autour du texte
                            au lieu de s'empiler sous lui. */}
                        <div className="relative flex flex-1 flex-col p-6 sm:p-8">
                          <div className="flex flex-1 flex-col justify-center">
                            <Rating value={card.rating} size={16} />
                            <p className="mt-6 text-[1.25rem] leading-[1.55] text-ink">
                              {card.content}
                            </p>
                          </div>
                          <footer className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--color-line)] pt-4 text-sm">
                            <span className="font-medium">{card.name}</span>
                            <span className="text-xs text-ink-soft">{card.context}</span>
                          </footer>
                          {card.pending && (
                            <span className="absolute right-5 top-5 rounded-[5px] border border-[var(--color-wine)] px-2 py-0.5 text-[0.625rem] font-medium tracking-[0.12em] text-wine uppercase">
                              En attente
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </Reveal>

            <div className="mt-6 flex items-center gap-5">
              <button
                type="button"
                onClick={advance}
                className="navlink text-sm font-medium text-ink"
              >
                Carte suivante
              </button>
              <span className="text-xs tabular-nums text-ink-soft">
                {String(frontIndex + 1).padStart(2, "0")} /{" "}
                {String(cards.length).padStart(2, "0")}
              </span>
              <span className="text-xs text-ink-soft">
                {paused ? "lecture en pause" : "défilement automatique"}
              </span>
            </div>
          </div>

          {/* --------- Déposer un avis --------- */}
          <Reveal delay={120}>
            <ReviewForm
              onAdd={(card) => {
                setCards((current) => [...current, card]);
                setOrder((current) => [card.id, ...current.filter((id) => id !== card.id)]);
                setLeaving(null);
              }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* Étoile fine, tracé de 1,6 px : la note se lit d'un coup d'œil, sans pointillé
   à décrypter. La même forme sert dans le paquet et dans le formulaire. */
function Star({ filled, size = 14 }: { filled: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={filled ? "var(--color-wine)" : "none"}
      stroke={filled ? "var(--color-wine)" : "var(--color-line-strong)"}
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M12 3.7l2.55 5.2 5.75.84-4.16 4.06.98 5.72L12 16.8l-5.12 2.72.98-5.72L3.7 9.74l5.75-.84z" />
    </svg>
  );
}

function Rating({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="flex items-center gap-1" role="img" aria-label={`${value} sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} filled={i < value} size={size} />
      ))}
    </span>
  );
}

function ReviewForm({ onAdd }: { onAdd: (card: Card) => void }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return setError("Indiquez un prénom, au minimum deux lettres.");
    if (content.trim().length < 20) return setError("Encore quelques mots : la note courte fait 20 caractères.");
    setError(null);
    onAdd({
      id: `local-${Date.now()}`,
      name: name.trim(),
      rating,
      content: content.trim(),
      context: "Votre avis",
      pending: true,
    });
    setDone(true);
    setName("");
    setContent("");
    setRating(5);
  };

  if (done) {
    return (
      <div className="relative rounded-[var(--radius-card)] border border-[var(--color-line)] p-7">
        <GlassSurface style={GLASS_LAYER} {...GLASS} tint={GLASS_TINT} />
        <div className="relative">
          <p className="eyebrow">Merci</p>
          <h3 className="mt-4 text-[1.75rem]">Votre carte rejoint le paquet.</h3>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Elle s’affiche ici même, marquée « en attente », jusqu’à ce que l’équipe la publie sur
            le site. Rien n’est encore envoyé : la base d’avis en ligne reste à brancher.
          </p>
          <button
            type="button"
            onClick={() => setDone(false)}
            className="navlink mt-6 text-sm font-medium text-ink"
          >
            Écrire un autre avis
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="relative rounded-[var(--radius-card)] border border-[var(--color-line)] p-7"
      noValidate
    >
      <GlassSurface style={GLASS_LAYER} {...GLASS} tint={GLASS_TINT} />

      <div className="relative">
        <p className="eyebrow">Vous étiez au NUBI</p>
        <h3 className="mt-4 text-[1.75rem]">Racontez la soirée.</h3>

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">Prénom</span>
            <input
              className="field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aïcha"
              maxLength={40}
              autoComplete="name"
            />
          </label>

          <fieldset>
            <legend className="mb-2 block text-xs text-ink-soft">Votre note</legend>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} sur 5`}
                  aria-pressed={rating === value}
                  onClick={() => setRating(value)}
                  className="grid h-8 w-8 place-items-center rounded-[6px] transition-transform duration-300 hover:scale-110"
                >
                  <Star filled={value <= rating} size={18} />
                </button>
              ))}
              <span className="ml-1 text-xs tabular-nums text-ink-soft">{rating} / 5</span>
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">Votre avis</span>
            <textarea
              className="field min-h-28 resize-y"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="La terrasse, le service, un plat ou un cocktail qui vous ont marqué…"
              maxLength={400}
            />
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-wine">{error}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Bouton type="submit" taille="md">
            Envoyer mon avis
          </Bouton>
          <span className="text-xs text-ink-soft">Publication après relecture.</span>
        </div>
      </div>
    </form>
  );
}
