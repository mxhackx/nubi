"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  FileText,
  Utensils,
} from "lucide-react";

function LostChefIllustration() {
  return (
    <svg
      viewBox="0 0 700 650"
      className="h-auto w-full"
      role="img"
      aria-label="Chef perdu dans les commandes"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* BACKGROUND ARCHITECTURE */}

      <g opacity="0.7" fill="none" stroke="#D8D5CE" strokeWidth="2">
        <path d="M65 540H635" />
        <path d="M95 170V540" />
        <path d="M605 170V540" />
        <path d="M95 170H605" />
      </g>

      {/* KITCHEN SHELF */}

      <g
        fill="none"
        stroke="#1A1A1A"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M85 190H270" />
        <path d="M430 190H615" />
        <path d="M105 190V235" />
        <path d="M250 190V235" />
        <path d="M450 190V235" />
        <path d="M595 190V235" />
      </g>

      {/* LAMPS */}

      <g>
        <path
          d="M130 72V112"
          stroke="#171717"
          strokeWidth="5"
          strokeLinecap="round"
        />

        <path
          d="M103 112H157L169 151H91L103 112Z"
          fill="#171717"
        />

        <path
          d="M520 72V112"
          stroke="#171717"
          strokeWidth="5"
          strokeLinecap="round"
        />

        <path
          d="M493 112H547L559 151H481L493 112Z"
          fill="#171717"
        />
      </g>

      {/* PLATES ON SHELF */}

      <g
        fill="white"
        stroke="#1A1A1A"
        strokeWidth="3"
      >
        <ellipse cx="145" cy="244" rx="38" ry="8" />
        <ellipse cx="145" cy="252" rx="32" ry="6" />

        <ellipse cx="195" cy="244" rx="38" ry="8" />
        <ellipse cx="195" cy="252" rx="32" ry="6" />

        <ellipse cx="515" cy="244" rx="38" ry="8" />
        <ellipse cx="515" cy="252" rx="32" ry="6" />

        <ellipse cx="565" cy="244" rx="38" ry="8" />
        <ellipse cx="565" cy="252" rx="32" ry="6" />
      </g>

      {/* FLOATING ORDER 1 */}

      <g transform="rotate(-15 120 300)">
        <rect
          x="78"
          y="265"
          width="78"
          height="105"
          rx="2"
          fill="#FAF8F3"
          stroke="#1A1A1A"
          strokeWidth="3"
        />

        <path
          d="M92 288H142M92 302H137M92 316H145M92 330H128"
          stroke="#77736B"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <circle cx="96" cy="347" r="4" fill="#1A1A1A" />
        <path
          d="M107 347H137"
          stroke="#77736B"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      {/* FLOATING ORDER 2 */}

      <g transform="rotate(13 570 300)">
        <rect
          x="535"
          y="270"
          width="78"
          height="105"
          rx="2"
          fill="#FAF8F3"
          stroke="#1A1A1A"
          strokeWidth="3"
        />

        <path
          d="M549 293H599M549 307H594M549 321H602M549 335H585"
          stroke="#77736B"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <circle cx="553" cy="352" r="4" fill="#1A1A1A" />
        <path
          d="M564 352H594"
          stroke="#77736B"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      {/* CHEF BODY */}

      {/* torso */}
      <path
        d="M270 425
           C275 385 300 363 350 363
           C400 363 425 385 430 425
           L455 548
           H245
           Z"
        fill="#171717"
      />

      {/* chef jacket */}
      <path
        d="M285 380
           C303 365 327 358 350 358
           C373 358 397 365 415 380
           L395 470
           H305
           Z"
        fill="#F7F6F1"
        stroke="#171717"
        strokeWidth="4"
      />

      {/* apron */}
      <path
        d="M285 408H415L430 548H270L285 408Z"
        fill="#171717"
      />

      {/* apron strings */}
      <path
        d="M285 430C260 465 258 495 278 520"
        fill="none"
        stroke="#B4AEA2"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <path
        d="M415 430C440 465 442 495 422 520"
        fill="none"
        stroke="#B4AEA2"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* neck */}
      <path
        d="M328 345V370H372V345"
        fill="#7D4E35"
        stroke="#171717"
        strokeWidth="3"
      />

      {/* FACE */}

      <ellipse
        cx="350"
        cy="292"
        rx="67"
        ry="76"
        fill="#8C563A"
        stroke="#171717"
        strokeWidth="4"
      />

      {/* EAR */}

      <ellipse
        cx="285"
        cy="301"
        rx="12"
        ry="18"
        fill="#8C563A"
        stroke="#171717"
        strokeWidth="3"
      />

      <ellipse
        cx="415"
        cy="301"
        rx="12"
        ry="18"
        fill="#8C563A"
        stroke="#171717"
        strokeWidth="3"
      />

      {/* HAIR */}

      <path
        d="M292 270
           C291 228 320 204 353 207
           C387 208 411 232 412 270
           C395 252 374 247 350 251
           C329 248 309 255 292 270Z"
        fill="#171717"
      />

      {/* EYEBROWS */}

      <path
        d="M312 288C324 280 335 280 343 286"
        fill="none"
        stroke="#171717"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <path
        d="M357 286C367 280 378 281 389 288"
        fill="none"
        stroke="#171717"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* EYES */}

      <ellipse cx="328" cy="299" rx="5" ry="6" fill="#171717" />
      <ellipse cx="374" cy="299" rx="5" ry="6" fill="#171717" />

      {/* NOSE */}

      <path
        d="M350 300C346 316 344 323 352 326C357 327 361 325 364 323"
        fill="none"
        stroke="#171717"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* BEARD */}

      <path
        d="M308 332
           C319 355 337 365 351 365
           C368 365 387 353 395 331
           C379 340 365 343 350 342
           C334 343 321 339 308 332Z"
        fill="#171717"
      />

      {/* MOUTH */}

      <path
        d="M337 329C345 333 354 333 363 329"
        fill="none"
        stroke="#E5C8B5"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* CHEF HAT */}

      <path
        d="M298 249
           C280 239 280 215 300 207
           C297 184 318 168 338 178
           C347 155 376 156 382 181
           C406 172 423 192 415 214
           C435 223 429 246 411 251
           Z"
        fill="#F7F6F1"
        stroke="#171717"
        strokeWidth="4"
      />

      <path
        d="M305 245H410"
        stroke="#171717"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* LEFT ARM — HAND ON HEAD */}

      <path
        d="M295 394
           C273 388 254 367 249 337
           L238 282
           C235 267 246 255 259 258
           C269 260 273 268 274 280
           L281 327
           C285 345 298 358 312 367
           Z"
        fill="#8C563A"
        stroke="#171717"
        strokeWidth="4"
      />

      {/* hand */}
      <path
        d="M240 283
           C229 274 224 261 229 250
           C234 239 247 239 253 249
           L265 269
           C269 277 261 286 252 287Z"
        fill="#8C563A"
        stroke="#171717"
        strokeWidth="4"
      />

      {/* fingers */}
      <path
        d="M233 253L227 241
           M241 250L238 236
           M250 250L249 236"
        stroke="#171717"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* RIGHT ARM */}

      <path
        d="M405 391
           C433 391 454 408 469 437
           L486 473
           C492 485 486 498 475 503
           C463 508 452 501 447 490
           L426 456
           C417 443 405 434 392 431
           Z"
        fill="#8C563A"
        stroke="#171717"
        strokeWidth="4"
      />

      {/* HAND HOLDING ORDER */}

      <path
        d="M471 468
           C482 459 495 463 501 474
           C507 485 501 498 489 502
           L469 506
           C458 507 451 496 455 487Z"
        fill="#8C563A"
        stroke="#171717"
        strokeWidth="4"
      />

      {/* ORDER IN HAND */}

      <g transform="rotate(9 505 435)">
        <rect
          x="475"
          y="386"
          width="76"
          height="108"
          fill="#FAF8F3"
          stroke="#171717"
          strokeWidth="4"
        />

        <path
          d="M489 410H537M489 424H531M489 438H540M489 452H524"
          stroke="#77736B"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          d="M489 470H516"
          stroke="#171717"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* TABLE */}

      <path
        d="M165 548H535"
        stroke="#171717"
        strokeWidth="9"
        strokeLinecap="round"
      />

      <path
        d="M205 548L185 585M495 548L515 585"
        stroke="#171717"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* PLATES */}

      <g fill="white" stroke="#171717" strokeWidth="3">
        <ellipse cx="165" cy="535" rx="52" ry="10" />
        <ellipse cx="165" cy="526" rx="44" ry="8" />

        <ellipse cx="545" cy="535" rx="52" ry="10" />
        <ellipse cx="545" cy="526" rx="44" ry="8" />
      </g>

      {/* STACK OF PLATES */}

      <g fill="white" stroke="#171717" strokeWidth="3">
        <ellipse cx="590" cy="480" rx="45" ry="8" />
        <ellipse cx="590" cy="469" rx="45" ry="8" />
        <ellipse cx="590" cy="458" rx="45" ry="8" />
        <ellipse cx="590" cy="447" rx="45" ry="8" />
        <ellipse cx="590" cy="436" rx="45" ry="8" />
      </g>

      {/* FLOATING UTENSILS */}

      <g
        fill="none"
        stroke="#171717"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M200 400L225 375" />
        <path d="M225 375L236 380" />
        <path d="M225 375L224 364" />

        <path d="M525 325L548 302" />
        <path d="M548 302L559 307" />
        <path d="M548 302L547 291" />
      </g>

      {/* CONFUSION SYMBOLS */}

      <g
        fill="#171717"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
      >
        <text x="192" y="215" fontSize="38">
          ?
        </text>

        <text x="450" y="175" fontSize="30">
          ?
        </text>

        <text x="560" y="395" fontSize="28">
          ?
        </text>
      </g>

      {/* LITTLE MOTION LINES */}

      <g
        fill="none"
        stroke="#AAA59C"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M173 280L161 270" />
        <path d="M175 292L158 291" />

        <path d="M535 230L548 220" />
        <path d="M540 242L557 239" />

        <path d="M216 430L202 440" />
        <path d="M486 350L499 341" />
      </g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white text-black">
      {/* HEADER */}
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="text-2xl font-bold tracking-[-0.06em]"
          >
            NUBI
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            <Link
              href="/"
              className="transition-opacity hover:opacity-50"
            >
              Accueil
            </Link>

            <Link
              href="/menu"
              className="transition-opacity hover:opacity-50"
            >
              Menu
            </Link>

            <Link
              href="/events"
              className="transition-opacity hover:opacity-50"
            >
              Événements
            </Link>

            <Link
              href="/about"
              className="transition-opacity hover:opacity-50"
            >
              À propos
            </Link>
          </nav>

          <Link
            href="/book"
            className="inline-flex items-center gap-2 bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Réserver
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* CONTENT */}
      <section className="mx-auto flex min-h-[calc(100vh-76px)] max-w-[1440px] items-center px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 xl:gap-24">
          {/* ILLUSTRATION */}
          <div className="relative">
            <LostChefIllustration />

            {/* SMALL LABEL */}
            <div className="absolute bottom-3 left-5 flex items-center gap-2 text-xs text-neutral-400">
              <span className="h-px w-8 bg-neutral-300" />
              <span>NUBI · Cotonou</span>
            </div>
          </div>

          {/* TEXT */}
          <div className="max-w-[600px] lg:border-l lg:border-black lg:pl-12">
            <div className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
              <ChefHat size={16} strokeWidth={1.8} />
              Oups...
            </div>

            <div className="mb-7">
              <span className="block text-[clamp(7rem,14vw,11rem)] font-semibold leading-[0.72] tracking-[-0.09em]">
                404
              </span>
            </div>

            <h1 className="max-w-[560px] text-3xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-4xl lg:text-[3.2rem]">
              Même le chef s'est perdu dans les commandes !
            </h1>

            <p className="mt-6 max-w-[500px] text-base leading-7 text-neutral-500">
              La page que vous cherchez semble introuvable.
              Mais pas de panique, notre équipe est déjà en
              train de remettre tout en ordre.
            </p>

            {/* ACTIONS */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="group inline-flex h-14 items-center justify-center gap-3 bg-black px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                <ArrowLeft
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />

                Retour à l'accueil
              </Link>

              <Link
                href="/book"
                className="inline-flex h-14 items-center justify-center gap-3 border border-neutral-300 px-6 text-sm font-medium transition-colors hover:border-black"
              >
                Réserver une table
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* QUICK LINKS */}
            <div className="mt-10 border-t border-neutral-200 pt-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-400">
                Explorer
              </p>

              <div className="flex flex-wrap gap-x-7 gap-y-4">
                <Link
                  href="/menu"
                  className="group inline-flex items-center gap-2 text-sm font-medium"
                >
                  <Utensils size={15} />
                  Menu
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/events"
                  className="group inline-flex items-center gap-2 text-sm font-medium"
                >
                  <FileText size={15} />
                  Événements
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2 text-sm font-medium"
                >
                  À propos
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-black">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-6 text-xs text-neutral-400 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <span>
            © {new Date().getFullYear()} NUBI. Tous droits réservés.
          </span>

          <span>Cotonou, Bénin</span>
        </div>
      </footer>
    </main>
  );
}
