"use client";

import { useEffect, useState } from "react";

export default function LoadingPage() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = requestAnimationFrame(() => setVisible(true));

    return () => cancelAnimationFrame(timer);
  }, []);

  return (
    <main
      className={`flex min-h-screen w-full flex-col items-center justify-center gap-10 overflow-hidden bg-noir transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute h-40 w-40 animate-pulse rounded-full bg-halo/15 blur-[60px]"
        />

        <img
          src="/logo.png"
          alt="NUBI"
          className="relative h-16 w-16 animate-pulse object-contain md:h-20 md:w-20"
        />
      </div>

      <div className="relative">
        <span className="font-revolve block select-none text-[clamp(4rem,12vw,9rem)] leading-[0.86] tracking-[-0.02em] text-ivoire/15">
          NUBI
        </span>

        <span
          className="font-revolve nubi-light-text pointer-events-none absolute inset-0 block select-none text-[clamp(4rem,12vw,9rem)] leading-[0.86] tracking-[-0.02em]"
          aria-hidden="true"
        >
          NUBI
        </span>
      </div>

      <p className="animate-pulse text-[10px] uppercase tracking-[0.35em] text-metal">
        Chargement
      </p>

      <style jsx>{`
        .nubi-light-text {
          color: var(--nubi-argent-clair);

          text-shadow: 0 0 18px rgba(205, 216, 226, 0.55);

          -webkit-mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 44%,
            #EEF3F7 49%,
            #EEF3F7 51%,
            transparent 56%,
            transparent 100%
          );

          mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 44%,
            #EEF3F7 49%,
            #EEF3F7 51%,
            transparent 56%,
            transparent 100%
          );

          -webkit-mask-size: 240% 100%;
          mask-size: 240% 100%;

          -webkit-mask-position: -120% 0;
          mask-position: -120% 0;

          animation: nubi-trace 4s cubic-bezier(0.65, 0, 0.35, 1)
            infinite;
        }

        @keyframes nubi-trace {
          from {
            -webkit-mask-position: -120% 0;
            mask-position: -120% 0;
          }

          to {
            -webkit-mask-position: 220% 0;
            mask-position: 220% 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nubi-light-text {
            animation: none;
            -webkit-mask-position: 0 0;
            mask-position: 0 0;
            opacity: 0.9;
          }
        }
      `}</style>
    </main>
  );
}
