"use client";

import { useEffect, useState } from "react";

/* Le voile d'attente de tout le site : le fond, la lumière qui balaie
   NUBI et le libellé. Le libellé vient du appelant parce que la racine
   du projet ne connaît pas la langue ouverte. */
export function LoadingVeil({ label }: { label: string }) {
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
          className="absolute h-40 w-40 animate-pulse rounded-full bg-violet/25 blur-[60px]"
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

      <p className="animate-pulse text-[10px] uppercase tracking-[0.35em] text-violet-clair">
        {label}
      </p>

      <style jsx>{`
        .nubi-light-text {
          color: #b98ce8;

          text-shadow: 0 0 18px rgba(185, 140, 232, 0.45);

          -webkit-mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 44%,
            #eef3f7 49%,
            #eef3f7 51%,
            transparent 56%,
            transparent 100%
          );

          mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 44%,
            #eef3f7 49%,
            #eef3f7 51%,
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
