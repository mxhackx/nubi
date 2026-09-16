"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

function NubiLogo() {
  return (
    <span
      className="nubi-logo select-none"
      aria-label="NUBI"
    >
      NUBI
    </span>
  );
}

export default function Loading() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("Préparation de votre soirée");

  useEffect(() => {
    const phases = [
      { value: 18, text: "Préparation de votre soirée" },
      { value: 37, text: "Allumage des lumières" },
      { value: 58, text: "Mise en place de l'ambiance" },
      { value: 76, text: "Ouverture des portes" },
      { value: 91, text: "La nuit peut commencer" },
    ];

    let current = 0;

    const interval = setInterval(() => {
      current++;

      if (current < phases.length) {
        setProgress(phases[current].value);
        setPhase(phases[current].text);
      } else {
        setProgress(100);
        setPhase("Bienvenue chez NUBI");
        clearInterval(interval);
      }
    }, 650);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#030305] text-white">

      {/* =====================================================
          ATMOSPHÈRE
      ====================================================== */}

      {/* Halo central */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        animate={{
          scale: [0.92, 1.08, 0.92],
          opacity: [0.18, 0.32, 0.18],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background:
            "radial-gradient(circle, rgba(110,65,255,0.32) 0%, rgba(70,30,220,0.12) 35%, transparent 70%)",
          filter: "blur(35px)",
        }}
      />

      {/* Halo bleu */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(54,80,255,0.08) 90deg, transparent 180deg, rgba(125,55,255,0.08) 270deg, transparent 360deg)",
          filter: "blur(20px)",
        }}
      />

      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.8'/%3E%3C/svg%3E\")",
        }}
      />

      {/* =====================================================
          PARTICULES
      ====================================================== */}

      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 22 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-[2px] w-[2px] rounded-full bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: 0.15 + Math.random() * 0.3,
            }}
            animate={{
              y: [0, -25, 0],
              opacity: [0.1, 0.5, 0.1],
              scale: [0.7, 1.4, 0.7],
            }}
            transition={{
              duration: 3 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* =====================================================
          CONTENU CENTRAL
      ====================================================== */}

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center px-8">

        {/* Petit indicateur supérieur */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-10 flex items-center gap-3"
        >
          <span className="h-px w-8 bg-white/20" />

          <span className="text-[9px] font-medium uppercase tracking-[0.5em] text-white/35">
            La nuit commence ici
          </span>

          <span className="h-px w-8 bg-white/20" />
        </motion.div>

        {/* =================================================
            LOGO + ANNEAU
        ================================================== */}

        <div className="relative flex h-[300px] w-[300px] items-center justify-center">

          {/* Cercle extérieur très discret */}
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

          {/* Cercle violet */}
          <motion.div
            className="absolute inset-[12px] rounded-full"
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 185deg, rgba(105,65,255,0.05) 215deg, rgba(139,92,246,0.9) 260deg, rgba(75,60,255,0.3) 300deg, transparent 345deg)",
              mask:
                "radial-gradient(farthest-side, transparent calc(100% - 1px), #000 calc(100% - 1px))",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 1px), #000 calc(100% - 1px))",
            }}
          />

          {/* Anneau lumineux */}
          <motion.div
            className="absolute inset-[28px] rounded-full border border-violet-400/10"
            animate={{
              scale: [1, 1.035, 1],
              opacity: [0.4, 0.8, 0.4],
            }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Point lumineux qui tourne */}
          <motion.div
            className="absolute inset-[12px] rounded-full"
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <span
              className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-violet-300"
              style={{
                boxShadow:
                  "0 0 8px rgba(167,139,250,0.9), 0 0 25px rgba(124,58,237,0.8)",
              }}
            />
          </motion.div>

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, filter: "blur(12px)" }}
            animate={{
              opacity: 1,
              scale: [1, 1.015, 1],
              filter: "blur(0px)",
            }}
            transition={{
              opacity: { duration: 1.2 },
              scale: {
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              },
              filter: { duration: 1.2 },
            }}
            className="relative z-10"
          >
            <NubiLogo />
          </motion.div>

          {/* Glow derrière le logo */}
          <motion.div
            className="absolute h-32 w-32 rounded-full"
            animate={{
              opacity: [0.15, 0.35, 0.15],
              scale: [0.9, 1.2, 0.9],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              background:
                "radial-gradient(circle, rgba(124,58,237,0.55), transparent 70%)",
              filter: "blur(25px)",
            }}
          />
        </div>

        {/* =================================================
            TEXTE
        ================================================== */}

        <div className="mt-3 flex flex-col items-center">

          <AnimatePresence mode="wait">
            <motion.p
              key={phase}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="h-5 text-[10px] uppercase tracking-[0.38em] text-white/40"
            >
              {phase}
            </motion.p>
          </AnimatePresence>

          {/* Progression */}
          <div className="mt-7 flex items-center gap-5">

            <span className="font-mono text-[10px] text-white/25">
              0{Math.min(progress, 99)}
            </span>

            <div className="relative h-[1px] w-40 overflow-hidden bg-white/10">

              <motion.div
                className="absolute inset-y-0 left-0"
                animate={{
                  width: `${progress}%`,
                }}
                transition={{
                  duration: 0.7,
                  ease: "easeOut",
                }}
                style={{
                  background:
                    "linear-gradient(90deg, rgba(88,55,255,0.4), rgba(157,125,255,1))",
                  boxShadow:
                    "0 0 12px rgba(124,58,237,0.8)",
                }}
              />

            </div>

            <span className="font-mono text-[10px] text-white/25">
              100
            </span>

          </div>
        </div>

        {/* =================================================
            BAS
        ================================================== */}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-16 flex items-center gap-3"
        >
          <span className="h-1 w-1 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.9)]" />

          <span className="text-[8px] uppercase tracking-[0.5em] text-white/20">
            Restaurant · Musique · Expérience
          </span>

          <span className="h-1 w-1 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.9)]" />
        </motion.div>

      </div>

      {/* =====================================================
          LIGNES DÉCORATIVES
      ====================================================== */}

      <div className="pointer-events-none absolute left-8 top-1/2 h-px w-16 bg-gradient-to-r from-transparent to-white/10" />

      <div className="pointer-events-none absolute right-8 top-1/2 h-px w-16 bg-gradient-to-l from-transparent to-white/10" />

      <div className="pointer-events-none absolute left-1/2 top-8 h-16 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-white/[0.06]" />

      <div className="pointer-events-none absolute bottom-8 left-1/2 h-16 w-px -translate-x-1/2 bg-gradient-to-t from-transparent to-white/[0.06]" />

      {/* =====================================================
          STYLE LOGO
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
          font-family: "Nubi", sans-serif;
          font-size: clamp(4.5rem, 12vw, 7rem);
          line-height: 0.8;
          letter-spacing: 0;
          color: rgba(255, 255, 255, 0.96);
          text-shadow:
            0 0 12px rgba(139, 92, 246, 0.45),
            0 0 35px rgba(99, 60, 255, 0.25);
        }
      `}</style>
    </main>
  );
}