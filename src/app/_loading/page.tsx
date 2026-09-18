"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, Maximize2, Minimize2 } from "lucide-react";

const PHASES = [
  {
    progress: 12,
    text: "Préparation de votre soirée",
  },
  {
    progress: 28,
    text: "Allumage des lumières",
  },
  {
    progress: 47,
    text: "Mise en place de l'ambiance",
  },
  {
    progress: 68,
    text: "Les portes s'ouvrent bientôt",
  },
  {
    progress: 84,
    text: "La nuit peut commencer",
  },
  {
    progress: 100,
    text: "Bienvenue chez NUBI",
  },
];

function NubiLogo() {
  return (
    <span className="nubi-logo" aria-label="NUBI">
      NUBI
    </span>
  );
}

function Particle({ index }: { index: number }) {
  const positions = [
    ["12%", "18%"],
    ["84%", "14%"],
    ["20%", "76%"],
    ["78%", "81%"],
    ["7%", "52%"],
    ["92%", "47%"],
    ["32%", "9%"],
    ["68%", "91%"],
    ["43%", "23%"],
    ["57%", "71%"],
    ["15%", "38%"],
    ["87%", "67%"],
  ];

  const [left, top] = positions[index % positions.length];

  return (
    <motion.span
      className="absolute h-[2px] w-[2px] rounded-full bg-violet-200"
      style={{
        left,
        top,
      }}
      animate={{
        opacity: [0.08, 0.55, 0.08],
        scale: [0.7, 1.5, 0.7],
        y: [0, -14, 0],
      }}
      transition={{
        duration: 3 + (index % 4),
        repeat: Infinity,
        delay: index * 0.35,
        ease: "easeInOut",
      }}
    />
  );
}

export default function LoadingPreviewPage() {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const phase = PHASES[phaseIndex];

  const restart = useCallback(() => {
    setPhaseIndex(0);
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;

    const timer = setTimeout(() => {
      if (phaseIndex >= PHASES.length - 1) {
        setPhaseIndex(0);
      } else {
        setPhaseIndex((current) => current + 1);
      }
    }, phaseIndex === PHASES.length - 1 ? 1800 : 850);

    return () => clearTimeout(timer);
  }, [phaseIndex, playing]);

  return (
    <main
      className={`relative min-h-screen overflow-hidden bg-[#030305] text-white ${
        fullscreen ? "fixed inset-0 z-[9999]" : ""
      }`}
    >
      {/* =====================================================
          FOND
      ====================================================== */}

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(63,35,145,0.13),transparent_42%)]" />

      <motion.div
        className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        animate={{
          scale: [0.9, 1.08, 0.9],
          opacity: [0.12, 0.25, 0.12],
        }}
        transition={{
          duration: 4.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background:
            "radial-gradient(circle, rgba(112,72,255,0.4), rgba(63,35,180,0.08) 45%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      {/* Halo bleu très discret */}
      <motion.div
        className="absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{
          background:
            "conic-gradient(from 20deg, transparent, rgba(45,65,255,0.08), transparent 25%, rgba(125,65,255,0.07), transparent 55%, rgba(45,65,255,0.05), transparent)",
          filter: "blur(35px)",
        }}
      />

      {/* =====================================================
          GRAIN
      ====================================================== */}

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='.8'/%3E%3C/svg%3E\")",
        }}
      />

      {/* =====================================================
          PARTICULES
      ====================================================== */}

      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 24 }).map((_, index) => (
          <Particle key={index} index={index} />
        ))}
      </div>

      {/* =====================================================
          COINS DE L'ÉCRAN
      ====================================================== */}

      <div className="pointer-events-none absolute left-8 top-8 h-10 w-10 border-l border-t border-white/[0.08]" />

      <div className="pointer-events-none absolute right-8 top-8 h-10 w-10 border-r border-t border-white/[0.08]" />

      <div className="pointer-events-none absolute bottom-8 left-8 h-10 w-10 border-b border-l border-white/[0.08]" />

      <div className="pointer-events-none absolute bottom-8 right-8 h-10 w-10 border-b border-r border-white/[0.08]" />

      {/* =====================================================
          CONTRÔLES DE PRÉVISUALISATION
      ====================================================== */}

      <div className="absolute right-6 top-6 z-50 flex items-center gap-2">
        <button
          type="button"
          onClick={restart}
          className="group flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-4 text-[10px] uppercase tracking-[0.2em] text-white/45 backdrop-blur-xl transition hover:border-violet-400/30 hover:bg-white/[0.06] hover:text-white"
        >
          <RotateCcw
            size={13}
            className="transition-transform duration-500 group-hover:rotate-180"
          />

          Rejouer
        </button>

        <button
          type="button"
          onClick={() => setFullscreen((value) => !value)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] text-white/45 backdrop-blur-xl transition hover:border-violet-400/30 hover:bg-white/[0.06] hover:text-white"
          aria-label={
            fullscreen
              ? "Quitter le plein écran"
              : "Afficher en plein écran"
          }
        >
          {fullscreen ? (
            <Minimize2 size={14} />
          ) : (
            <Maximize2 size={14} />
          )}
        </button>
      </div>

      {/* =====================================================
          CONTENU PRINCIPAL
      ====================================================== */}

      <section className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <div className="flex w-full max-w-2xl flex-col items-center">

          {/* Petit label */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="mb-8 flex items-center gap-4"
          >
            <span className="h-px w-10 bg-white/10" />

            <span className="text-[9px] uppercase tracking-[0.55em] text-white/30">
              La nuit commence ici
            </span>

            <span className="h-px w-10 bg-white/10" />
          </motion.div>

          {/* =================================================
              LOGO
          ================================================== */}

          <div className="relative flex h-[330px] w-[330px] items-center justify-center sm:h-[390px] sm:w-[390px]">

            {/* Cercle extérieur */}
            <motion.div
              className="absolute inset-0 rounded-full border border-white/[0.035]"
              animate={{
                rotate: -360,
              }}
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            {/* Deuxième cercle */}
            <motion.div
              className="absolute inset-[18px] rounded-full border border-white/[0.045]"
              animate={{
                scale: [1, 1.015, 1],
                opacity: [0.4, 0.8, 0.4],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Anneau animé */}
            <motion.div
              className="absolute inset-[10px] rounded-full"
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, transparent 165deg, rgba(91,58,255,0.15) 200deg, rgba(151,119,255,0.95) 255deg, rgba(81,63,255,0.3) 295deg, transparent 340deg)",
                mask: "radial-gradient(farthest-side, transparent calc(100% - 1px), #000 calc(100% - 1px))",
                WebkitMask:
                  "radial-gradient(farthest-side, transparent calc(100% - 1px), #000 calc(100% - 1px))",
              }}
            />

            {/* Anneau secondaire */}
            <motion.div
              className="absolute inset-[42px] rounded-full border border-violet-400/[0.08]"
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 18,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            {/* Point lumineux */}
            <motion.div
              className="absolute inset-[10px] rounded-full"
              animate={{
                rotate: -360,
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span
                className="absolute left-1/2 top-0 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-violet-200"
                style={{
                  boxShadow:
                    "0 0 8px rgba(196,181,253,1), 0 0 25px rgba(124,58,237,0.9), 0 0 45px rgba(79,70,229,0.5)",
                }}
              />
            </motion.div>

            {/* Glow derrière le logo */}
            <motion.div
              className="absolute h-36 w-36 rounded-full"
              animate={{
                scale: [0.8, 1.2, 0.8],
                opacity: [0.12, 0.3, 0.12],
              }}
              transition={{
                duration: 3.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                background:
                  "radial-gradient(circle, rgba(139,92,246,0.75), transparent 70%)",
                filter: "blur(30px)",
              }}
            />

            {/* Logo */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.75,
                filter: "blur(15px)",
              }}
              animate={{
                opacity: 1,
                scale: [1, 1.015, 1],
                filter: "blur(0px)",
              }}
              transition={{
                opacity: {
                  duration: 1.3,
                },
                filter: {
                  duration: 1.3,
                },
                scale: {
                  duration: 3.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }}
              className="relative z-20"
            >
              <NubiLogo />
            </motion.div>
          </div>

          {/* =================================================
              TEXTE DE CHARGEMENT
          ================================================== */}

          <div className="-mt-2 flex flex-col items-center">

            <div className="relative h-6 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={phase.text}
                  initial={{
                    opacity: 0,
                    y: 12,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -12,
                  }}
                  transition={{
                    duration: 0.35,
                  }}
                  className="text-center text-[10px] uppercase tracking-[0.38em] text-white/40"
                >
                  {phase.text}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Barre */}
            <div className="mt-7 flex items-center gap-5">

              <span className="w-7 text-right font-mono text-[9px] text-white/20">
                {String(Math.max(0, phase.progress - 5)).padStart(2, "0")}
              </span>

              <div className="relative h-px w-44 overflow-hidden bg-white/10 sm:w-56">

                <motion.div
                  className="absolute inset-y-0 left-0"
                  animate={{
                    width: `${phase.progress}%`,
                  }}
                  transition={{
                    duration: 0.8,
                    ease: "easeOut",
                  }}
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(76,48,220,0.35), rgba(167,139,250,1))",
                    boxShadow:
                      "0 0 12px rgba(139,92,246,0.8)",
                  }}
                />

                {/* reflet */}
                <motion.div
                  className="absolute inset-y-0 w-12 bg-white/50 blur-sm"
                  animate={{
                    left: [
                      "-20%",
                      `${Math.max(0, phase.progress - 5)}%`,
                    ],
                  }}
                  transition={{
                    duration: 0.8,
                    ease: "easeOut",
                  }}
                />
              </div>

              <span className="w-7 font-mono text-[9px] text-white/20">
                100
              </span>
            </div>
          </div>

          {/* =================================================
              SIGNATURE
          ================================================== */}

          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              delay: 1.5,
              duration: 1,
            }}
            className="mt-14 flex items-center gap-3"
          >
            <span className="h-[3px] w-[3px] rounded-full bg-violet-400 shadow-[0_0_10px_rgba(139,92,246,1)]" />

            <span className="text-[8px] uppercase tracking-[0.5em] text-white/20">
              Restaurant · Musique · Expérience
            </span>

            <span className="h-[3px] w-[3px] rounded-full bg-violet-400 shadow-[0_0_10px_rgba(139,92,246,1)]" />
          </motion.div>
        </div>
      </section>

      {/* =====================================================
          BARRE INFÉRIEURE
      ====================================================== */}

      <div className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap">
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          className="text-[8px] uppercase tracking-[0.35em] text-white/15 transition hover:text-white/40"
        >
          {playing ? "Animation en cours" : "Animation en pause"}
        </button>
      </div>

      {/* =====================================================
          POLICE NUBI
      ====================================================== */}

      <style jsx global>{`
        @font-face {
          font-family: "Nubi";
          src: url("/fonts/nubi.woff2") format("woff2");
          font-weight: 400;
          font-style: normal;
          font-display: swap;
        }

        .nubi-logo {
          display: block;
          font-family: "Nubi", sans-serif;
          font-size: clamp(5rem, 16vw, 8rem);
          font-weight: 400;
          line-height: 0.8;
          letter-spacing: 0;
          color: rgba(255, 255, 255, 0.97);
          text-shadow:
            0 0 10px rgba(167, 139, 250, 0.55),
            0 0 28px rgba(124, 58, 237, 0.35),
            0 0 65px rgba(79, 70, 229, 0.18);
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          background: #030305;
        }
      `}</style>
    </main>
  );
}
