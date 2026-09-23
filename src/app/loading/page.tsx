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
      className={`flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#173C32] transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="relative">
        {/* NUBI */}
        <span className="font-revolve block select-none text-[clamp(4rem,12vw,9rem)] leading-none tracking-tight text-[#0D2922]">
          NUBI
        </span>

        {/* Lumière dans le tracé */}
        <span
          className="font-revolve nubi-light-text pointer-events-none absolute inset-0 block select-none text-[clamp(4rem,12vw,9rem)] leading-none tracking-tight"
          aria-hidden="true"
        >
          NUBI
        </span>
      </div>

      <style jsx>{`
        .nubi-light-text {
          color: #c4b5fd;

          text-shadow: 0 0 16px rgba(168, 85, 247, 0.75);

          -webkit-mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 44%,
            #000 49%,
            #000 51%,
            transparent 56%,
            transparent 100%
          );

          mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 44%,
            #000 49%,
            #000 51%,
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