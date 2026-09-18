"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  InspectIcon as Instagram,
  MapPin,
  Play,
  Sparkles,
} from "lucide-react";

const menuItems = [
  {
    name: "Grillades",
    description:
      "Viandes grillées, braisées et généreusement assaisonnées, pensées pour les longues nuits.",
    price: "À partir de 8 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=90",
    color: "#ff3b30",
  },
  {
    name: "Pizzas",
    description:
      "Des pizzas généreuses, croustillantes et créatives à partager entre amis.",
    price: "À partir de 7 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=90",
    color: "#ff8a00",
  },
  {
    name: "Cocktails",
    description:
      "Des créations fraîches, colorées et explosives pour accompagner chaque soirée.",
    price: "À partir de 5 000 FCFA",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=90",
    color: "#a855f7",
  },
];

const gallery = [
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=90",
  "https://images.unsplash.com/photo-1566737236500-c8ac43014a8e?auto=format&fit=crop&w=1200&q=90",
  "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=1200&q=90",
  "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=90",
];

function NubiLogo({
  className = "",
}: {
  className?: string;
}) {
  return (
    <span
      className={`font-revolve font-black tracking-[-0.1em] text-white ${className}`}
    >
      NUBI
    </span>
  );
}

function GlowOrb({
  className,
  color,
}: {
  className?: string;
  color: string;
}) {
  return (
    <div
      className={`absolute rounded-full blur-[90px] opacity-70 ${className}`}
      style={{ background: color }}
    />
  );
}

function StrangeWord({
  children,
  className = "",
  color = "#ff0055",
  outline = false,
  rotate = 0,
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
  outline?: boolean;
  rotate?: number;
}) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 30 }}
      animate={{
        opacity: 1,
        y: 0,
        rotate,
      }}
      transition={{
        duration: 0.8,
        ease: "easeOut",
      }}
      className={`relative block w-fit select-none ${className}`}
    >
      {/* couche décalée */}
      <span
        aria-hidden="true"
        className="absolute left-[7px] top-[5px] text-transparent opacity-70"
        style={{
          WebkitTextStroke: `2px ${color}`,
          filter: `drop-shadow(0 0 18px ${color})`,
        }}
      >
        {children}
      </span>

      {/* couche seconde */}
      <span
        aria-hidden="true"
        className="absolute left-[-6px] top-[-3px] opacity-70"
        style={{
          color: "transparent",
          WebkitTextStroke: "1px rgba(255,255,255,0.35)",
        }}
      >
        {children}
      </span>

      {/* texte principal */}
      <span
        className={`relative block ${
          outline ? "text-transparent" : "text-white"
        }`}
        style={{
          WebkitTextStroke: outline ? "2px white" : "0px transparent",
        }}
      >
        {children}
      </span>
    </motion.span>
  );
}

export default function NubiNightPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#050505] text-white selection:bg-[#ff2d55] selection:text-white">
      {/* ========================================================= */}
      {/* GLOBAL ATMOSPHERE */}
      {/* ========================================================= */}

      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(110,0,255,0.15),transparent_35%)]" />

        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:70px_70px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(0,0,0,0.7)_100%)]" />
      </div>

      {/* ========================================================= */}
      {/* NAVBAR */}
      {/* ========================================================= */}

      <nav className="fixed left-0 right-0 top-0 z-50 px-5 py-5 md:px-8">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between">
          {/* LOGO = PAGE PRINCIPALE */}
          <Link
            href="/"
            aria-label="Retour à la page principale"
            className="relative z-10"
          >
            <NubiLogo className="text-3xl md:text-4xl" />
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {/* PAGE PRINCIPALE */}
            <Link
              href="/"
              className="group flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-white/60 transition hover:text-white"
            >
              Accueil
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:rotate-45"
              />
            </Link>

            <Link
              href="#menu"
              className="text-xs font-bold uppercase tracking-[0.15em] text-white/60 transition hover:text-white"
            >
              Menu
            </Link>

            <Link
              href="#gallery"
              className="text-xs font-bold uppercase tracking-[0.15em] text-white/60 transition hover:text-white"
            >
              Gallery
            </Link>

            <Link
              href="#location"
              className="text-xs font-bold uppercase tracking-[0.15em] text-white/60 transition hover:text-white"
            >
              Location
            </Link>

            <Link
              href="#reservation"
              className="rounded-full bg-white px-6 py-3 text-xs font-black uppercase tracking-[0.08em] text-black transition hover:scale-105"
            >
              Réserver
            </Link>
          </div>

          <button className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/50 backdrop-blur-xl md:hidden">
            <span className="flex flex-col gap-1.5">
              <span className="h-[2px] w-5 bg-white" />
              <span className="h-[2px] w-5 bg-white" />
            </span>
          </button>
        </div>
      </nav>

      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section className="relative flex min-h-[100svh] items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=2400&q=95"
            alt=""
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-black/30" />
        </div>

        {/* NEON */}
        <GlowOrb
          color="#7c3aed"
          className="left-[-15%] top-[15%] h-[400px] w-[400px]"
        />

        <GlowOrb
          color="#ff0055"
          className="right-[-10%] top-[25%] h-[350px] w-[350px]"
        />

        <GlowOrb
          color="#00e5ff"
          className="bottom-[-15%] left-[40%] h-[400px] w-[400px]"
        />

        {/* Cercle étrange */}
        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.04, 1],
          }}
          transition={{
            rotate: {
              duration: 25,
              repeat: Infinity,
              ease: "linear",
            },
            scale: {
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
          className="absolute right-[-80px] top-[18%] hidden h-[280px] w-[280px] rounded-full border border-white/20 md:block"
        >
          <div className="absolute left-1/2 top-[-8px] h-4 w-4 -translate-x-1/2 rounded-full bg-[#ff0055] shadow-[0_0_30px_#ff0055]" />

          <div className="absolute bottom-[-8px] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[#00e5ff] shadow-[0_0_30px_#00e5ff]" />

          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_20px_white]" />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 pt-28 md:px-10">
          <div className="max-w-[1200px]">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10 flex items-center gap-3"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff0055] shadow-[0_0_20px_#ff0055]" />

              <span className="text-xs font-black uppercase tracking-[0.25em] text-white/80">
                Cotonou · Benin · Every Night
              </span>
            </motion.div>

            {/* ===================================================== */}
            {/* STRANGE TITLE */}
            {/* ===================================================== */}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              {/* NUBI */}
              <div className="relative z-30">
                <StrangeWord
                  color="#ff0055"
                  rotate={-2}
                  className="font-revolve text-[clamp(5.5rem,18vw,17rem)] font-black leading-[0.72] tracking-[-0.1em]"
                >
                  NUBI
                </StrangeWord>
              </div>

              {/* AFTER */}
              <div className="relative z-20 ml-[8vw] mt-3 md:ml-[10vw] md:mt-1">
                <StrangeWord
                  color="#00e5ff"
                  outline
                  rotate={2}
                  className="text-[clamp(4rem,11vw,10rem)] font-black leading-[0.75] tracking-[-0.08em]"
                >
                  AFTER
                </StrangeWord>
              </div>

              {/* DARK */}
              <div className="relative z-30 mt-2 md:ml-[4vw]">
                <StrangeWord
                  color="#a855f7"
                  rotate={-1}
                  className="text-[clamp(5rem,14vw,13rem)] font-black leading-[0.7] tracking-[-0.09em]"
                >
                  DARK
                </StrangeWord>

                {/* point lumineux */}
                <motion.span
                  animate={{
                    scale: [1, 1.4, 1],
                    opacity: [0.7, 1, 0.7],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                  }}
                  className="absolute right-[-15px] top-1/2 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-[#ff0055] shadow-[0_0_40px_#ff0055] md:block"
                />
              </div>

              {/* petits éléments graphiques */}
              <motion.div
                animate={{
                  rotate: [0, 180, 360],
                  x: [0, 10, 0],
                }}
                transition={{
                  duration: 12,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute right-[18%] top-[25%] h-20 w-20 rounded-full border border-[#ff8a00] md:h-28 md:w-28"
              />

              <motion.div
                animate={{
                  y: [0, -15, 0],
                  rotate: [0, 20, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute bottom-[4%] right-[25%] hidden h-5 w-5 bg-[#00e5ff] shadow-[0_0_30px_#00e5ff] md:block"
              />

              <div className="absolute left-[48%] top-[14%] h-4 w-4 rounded-full bg-[#ff8a00] shadow-[0_0_30px_#ff8a00]" />

              <div className="absolute bottom-[3%] right-[4%] hidden rotate-90 text-[9px] font-black uppercase tracking-[0.4em] text-white/30 md:block">
                No sleep / No rules / Just{" "}
                <span className="font-revolve">NUBI</span>
              </div>
            </motion.div>

            {/* DESCRIPTION */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-12 flex max-w-[750px] flex-col gap-7 md:flex-row md:items-end"
            >
              <p className="max-w-[500px] text-base leading-relaxed text-white/65 md:text-lg">
                Un lieu où la cuisine, les cocktails, la musique et les nuits
                de Cotonou se rencontrent.
              </p>

              <Link
                href="#reservation"
                className="group flex w-fit items-center gap-3 rounded-full bg-[#ff0055] px-7 py-4 text-sm font-black uppercase tracking-[0.05em] shadow-[0_0_40px_rgba(255,0,85,0.35)] transition hover:scale-105"
              >
                Entrer dans la nuit

                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:rotate-45"
                />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* SIDE TEXT */}
        <div className="absolute bottom-10 right-6 z-10 hidden md:block">
          <div className="flex items-center gap-4 [writing-mode:vertical-rl]">
            <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-white/40">
              Music · Food · People · Energy
            </span>

            <span className="h-20 w-px bg-gradient-to-b from-transparent via-white/50 to-transparent" />
          </div>
        </div>

        {/* SCROLL */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        >
          <ArrowDown className="text-white/60" />
        </motion.div>
      </section>

      {/* ========================================================= */}
      {/* MARQUEE */}
      {/* ========================================================= */}

      <section className="relative z-10 overflow-hidden border-y border-white/10 bg-[#ff0055] py-5 text-black">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "linear",
          }}
          className="flex w-max items-center"
        >
          {[...Array(2)].map((_, index) => (
            <div key={index} className="flex items-center">
              {[
                "NUBI",
                "FOOD",
                "MUSIC",
                "NIGHT",
                "COTONOU",
                "ENERGY",
                "NUBI",
                "FOOD",
                "MUSIC",
                "NIGHT",
              ].map((item, i) => (
                <div key={i} className="flex items-center">
                  <span
                    className={`mx-8 text-2xl font-black tracking-[-0.04em] md:text-4xl ${
                      item === "NUBI" ? "font-revolve" : ""
                    }`}
                  >
                    {item}
                  </span>

                  <Sparkles size={24} />
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </section>

      {/* ========================================================= */}
      {/* INTRO */}
      {/* ========================================================= */}

      <section className="relative overflow-hidden bg-[#080808] py-28 md:py-40">
        <GlowOrb
          color="#7c3aed"
          className="right-[-20%] top-[10%] h-[450px] w-[450px]"
        />

        <GlowOrb
          color="#ff0055"
          className="bottom-[-20%] left-[-15%] h-[400px] w-[400px]"
        />

        <div className="relative z-10 mx-auto max-w-[1500px] px-5 md:px-10">
          <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-center">
            <div>
              <div className="mb-6 flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-[#00e5ff] shadow-[0_0_25px_#00e5ff]" />

                <span className="text-xs font-black uppercase tracking-[0.2em] text-white/40">
                  About <span className="font-revolve">NUBI</span>
                </span>
              </div>

              <h2 className="text-6xl font-black leading-[0.85] tracking-[-0.07em] md:text-8xl">
                NOT
                <br />
                JUST
                <br />
                <span className="text-[#ff0055]">A NIGHT.</span>
              </h2>
            </div>

            <div>
              <p className="max-w-[850px] text-3xl font-bold leading-[1.05] tracking-[-0.04em] text-white md:text-6xl">
                <span className="font-revolve">NUBI</span> est un espace où
                l'on vient manger, boire, danser, rencontrer et surtout{" "}
                <span className="text-[#7c3aed]">vivre la nuit.</span>
              </p>

              <div className="mt-12 grid gap-4 md:grid-cols-3">
                {[
                  ["01", "FOOD", "#ff0055"],
                  ["02", "MUSIC", "#7c3aed"],
                  ["03", "PEOPLE", "#00e5ff"],
                ].map(([number, label, color]) => (
                  <div
                    key={number}
                    className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] p-6"
                  >
                    <span
                      className="absolute -right-3 -top-6 text-8xl font-black opacity-10"
                      style={{ color }}
                    >
                      {number}
                    </span>

                    <span
                      className="relative z-10 text-xl font-black"
                      style={{ color }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* MENU */}
      {/* ========================================================= */}

      <section
        id="menu"
        className="relative overflow-hidden bg-[#0b0b0b] py-28 md:py-40"
      >
        <GlowOrb
          color="#ff8a00"
          className="left-[-15%] top-[20%] h-[450px] w-[450px]"
        />

        <div className="relative z-10 mx-auto max-w-[1500px] px-5 md:px-10">
          <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <span className="mb-5 block text-xs font-black uppercase tracking-[0.2em] text-[#ff8a00]">
                01 / Eat
              </span>

              <h2 className="text-7xl font-black leading-[0.8] tracking-[-0.07em] md:text-[10rem]">
                THE
                <br />
                MENU
              </h2>
            </div>

            <p className="max-w-[350px] text-sm leading-relaxed text-white/45">
              Des plats généreux pour commencer la soirée et des cocktails
              pour la prolonger.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {menuItems.map((item, index) => (
              <motion.article
                key={item.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{
                  y: -12,
                  rotate: index === 1 ? -1 : 1,
                }}
                className={`group relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#111] ${
                  index === 1 ? "md:-translate-y-10" : ""
                }`}
              >
                <div className="relative aspect-[0.9] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

                  <div
                    className="absolute left-5 top-5 rounded-full px-4 py-2 text-xs font-black uppercase text-black"
                    style={{ backgroundColor: item.color }}
                  >
                    0{index + 1}
                  </div>

                  <div className="absolute bottom-5 left-5 right-5">
                    <h3 className="text-5xl font-black tracking-[-0.06em]">
                      {item.name}
                    </h3>
                  </div>
                </div>

                <div className="p-6">
                  <p className="min-h-[75px] text-sm leading-relaxed text-white/45">
                    {item.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="text-sm font-bold">{item.price}</span>

                    <ArrowUpRight
                      size={20}
                      className="transition group-hover:rotate-45"
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* BIG IMAGE */}
      {/* ========================================================= */}

      <section className="relative min-h-[80vh] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=2400&q=95"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/45" />

        <div className="absolute inset-0 bg-gradient-to-r from-[#7c3aed]/60 via-transparent to-[#ff0055]/40 mix-blend-screen" />

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            whileHover={{
              scale: 1.08,
              rotate: 8,
            }}
            className="group flex h-36 w-36 cursor-pointer items-center justify-center rounded-full bg-[#ff0055] shadow-[0_0_80px_rgba(255,0,85,0.6)] md:h-48 md:w-48"
          >
            <Play
              fill="black"
              className="ml-2 text-black"
              size={45}
            />
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-5 right-5 md:left-10 md:right-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="max-w-[900px] text-6xl font-black leading-[0.8] tracking-[-0.07em] md:text-[9rem]">
              FEEL
              <br />
              THE
              <span className="text-[#00e5ff]"> NIGHT.</span>
            </h2>

            <span className="text-xs font-black uppercase tracking-[0.2em] text-white/60">
              <span className="font-revolve">NUBI</span> / COTONOU
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* GALLERY */}
      {/* ========================================================= */}

      <section
        id="gallery"
        className="relative overflow-hidden bg-[#050505] py-28 md:py-40"
      >
        <GlowOrb
          color="#00e5ff"
          className="right-[-10%] top-[10%] h-[400px] w-[400px]"
        />

        <div className="relative z-10 mx-auto max-w-[1500px] px-5 md:px-10">
          <div className="mb-20 flex items-end justify-between">
            <div>
              <span className="mb-5 block text-xs font-black uppercase tracking-[0.2em] text-[#00e5ff]">
                02 / Experience
              </span>

              <h2 className="text-7xl font-black tracking-[-0.07em] md:text-[9rem]">
                <span className="font-revolve">NUBI</span>
                <br />
                <span className="text-[#00e5ff]">NIGHTS</span>
              </h2>
            </div>

            <Instagram className="hidden md:block" size={35} />
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
            <div className="col-span-2 aspect-[0.8] overflow-hidden rounded-[2rem] md:col-span-5 md:aspect-[0.8]">
              <img
                src={gallery[0]}
                alt=""
                className="h-full w-full object-cover transition duration-700 hover:scale-105"
              />
            </div>

            <div className="col-span-1 mt-10 aspect-square overflow-hidden rounded-[2rem] md:col-span-3 md:mt-20">
              <img
                src={gallery[1]}
                alt=""
                className="h-full w-full object-cover transition duration-700 hover:scale-105"
              />
            </div>

            <div className="col-span-1 aspect-[0.8] overflow-hidden rounded-[2rem] md:col-span-4 md:aspect-[0.8]">
              <img
                src={gallery[2]}
                alt=""
                className="h-full w-full object-cover transition duration-700 hover:scale-105"
              />
            </div>

            <div className="col-span-2 ml-auto mt-4 aspect-[1.5] w-[80%] overflow-hidden rounded-[2rem] md:col-span-6 md:mt-[-100px]">
              <img
                src={gallery[3]}
                alt=""
                className="h-full w-full object-cover transition duration-700 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* RESERVATION */}
      {/* ========================================================= */}

      <section
        id="reservation"
        className="relative overflow-hidden bg-[#7c3aed] py-28 md:py-40"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_25%),radial-gradient(circle_at_80%_80%,rgba(255,0,85,0.5),transparent_30%)]" />

        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{
            duration: 8,
            repeat: Infinity,
          }}
          className="absolute right-[-100px] top-[-100px] h-[350px] w-[350px] rounded-full border-[50px] border-[#ff0055]"
        />

        <div className="relative z-10 mx-auto max-w-[1500px] px-5 md:px-10">
          <div className="grid gap-14 md:grid-cols-[1fr_0.7fr] md:items-end">
            <div>
              <span className="mb-5 block text-xs font-black uppercase tracking-[0.2em] text-white/70">
                03 / Book your night
              </span>

              <h2 className="text-7xl font-black leading-[0.78] tracking-[-0.08em] md:text-[10rem]">
                LET'S
                <br />
                GO
                <span className="text-[#ff0055]">.</span>
              </h2>
            </div>

            <div>
              <p className="mb-8 max-w-[450px] text-lg font-medium leading-relaxed text-white/80">
                Une table, un groupe, une soirée. Réservez votre espace et
                venez vivre <span className="font-revolve">NUBI</span>.
              </p>

              <button className="group flex items-center gap-4 rounded-full bg-black px-8 py-5 text-sm font-black uppercase tracking-[0.05em] transition hover:scale-105">
                <CalendarDays size={20} />
                Réserver une table

                <ArrowRight
                  size={20}
                  className="transition-transform group-hover:translate-x-2"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* LOCATION */}
      {/* ========================================================= */}

      <section
        id="location"
        className="relative overflow-hidden bg-[#050505] py-28 md:py-36"
      >
        <GlowOrb
          color="#ff0055"
          className="bottom-[-20%] right-[-10%] h-[400px] w-[400px]"
        />

        <div className="relative z-10 mx-auto max-w-[1500px] px-5 md:px-10">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <span className="mb-6 block text-xs font-black uppercase tracking-[0.2em] text-white/40">
                Find us
              </span>

              <h2 className="text-7xl font-black leading-[0.8] tracking-[-0.07em] md:text-[9rem]">
                SEE
                <br />
                YOU
                <br />
                <span className="text-[#ff0055]">THERE.</span>
              </h2>
            </div>

            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#101010] p-8 md:p-12">
              <div className="mb-10 flex h-20 w-20 items-center justify-center rounded-full bg-[#00e5ff] text-black shadow-[0_0_40px_rgba(0,229,255,0.35)]">
                <MapPin size={30} />
              </div>

              <h3 className="text-3xl font-black tracking-[-0.04em]">
                Cotonou
              </h3>

              <p className="mt-3 max-w-[400px] text-white/45">
                Retrouvez <span className="font-revolve">NUBI</span> au cœur
                de Cotonou pour vos soirées, dîners et événements.
              </p>

              <button className="mt-10 flex items-center gap-3 text-sm font-black uppercase tracking-[0.1em] text-[#00e5ff]">
                Voir l'itinéraire
                <ArrowUpRight size={18} />
              </button>

              <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full border-[35px] border-[#ff0055]/20" />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FOOTER */}
      {/* ========================================================= */}

      <footer className="relative overflow-hidden border-t border-white/10 bg-black py-14">
        <div className="mx-auto max-w-[1500px] px-5 md:px-10">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div>
              <Link
                href="/"
                aria-label="Retour à la page principale"
                className="inline-block"
              >
                <NubiLogo className="text-7xl md:text-[9rem]" />
              </Link>

              <p className="mt-5 max-w-[300px] text-sm leading-relaxed text-white/35">
                Food. Music. People. Energy.
                <br />
                Cotonou after dark.
              </p>
            </div>

            <div className="flex flex-wrap gap-8">
              {/* PAGE PRINCIPALE */}
              <Link
                href="/"
                className="text-xs font-black uppercase tracking-[0.15em] text-white/50 transition hover:text-white"
              >
                Accueil
              </Link>

              <Link
                href="#"
                className="text-xs font-black uppercase tracking-[0.15em] text-white/50 transition hover:text-white"
              >
                Instagram
              </Link>

              <Link
                href="#"
                className="text-xs font-black uppercase tracking-[0.15em] text-white/50 transition hover:text-white"
              >
                TikTok
              </Link>

              <Link
                href="#"
                className="text-xs font-black uppercase tracking-[0.15em] text-white/50 transition hover:text-white"
              >
                Contact
              </Link>
            </div>
          </div>

          <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-[10px] font-bold uppercase tracking-[0.15em] text-white/25 md:flex-row">
            <span>
              © {new Date().getFullYear()}{" "}
              <span className="font-revolve">NUBI</span>
            </span>

            <span>Cotonou · Benin</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
