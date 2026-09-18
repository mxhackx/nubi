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
      className={`min-h-screen w-full bg-white flex items-center justify-center overflow-hidden transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="relative">
        {/* Texte de base */}
        <span className="font-revolve text-[clamp(4rem,12vw,9rem)] leading-none tracking-tight text-black select-none">
          NUBI
        </span>

        {/* Lumière violette qui traverse le texte */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <div className="nubi-light" />
        </div>
      </div>

      <style jsx>{`
        .nubi-light {
          position: absolute;
          top: -30%;
          left: -25%;
          width: 18%;
          height: 160%;

          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(139, 92, 246, 0.05) 15%,
            rgba(139, 92, 246, 0.35) 35%,
            rgba(168, 85, 247, 0.95) 50%,
            rgba(139, 92, 246, 0.35) 65%,
            rgba(139, 92, 246, 0.05) 85%,
            transparent 100%
          );

          filter: blur(8px);
          transform: skewX(-12deg);
          animation: nubi-scan 2.4s ease-in-out infinite;
        }

        @keyframes nubi-scan {
          0% {
            left: -25%;
            opacity: 0;
          }

          12% {
            opacity: 1;
          }

          50% {
            opacity: 1;
          }

          88% {
            opacity: 1;
          }

          100% {
            left: 110%;
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nubi-light {
            animation: none;
            opacity: 0.5;
            left: 45%;
          }
        }
      `}</style>
    </main>
  );
}
