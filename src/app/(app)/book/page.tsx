"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Users,
  CreditCard,
  Armchair,
  Loader2,
} from "lucide-react";
import {
  useMemo,
  useState,
  Suspense,
} from "react";
import { Canvas } from "@react-three/fiber";
import {
  Environment,
  Html,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

/* ============================================================
   TYPES
============================================================ */

type Step = 1 | 2 | 3 | 4 | 5 | 6;

interface GuestInfo {
  name: string;
  email: string;
  telephone: string;
  occasion: string;
  notes: string;
}

interface ChairData {
  id: number;
  position: [number, number, number];
  rotation: number;
  color: string;
}

/* ============================================================
   CONFIGURATION
============================================================ */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

/*
 * Montant de réservation.
 *
 * À remplacer par la vraie valeur venant
 * du backend Laravel lorsque FedaPay sera intégré.
 */
const RESERVATION_AMOUNT = 10000;
const CURRENCY = "XOF";

/* ============================================================
   BOOKING DATA
============================================================ */

const WEEK_DAYS = [
  "L",
  "M",
  "M",
  "J",
  "V",
  "S",
  "D",
];

const MONTHS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const TIME_SLOTS = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
  "22:30",
  "23:00",
];

const OCCASIONS = [
  "Aucune occasion particulière",
  "Anniversaire",
  "Dîner romantique",
  "Déjeuner professionnel",
  "Célébration",
  "Autre",
];

/* ============================================================
   ROOM CONFIGURATION
============================================================ */

const ROOM_WIDTH = 16;
const ROOM_DEPTH = 10;

const CHAIR_HEIGHT = 1.15;

const CHAIR_COLUMNS = 2;
const CHAIR_ROWS = 3;

const CHAIR_SPACING_X = 3;
const CHAIR_SPACING_Z = 2.4;

/* ============================================================
   HELPERS
============================================================ */

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getMonthDays(
  year: number,
  month: number
) {
  const firstDay = new Date(
    year,
    month,
    1
  );

  const lastDay = new Date(
    year,
    month + 1,
    0
  );

  const startOffset =
    (firstDay.getDay() + 6) % 7;

  const days: (Date | null)[] = [];

  for (
    let i = 0;
    i < startOffset;
    i++
  ) {
    days.push(null);
  }

  for (
    let day = 1;
    day <= lastDay.getDate();
    day++
  ) {
    days.push(
      new Date(year, month, day)
    );
  }

  return days;
}

function isSameDay(
  a: Date,
  b: Date
) {
  return (
    a.getFullYear() ===
      b.getFullYear() &&
    a.getMonth() ===
      b.getMonth() &&
    a.getDate() ===
      b.getDate()
  );
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat(
    "fr-FR"
  ).format(amount);
}

/* ============================================================
   MODEL NORMALIZATION
============================================================ */

function normalizeModel(
  scene: THREE.Object3D,
  targetHeight: number
) {
  const clone = scene.clone(true);

  clone.traverse((object) => {
    if (
      !(object instanceof THREE.Mesh)
    ) {
      return;
    }

    if (
      Array.isArray(object.material)
    ) {
      object.material =
        object.material.map(
          (material) =>
            material.clone()
        );
    } else {
      object.material =
        object.material.clone();
    }

    object.castShadow = true;
    object.receiveShadow = true;
  });

  const box =
    new THREE.Box3().setFromObject(
      clone
    );

  const size =
    new THREE.Vector3();

  box.getSize(size);

  if (size.y <= 0) {
    return clone;
  }

  const scale =
    targetHeight / size.y;

  clone.scale.setScalar(scale);

  const scaledBox =
    new THREE.Box3().setFromObject(
      clone
    );

  const center =
    new THREE.Vector3();

  scaledBox.getCenter(center);

  clone.position.x -= center.x;
  clone.position.z -= center.z;

  const finalBox =
    new THREE.Box3().setFromObject(
      clone
    );

  clone.position.y -= finalBox.min.y;

  return clone;
}

/* ============================================================
   CHAIR MODEL
============================================================ */

function ChairModel({
  chair,
  selected,
  onSelect,
}: {
  chair: ChairData;
  selected: boolean;
  onSelect: () => void;
}) {
  const { scene } =
    useGLTF(
      "/models/chair.glb"
    );

  const model = useMemo(() => {
    const clone =
      normalizeModel(
        scene,
        CHAIR_HEIGHT
      );

    clone.traverse(
      (object) => {
        if (
          !(
            object instanceof
            THREE.Mesh
          )
        ) {
          return;
        }

        const materials =
          Array.isArray(
            object.material
          )
            ? object.material
            : [object.material];

        materials.forEach(
          (material) => {
            if (
              !("color" in material)
            ) {
              return;
            }

            const mat =
              material as THREE.MeshStandardMaterial;

            mat.color.set(
              chair.color
            );

            mat.roughness = 0.55;
            mat.metalness = 0;
          }
        );
      }
    );

    return clone;
  }, [scene, chair.color]);

  return (
    <group
      position={chair.position}
      rotation={[
        0,
        -Math.PI / 2,
        0,
      ]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor =
          "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor =
          "default";
      }}
    >
      <primitive object={model} />

      {selected && (
        <>
          <mesh
            rotation={[
              -Math.PI / 2,
              0,
              0,
            ]}
            position={[
              0,
              0.015,
              0,
            ]}
          >
            <ringGeometry
              args={[
                0.7,
                0.8,
                48,
              ]}
            />

            <meshBasicMaterial
              color="#344054"
              transparent
              opacity={0.95}
            />
          </mesh>

          <Html
            position={[
              0,
              1.45,
              0,
            ]}
            center
          >
            <div className="whitespace-nowrap border border-neutral-200 bg-white px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#111214] shadow-lg">
              Chaise #{chair.id}
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

/* ============================================================
   FLOOR
============================================================ */

function Floor() {
  const { scene } =
    useGLTF(
      "/models/floor.glb"
    );

  const model = useMemo(() => {
    const clone =
      scene.clone(true);

    clone.traverse(
      (object) => {
        if (
          object instanceof
          THREE.Mesh
        ) {
          object.receiveShadow =
            true;

          object.castShadow =
            false;
        }
      }
    );

    const box =
      new THREE.Box3().setFromObject(
        clone
      );

    const size =
      new THREE.Vector3();

    box.getSize(size);

    if (
      size.x <= 0 ||
      size.z <= 0
    ) {
      return clone;
    }

    const scaleX =
      ROOM_WIDTH / size.x;

    const scaleZ =
      ROOM_DEPTH / size.z;

    const scale = Math.min(
      scaleX,
      scaleZ
    );

    clone.scale.setScalar(scale);

    const scaledBox =
      new THREE.Box3().setFromObject(
        clone
      );

    const center =
      new THREE.Vector3();

    scaledBox.getCenter(center);

    clone.position.x -= center.x;
    clone.position.z -= center.z;

    const finalBox =
      new THREE.Box3().setFromObject(
        clone
      );

    clone.position.y -=
      finalBox.min.y;

    return clone;
  }, [scene]);

  return (
    <primitive object={model} />
  );
}

/* ============================================================
   BAR
============================================================ */

function Bar() {
  const { scene } =
    useGLTF(
      "/models/bar.glb"
    );

  const model = useMemo(() => {
    const clone =
      scene.clone(true);

    clone.traverse(
      (object) => {
        if (
          object instanceof
          THREE.Mesh
        ) {
          object.castShadow =
            true;

          object.receiveShadow =
            true;
        }
      }
    );

    const box =
      new THREE.Box3().setFromObject(
        clone
      );

    const size =
      new THREE.Vector3();

    box.getSize(size);

    if (
      size.x <= 0 ||
      size.y <= 0 ||
      size.z <= 0
    ) {
      return clone;
    }

    const targetWidth = 2.8;

    const scale =
      targetWidth / size.x;

    clone.scale.setScalar(scale);

    const scaledBox =
      new THREE.Box3().setFromObject(
        clone
      );

    const center =
      new THREE.Vector3();

    scaledBox.getCenter(center);

    clone.position.x -= center.x;
    clone.position.z -= center.z;

    const finalBox =
      new THREE.Box3().setFromObject(
        clone
      );

    clone.position.y -=
      finalBox.min.y;

    return clone;
  }, [scene]);

  return (
    <group
      position={[
        0,
        0,
        3.4,
      ]}
      rotation={[
        0,
        Math.PI,
        0,
      ]}
    >
      <primitive object={model} />
    </group>
  );
}

/* ============================================================
   LOADER
============================================================ */

function SceneLoader() {
  return (
    <Html center>
      <div className="whitespace-nowrap border border-neutral-200 bg-white px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500 shadow-xl">
        Chargement de la salle...
      </div>
    </Html>
  );
}

/* ============================================================
   ROOM SCENE
============================================================ */

function RoomScene({
  chairs,
  selectedChair,
  onSelectChair,
}: {
  chairs: ChairData[];
  selectedChair: number | null;
  onSelectChair: (
    id: number
  ) => void;
}) {
  return (
    <Canvas
      shadows
      camera={{
        position: [
          11,
          8,
          13,
        ],
        fov: 45,
        near: 0.01,
        far: 100,
      }}
      gl={{
        antialias: true,
        powerPreference:
          "high-performance",
      }}
      dpr={[1, 1.5]}
    >
      <color
        attach="background"
        args={[
          "#eef0f1",
        ]}
      />

      <Suspense
        fallback={
          <SceneLoader />
        }
      >
        <ambientLight
          intensity={1.7}
        />

        <directionalLight
          position={[
            5,
            10,
            5,
          ]}
          intensity={3}
          castShadow
          shadow-mapSize-width={
            2048
          }
          shadow-mapSize-height={
            2048
          }
          shadow-camera-near={
            0.1
          }
          shadow-camera-far={
            50
          }
          shadow-camera-left={
            -15
          }
          shadow-camera-right={
            15
          }
          shadow-camera-top={
            15
          }
          shadow-camera-bottom={
            -15
          }
        />

        <directionalLight
          position={[
            -5,
            6,
            -4,
          ]}
          intensity={1.2}
        />

        <Environment
          files="https://raw.githubusercontent.com/pmndrs/drei-assets/456060a26bbeb8fdf79326f224b6d99b8bcce736/hdri/studio_small_03_1k.hdr"
          background={false}
        />

        <Floor />

        <Bar />

        {chairs.map(
          (chair) => (
            <ChairModel
              key={chair.id}
              chair={chair}
              selected={
                selectedChair ===
                chair.id
              }
              onSelect={() =>
                onSelectChair(
                  chair.id
                )
              }
            />
          )
        )}

        <mesh
          rotation={[
            -Math.PI / 2,
            0,
            0,
          ]}
          position={[
            0,
            -0.012,
            0,
          ]}
          receiveShadow
        >
          <planeGeometry
            args={[
              ROOM_WIDTH,
              ROOM_DEPTH,
            ]}
          />

          <shadowMaterial
            opacity={0.1}
          />
        </mesh>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={5}
          maxDistance={25}
          maxPolarAngle={
            Math.PI / 2.05
          }
          target={[
            0,
            0.8,
            0,
          ]}
        />
      </Suspense>
    </Canvas>
  );
}

/* ============================================================
   MAIN PAGE
============================================================ */

export default function BookingPage() {
  /* ==========================================================
     TODAY
  ========================================================== */

  const today = useMemo(() => {
    const date =
      new Date();

    date.setHours(
      0,
      0,
      0,
      0
    );

    return date;
  }, []);

  /* ==========================================================
     STATE
  ========================================================== */

  const [step, setStep] =
    useState<Step>(1);

  const [
    calendarDate,
    setCalendarDate,
  ] = useState(
    new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    )
  );

  const [
    selectedDate,
    setSelectedDate,
  ] = useState<Date | null>(
    null
  );

  const [
    selectedTime,
    setSelectedTime,
  ] = useState("");

  const [
    guests,
    setGuests,
  ] = useState(2);

  const [
    selectedChair,
    setSelectedChair,
  ] = useState<number | null>(
    null
  );

  const [
    chairs,
    setChairs,
  ] = useState<ChairData[]>(
    () => {
      const result: ChairData[] =
        [];

      for (
        let row = 0;
        row < CHAIR_ROWS;
        row++
      ) {
        for (
          let column = 0;
          column <
          CHAIR_COLUMNS;
          column++
        ) {
          const id =
            row *
              CHAIR_COLUMNS +
            column +
            1;

          const x =
            (column -
              (CHAIR_COLUMNS -
                1) /
                2) *
            CHAIR_SPACING_X;

          const z =
            (row -
              (CHAIR_ROWS -
                1) /
                2) *
              CHAIR_SPACING_Z -
            1;

          result.push({
            id,
            position: [
              x,
              0,
              z,
            ],
            rotation: 0,
            color:
              "#171717",
          });
        }
      }

      return result;
    }
  );

  const [
    guestInfo,
    setGuestInfo,
  ] = useState<GuestInfo>({
    name: "",
    email: "",
    telephone: "",
    occasion:
      OCCASIONS[0],
    notes: "",
  });

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [
    isStartingPayment,
    setIsStartingPayment,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [
    bookingReference,
    setBookingReference,
  ] = useState("");

  /* ==========================================================
     CALENDAR
  ========================================================== */

  const days = useMemo(
    () =>
      getMonthDays(
        calendarDate.getFullYear(),
        calendarDate.getMonth()
      ),
    [calendarDate]
  );

  const canGoPreviousMonth =
    useMemo(() => {
      const currentMonth =
        new Date(
          today.getFullYear(),
          today.getMonth(),
          1
        );

      return (
        calendarDate >
        currentMonth
      );
    }, [
      calendarDate,
      today,
    ]);

  function previousMonth() {
    if (
      !canGoPreviousMonth
    ) {
      return;
    }

    setCalendarDate(
      new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() -
          1,
        1
      )
    );
  }

  function nextMonth() {
    setCalendarDate(
      new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() +
          1,
        1
      )
    );
  }

  function isPast(date: Date) {
    return date < today;
  }

  function isClosed(date: Date) {
    /*
     * Lundi fermé.
     *
     * À remplacer plus tard par
     * les horaires venant de Laravel.
     */
    return date.getDay() === 1;
  }

  function selectDate(
    date: Date
  ) {
    if (
      isPast(date) ||
      isClosed(date)
    ) {
      return;
    }

    setSelectedDate(date);
    setSelectedTime("");
    setSelectedChair(null);
  }

  /* ==========================================================
     GUESTS
  ========================================================== */

  function decreaseGuests() {
    setGuests((value) =>
      Math.max(
        1,
        value - 1
      )
    );
  }

  function increaseGuests() {
    setGuests((value) =>
      Math.min(
        12,
        value + 1
      )
    );
  }

  /* ==========================================================
     CHAIR
  ========================================================== */

  const selectedChairData =
    chairs.find(
      (chair) =>
        chair.id ===
        selectedChair
    );

  function resetChairs() {
    setSelectedChair(null);
  }

  /* ==========================================================
     STEP NAVIGATION
  ========================================================== */

  function goToTimeStep() {
    if (!selectedDate) {
      return;
    }

    setStep(2);
  }

  function goToChairStep() {
    if (!selectedTime) {
      return;
    }

    setStep(3);
  }

  function goToInformationStep() {
    if (!selectedChair) {
      return;
    }

    setStep(4);
  }

  function goToPaymentStep(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErrorMessage("");

    if (!selectedChair) {
      setErrorMessage(
        "Veuillez sélectionner une chaise."
      );
      return;
    }

    setStep(5);
  }

  /* ==========================================================
     CREATE BOOKING
  ========================================================== */

  async function startPayment() {
    if (
      !selectedDate ||
      !selectedTime ||
      !selectedChair
    ) {
      setErrorMessage(
        "Votre réservation est incomplète."
      );
      return;
    }

    setErrorMessage("");
    setIsStartingPayment(true);

    try {
      /*
       * Laravel devra recevoir quelque chose
       * de cette forme :
       *
       * POST /api/bookings
       *
       * {
       *   date,
       *   time,
       *   guests,
       *   chair_id,
       *   name,
       *   email,
       *   telephone,
       *   occasion,
       *   notes
       * }
       *
       * Laravel :
       * 1. vérifie la disponibilité
       * 2. crée la réservation
       * 3. crée la transaction FedaPay
       * 4. retourne payment_url
       */

      const response =
        await fetch(
          `${API_URL}/api/bookings`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
              Accept:
                "application/json",
            },
            credentials:
              "include",
            body: JSON.stringify({
              date:
                selectedDate
                  .toISOString()
                  .split("T")[0],

              time:
                selectedTime,

              guests,

              chair_id:
                selectedChair,

              name:
                guestInfo.name,

              email:
                guestInfo.email,

              telephone:
                guestInfo.telephone,

              occasion:
                guestInfo.occasion,

              notes:
                guestInfo.notes,

              amount:
                RESERVATION_AMOUNT,

              currency:
                CURRENCY,
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Impossible de créer la réservation."
        );
      }

      /*
       * Référence de réservation
       */
      if (
        data.booking_reference
      ) {
        setBookingReference(
          data.booking_reference
        );
      }

      /*
       * IMPORTANT :
       *
       * Laravel doit retourner :
       *
       * {
       *   booking_reference: "NUB-000123",
       *   payment_url: "..."
       * }
       *
       * On redirige ensuite vers
       * la page de paiement FedaPay.
       */

      if (data.payment_url) {
        window.location.href =
          data.payment_url;

        return;
      }

      /*
       * Si le backend ne renvoie
       * pas encore payment_url,
       * on reste sur la confirmation
       * pour faciliter le développement.
       */

      setStep(6);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue."
      );
    } finally {
      setIsStartingPayment(
        false
      );
    }
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen bg-white text-[#111214]">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="border-b border-neutral-200">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-6 sm:px-10 lg:px-16">

          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400 transition hover:text-[#111214]"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />

            Retour
          </Link>

          <div className="text-center">
            <p className="text-sm font-semibold tracking-[-0.04em]">
              NUBI
            </p>

            <p className="mt-0.5 text-[8px] uppercase tracking-[0.3em] text-neutral-400">
              Réservation
            </p>
          </div>

          <Link
            href="/contact"
            className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400 transition hover:text-[#111214]"
          >
            Contact
          </Link>

        </div>
      </header>

      {/* ======================================================
          INTRO
      ====================================================== */}

      <section className="border-b border-neutral-200">
        <div className="mx-auto max-w-[1600px] px-6 pb-12 pt-12 sm:px-10 lg:px-16 lg:pb-16 lg:pt-16">

          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#344054]" />

            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#344054]">
              Votre table chez NUBI
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <h1 className="text-[clamp(3.5rem,7vw,7rem)] font-medium leading-[0.82] tracking-[-0.08em]">
              Réserver
              <br />

              <span className="text-neutral-300">
                une table.
              </span>
            </h1>

            <p className="max-w-sm text-sm leading-7 text-neutral-500 lg:pb-2">
              Configurez votre espace,
              choisissez votre date,
              votre horaire et votre
              chaise puis confirmez
              votre réservation.
            </p>

          </div>
        </div>
      </section>

      {/* ======================================================
          PROGRESS
      ====================================================== */}

      <section className="border-b border-neutral-200">
        <div className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-16">

          <div className="flex overflow-x-auto">

            {[
              ["01", "Date"],
              ["02", "Horaire"],
              ["03", "Chaise"],
              ["04", "Informations"],
              ["05", "Paiement"],
              ["06", "Confirmation"],
            ].map(
              ([number, label], index) => {
                const currentStep =
                  index + 1;

                const active =
                  step ===
                  currentStep;

                const completed =
                  step >
                  currentStep;

                return (
                  <div
                    key={number}
                    className={`relative flex min-w-[120px] items-center gap-3 border-r border-neutral-200 px-5 py-5 first:border-l sm:min-w-[145px] sm:px-7 ${
                      active
                        ? "text-[#111214]"
                        : completed
                        ? "text-neutral-500"
                        : "text-neutral-300"
                    }`}
                  >

                    <span className="text-[9px] font-semibold tracking-[0.15em]">
                      {completed ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        number
                      )}
                    </span>

                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">
                      {label}
                    </span>

                    {active && (
                      <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#344054]" />
                    )}

                  </div>
                );
              }
            )}

          </div>
        </div>
      </section>

      {/* ======================================================
          3D + BOOKING
      ====================================================== */}

      <section className="bg-[#f6f7f8]">

        <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[minmax(0,1fr)_420px]">

          {/* ====================================================
              3D
          ==================================================== */}

          <div className="relative min-h-[680px] border-b border-neutral-200 bg-[#eef0f1] lg:border-b-0 lg:border-r">

            <div className="absolute left-6 top-6 z-10 sm:left-10 sm:top-10">

              <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
                Visualisation
              </p>

              <h2 className="mt-2 text-xl font-medium tracking-[-0.04em]">
                Votre espace
              </h2>

            </div>

            {/* ==================================================
                SELECTED CHAIR MESSAGE
            ================================================== */}

            {selectedChairData && (
              <div className="absolute left-6 top-[90px] z-10 sm:left-10">

                <div className="flex items-center gap-3 border border-neutral-200 bg-white px-4 py-3 shadow-sm">

                  <div className="flex h-8 w-8 items-center justify-center bg-[#111214] text-white">
                    <Armchair className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                      Votre choix
                    </p>

                    <p className="mt-0.5 text-xs font-semibold">
                      Chaise #
                      {selectedChairData.id}
                    </p>
                  </div>

                </div>

              </div>
            )}

            {/* ==================================================
                INSTRUCTIONS
            ================================================== */}

            <div className="absolute bottom-6 left-6 z-10 flex items-center gap-3 bg-white/90 px-4 py-3 text-[9px] uppercase tracking-[0.16em] text-neutral-400 backdrop-blur sm:bottom-10 sm:left-10">

              <span className="h-1.5 w-1.5 rounded-full bg-[#344054]" />

              Cliquez sur une chaise
              pour la sélectionner

            </div>

            {/* ==================================================
                RESET
            ================================================== */}

            <button
              type="button"
              onClick={resetChairs}
              className="absolute right-6 top-6 z-10 inline-flex h-10 items-center gap-2 border border-neutral-200 bg-white px-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-500 transition hover:border-neutral-400 hover:text-[#111214] sm:right-10 sm:top-10"
            >
              <RotateCcw className="h-3.5 w-3.5" />

              Réinitialiser
            </button>

            {/* ==================================================
                CANVAS
            ================================================== */}

            <div className="h-[680px] w-full">

              <RoomScene
                chairs={chairs}
                selectedChair={
                  selectedChair
                }
                onSelectChair={
                  setSelectedChair
                }
              />

            </div>

            {/* ==================================================
                SELECTED CHAIR PANEL
            ================================================== */}

            <div className="absolute bottom-6 right-6 z-10 w-[250px] sm:bottom-10 sm:right-10">

              {selectedChairData ? (
                <div className="border border-neutral-200 bg-white p-5 shadow-[0_20px_60px_rgba(0,0,0,0.08)]">

                  <div className="flex items-start justify-between">

                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                        Chaise sélectionnée
                      </p>

                      <p className="mt-1 text-lg font-semibold tracking-[-0.03em]">
                        Chaise #
                        {selectedChairData.id}
                      </p>
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center border border-neutral-200">
                      <Armchair className="h-4 w-4" />
                    </div>

                  </div>

                  <p className="mt-4 text-xs leading-5 text-neutral-500">
                    Cette chaise sera
                    associée à votre
                    réservation.
                  </p>

                  {step === 3 && (
                    <button
                      type="button"
                      onClick={
                        goToInformationStep
                      }
                      className="group mt-5 flex w-full items-center justify-center gap-3 bg-[#111214] px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#344054]"
                    >
                      Choisir cette chaise

                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  )}

                </div>
              ) : (
                <div className="border border-neutral-200 bg-white/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.06)] backdrop-blur">

                  <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center bg-[#f1f1ef]">
                      <Armchair className="h-4 w-4 text-neutral-500" />
                    </div>

                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                        Choix de la chaise
                      </p>

                      <p className="mt-1 text-xs text-neutral-500">
                        Sélectionnez votre
                        place dans la salle.
                      </p>
                    </div>

                  </div>

                </div>
              )}

            </div>

          </div>

          {/* ====================================================
              BOOKING PANEL
          ==================================================== */}

          <aside className="bg-[#f6f7f8]">

            <div className="p-6 sm:p-10 lg:sticky lg:top-0 lg:p-10">

              {/* ==================================================
                  STEP 1 — DATE
              ================================================== */}

              {step === 1 && (
                <>
                  <StepLabel
                    number="01"
                    label="Date"
                  />

                  <h2 className="mt-3 text-3xl font-medium tracking-[-0.05em]">
                    Choisissez votre date
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-neutral-400">
                    Sélectionnez le jour
                    de votre visite.
                  </p>

                  <div className="mt-8 border border-neutral-200 bg-white">

                    <div className="flex items-center justify-between border-b border-neutral-200 p-4">

                      <button
                        type="button"
                        onClick={
                          previousMonth
                        }
                        disabled={
                          !canGoPreviousMonth
                        }
                        className="flex h-8 w-8 items-center justify-center text-neutral-400 transition hover:bg-neutral-50 disabled:text-neutral-200"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <p className="text-sm font-semibold">
                        {
                          MONTHS[
                            calendarDate.getMonth()
                          ]
                        }{" "}
                        {
                          calendarDate.getFullYear()
                        }
                      </p>

                      <button
                        type="button"
                        onClick={
                          nextMonth
                        }
                        className="flex h-8 w-8 items-center justify-center text-neutral-400 transition hover:bg-neutral-50"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                    </div>

                    <div className="grid grid-cols-7 p-3">

                      {WEEK_DAYS.map(
                        (day, index) => (
                          <div
                            key={`${day}-${index}`}
                            className="pb-2 text-center text-[8px] font-semibold uppercase tracking-[0.12em] text-neutral-400"
                          >
                            {day}
                          </div>
                        )
                      )}

                      {days.map(
                        (
                          date,
                          index
                        ) => {
                          if (!date) {
                            return (
                              <div
                                key={`empty-${index}`}
                                className="aspect-square"
                              />
                            );
                          }

                          const disabled =
                            isPast(
                              date
                            ) ||
                            isClosed(
                              date
                            );

                          const selected =
                            selectedDate &&
                            isSameDay(
                              date,
                              selectedDate
                            );

                          return (
                            <button
                              type="button"
                              key={date.toISOString()}
                              disabled={
                                disabled
                              }
                              onClick={() =>
                                selectDate(
                                  date
                                )
                              }
                              className={`m-0.5 aspect-square border text-xs transition ${
                                selected
                                  ? "border-[#344054] bg-[#344054] text-white"
                                  : disabled
                                  ? "border-transparent text-neutral-200"
                                  : "border-transparent hover:border-neutral-300 hover:bg-neutral-50"
                              }`}
                            >
                              {date.getDate()}
                            </button>
                          );
                        }
                      )}

                    </div>
                  </div>

                  {/* GUESTS */}

                  <div className="mt-5 border border-neutral-200 bg-white p-5">

                    <div className="flex items-center justify-between">

                      <div>

                        <p className="text-xs font-semibold">
                          Nombre de personnes
                        </p>

                        <p className="mt-1 text-[10px] text-neutral-400">
                          Jusqu'à 12 personnes
                        </p>

                      </div>

                      <div className="flex h-9 items-center border border-neutral-200">

                        <button
                          type="button"
                          onClick={
                            decreaseGuests
                          }
                          disabled={
                            guests <= 1
                          }
                          className="flex h-full w-9 items-center justify-center border-r border-neutral-200 text-neutral-400 disabled:text-neutral-200"
                        >
                          <Minus className="h-3 w-3" />
                        </button>

                        <div className="w-10 text-center text-xs font-semibold">
                          {guests}
                        </div>

                        <button
                          type="button"
                          onClick={
                            increaseGuests
                          }
                          disabled={
                            guests >= 12
                          }
                          className="flex h-full w-9 items-center justify-center border-l border-neutral-200 text-neutral-400 disabled:text-neutral-200"
                        >
                          <Plus className="h-3 w-3" />
                        </button>

                      </div>

                    </div>

                  </div>

                  <button
                    type="button"
                    disabled={!selectedDate}
                    onClick={
                      goToTimeStep
                    }
                    className="group mt-5 flex w-full items-center justify-center gap-4 bg-[#111214] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054] disabled:cursor-not-allowed disabled:bg-neutral-200"
                  >
                    Choisir l'horaire

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </>
              )}

              {/* ==================================================
                  STEP 2 — TIME
              ================================================== */}

              {step === 2 && (
                <>
                  <BackButton
                    onClick={() =>
                      setStep(1)
                    }
                    label="Modifier la date"
                  />

                  <StepLabel
                    number="02"
                    label="Horaire"
                  />

                  <h2 className="mt-3 text-3xl font-medium tracking-[-0.05em]">
                    Choisissez l'horaire
                  </h2>

                  {selectedDate && (
                    <div className="mt-5 flex items-center gap-3 text-xs text-neutral-500">

                      <CalendarDays className="h-4 w-4 text-[#344054]" />

                      <span className="capitalize">
                        {formatDate(
                          selectedDate
                        )}
                      </span>

                    </div>
                  )}

                  <div className="mt-8">

                    <div className="mb-4 flex items-center gap-3">

                      <Clock3 className="h-4 w-4 text-neutral-400" />

                      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                        Horaires disponibles
                      </p>

                    </div>

                    <div className="grid grid-cols-3 gap-2">

                      {TIME_SLOTS.map(
                        (time) => {
                          const selected =
                            selectedTime ===
                            time;

                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() =>
                                setSelectedTime(
                                  time
                                )
                              }
                              className={`h-11 border text-xs transition ${
                                selected
                                  ? "border-[#344054] bg-[#344054] text-white"
                                  : "border-neutral-200 bg-white hover:border-neutral-400"
                              }`}
                            >
                              {time}
                            </button>
                          );
                        }
                      )}

                    </div>
                  </div>

                  <div className="mt-8 flex gap-3 border-t border-neutral-200 pt-6">

                    <button
                      type="button"
                      onClick={() =>
                        setStep(1)
                      }
                      className="flex-1 border border-neutral-200 bg-white px-4 py-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-500"
                    >
                      Retour
                    </button>

                    <button
                      type="button"
                      disabled={
                        !selectedTime
                      }
                      onClick={
                        goToChairStep
                      }
                      className="group flex flex-1 items-center justify-center gap-3 bg-[#111214] px-4 py-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-white disabled:bg-neutral-200"
                    >
                      Choisir ma chaise

                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                  </div>
                </>
              )}

              {/* ==================================================
                  STEP 3 — CHAIR
              ================================================== */}

              {step === 3 && (
                <>
                  <BackButton
                    onClick={() =>
                      setStep(2)
                    }
                    label="Modifier l'horaire"
                  />

                  <StepLabel
                    number="03"
                    label="Chaise"
                  />

                  <h2 className="mt-3 text-3xl font-medium tracking-[-0.05em]">
                    Choisissez votre place
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-neutral-400">
                    Cliquez directement sur
                    une chaise dans la
                    visualisation.
                  </p>

                  <div className="mt-7 border border-neutral-200 bg-white p-5">

                    <div className="flex items-start gap-4">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#f1f1ef]">
                        <Armchair className="h-5 w-5 text-[#111214]" />
                      </div>

                      <div>
                        <p className="text-xs font-semibold">
                          Votre place
                        </p>

                        <p className="mt-1 text-[11px] leading-5 text-neutral-400">
                          Une seule chaise peut
                          être sélectionnée pour
                          cette réservation.
                        </p>
                      </div>

                    </div>

                  </div>

                  {selectedChairData && (
                    <div className="mt-3 border border-[#344054] bg-white p-5">

                      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                        Chaise sélectionnée
                      </p>

                      <p className="mt-2 text-lg font-semibold">
                        Chaise #
                        {selectedChairData.id}
                      </p>

                      <p className="mt-1 text-xs text-neutral-400">
                        Cette place sera
                        enregistrée avec votre
                        réservation.
                      </p>

                    </div>
                  )}

                  <button
                    type="button"
                    disabled={
                      !selectedChair
                    }
                    onClick={
                      goToInformationStep
                    }
                    className="group mt-6 flex w-full items-center justify-center gap-4 bg-[#111214] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054] disabled:cursor-not-allowed disabled:bg-neutral-200"
                  >
                    Continuer

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </>
              )}

              {/* ==================================================
                  STEP 4 — INFORMATION
              ================================================== */}

              {step === 4 && (
                <>
                  <BackButton
                    onClick={() =>
                      setStep(3)
                    }
                    label="Modifier la chaise"
                  />

                  <StepLabel
                    number="04"
                    label="Informations"
                  />

                  <h2 className="mt-3 text-3xl font-medium tracking-[-0.05em]">
                    Vos informations
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-neutral-400">
                    Nous utiliserons ces
                    informations pour
                    confirmer votre
                    réservation.
                  </p>

                  <form
                    onSubmit={
                      goToPaymentStep
                    }
                    className="mt-8 space-y-5"
                  >

                    {/* NAME */}

                    <div>

                      <label
                        htmlFor="booking-name"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400"
                      >
                        Nom complet
                      </label>

                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={
                          guestInfo.name
                        }
                        onChange={(e) =>
                          setGuestInfo(
                            {
                              ...guestInfo,
                              name: e
                                .target
                                .value,
                            }
                          )
                        }
                        placeholder="Votre nom"
                        className="h-12 w-full border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-[#344054]"
                      />

                    </div>

                    {/* EMAIL */}

                    <div>

                      <label
                        htmlFor="booking-email"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400"
                      >
                        Email
                      </label>

                      <input
                        id="booking-email"
                        type="email"
                        required
                        value={
                          guestInfo.email
                        }
                        onChange={(e) =>
                          setGuestInfo(
                            {
                              ...guestInfo,
                              email: e
                                .target
                                .value,
                            }
                          )
                        }
                        placeholder="vous@exemple.com"
                        className="h-12 w-full border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-[#344054]"
                      />

                    </div>

                    {/* PHONE */}

                    <div>

                      <label
                        htmlFor="booking-phone"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400"
                      >
                        Téléphone
                      </label>

                      <div className="flex h-12 w-full items-center border border-neutral-200 bg-white">

                        <PhoneInput
                          defaultCountry="bj"
                          value={
                            guestInfo.telephone
                          }
                          onChange={(
                            phone
                          ) =>
                            setGuestInfo(
                              {
                                ...guestInfo,
                                telephone:
                                  phone,
                              }
                            )
                          }
                          className="!flex !h-full !w-full"
                          inputProps={{
                            id: "booking-phone",
                            name: "telephone",
                            autoComplete:
                              "tel",
                            required:
                              true,
                          }}
                          inputClassName="!h-[46px] !w-full !border-0 !bg-transparent !px-3 !text-sm !text-neutral-950 !shadow-none !outline-none !ring-0"
                          countrySelectorStyleProps={{
                            className:
                              "!h-full !shrink-0",

                            buttonClassName:
                              "!flex !h-full !items-center !gap-2 !border-0 !border-r !border-neutral-200 !bg-transparent !px-3 !text-neutral-900",

                            flagClassName:
                              "!h-[18px] !w-[24px]",
                          }}
                        />

                      </div>
                    </div>

                    {/* OCCASION */}

                    <div>

                      <label
                        htmlFor="booking-occasion"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400"
                      >
                        Occasion
                      </label>

                      <select
                        id="booking-occasion"
                        value={
                          guestInfo.occasion
                        }
                        onChange={(e) =>
                          setGuestInfo(
                            {
                              ...guestInfo,
                              occasion:
                                e.target
                                  .value,
                            }
                          )
                        }
                        className="h-12 w-full border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-[#344054]"
                      >
                        {OCCASIONS.map(
                          (
                            occasion
                          ) => (
                            <option
                              key={
                                occasion
                              }
                            >
                              {
                                occasion
                              }
                            </option>
                          )
                        )}
                      </select>

                    </div>

                    {/* NOTES */}

                    <div>

                      <label
                        htmlFor="booking-notes"
                        className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400"
                      >
                        Demande particulière
                      </label>

                      <textarea
                        id="booking-notes"
                        rows={4}
                        value={
                          guestInfo.notes
                        }
                        onChange={(e) =>
                          setGuestInfo(
                            {
                              ...guestInfo,
                              notes: e
                                .target
                                .value,
                            }
                          )
                        }
                        placeholder="Une information à nous communiquer ?"
                        className="w-full resize-none border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#344054]"
                      />

                    </div>

                    {errorMessage && (
                      <ErrorMessage
                        message={
                          errorMessage
                        }
                      />
                    )}

                    <button
                      type="submit"
                      className="group flex w-full items-center justify-center gap-3 bg-[#111214] px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054]"
                    >
                      Vérifier la réservation

                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>

                  </form>
                </>
              )}

              {/* ==================================================
                  STEP 5 — PAYMENT
              ================================================== */}

              {step === 5 && (
                <>
                  <BackButton
                    onClick={() =>
                      setStep(4)
                    }
                    label="Modifier mes informations"
                  />

                  <StepLabel
                    number="05"
                    label="Paiement"
                  />

                  <h2 className="mt-3 text-3xl font-medium tracking-[-0.05em]">
                    Finalisez votre réservation
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-neutral-400">
                    Vérifiez les informations
                    ci-dessous avant de procéder
                    au paiement.
                  </p>

                  {/* SUMMARY */}

                  <div className="mt-8 border border-neutral-200 bg-white">

                    <SummaryRow
                      icon={
                        <CalendarDays className="h-4 w-4" />
                      }
                      label="Date"
                      value={
                        selectedDate
                          ? formatDate(
                              selectedDate
                            )
                          : "—"
                      }
                    />

                    <SummaryRow
                      icon={
                        <Clock3 className="h-4 w-4" />
                      }
                      label="Horaire"
                      value={
                        selectedTime ||
                        "—"
                      }
                    />

                    <SummaryRow
                      icon={
                        <Users className="h-4 w-4" />
                      }
                      label="Convives"
                      value={`${guests} ${
                        guests > 1
                          ? "personnes"
                          : "personne"
                      }`}
                    />

                    <SummaryRow
                      icon={
                        <Armchair className="h-4 w-4" />
                      }
                      label="Chaise"
                      value={
                        selectedChairData
                          ? `Chaise #${selectedChairData.id}`
                          : "—"
                      }
                    />

                  </div>

                  {/* PAYMENT */}

                  <div className="mt-4 border border-neutral-200 bg-white">

                    <div className="flex items-center justify-between border-b border-neutral-200 p-5">

                      <div>

                        <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                          Paiement
                        </p>

                        <p className="mt-2 text-sm font-medium">
                          Réservation
                        </p>

                      </div>

                      <CreditCard className="h-5 w-5 text-neutral-400" />

                    </div>

                    <div className="flex items-end justify-between p-5">

                      <div>

                        <p className="text-xs text-neutral-400">
                          Montant
                        </p>

                        <p className="mt-1 text-2xl font-semibold tracking-[-0.04em]">
                          {formatPrice(
                            RESERVATION_AMOUNT
                          )}{" "}
                          <span className="text-sm font-normal text-neutral-400">
                            {CURRENCY}
                          </span>
                        </p>

                      </div>

                      <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                        FedaPay
                      </span>

                    </div>

                  </div>

                  {errorMessage && (
                    <ErrorMessage
                      message={
                        errorMessage
                      }
                    />
                  )}

                  <button
                    type="button"
                    disabled={
                      isStartingPayment
                    }
                    onClick={
                      startPayment
                    }
                    className="group mt-5 flex w-full items-center justify-center gap-3 bg-[#111214] px-6 py-4 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#344054] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isStartingPayment ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />

                        Préparation du paiement...
                      </>
                    ) : (
                      <>
                        Payer avec FedaPay

                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>

                  <p className="mt-4 text-center text-[10px] leading-5 text-neutral-400">
                    Vous serez redirigé vers
                    l'espace de paiement sécurisé
                    après la création de votre
                    réservation.
                  </p>

                </>
              )}

              {/* ==================================================
                  STEP 6 — CONFIRMATION
              ================================================== */}

              {step === 6 && (
                <div className="py-10">

                  <div className="flex h-14 w-14 items-center justify-center bg-[#344054] text-white">
                    <Check className="h-6 w-6" />
                  </div>

                  <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#344054]">
                    Réservation confirmée
                  </p>

                  <h2 className="mt-4 text-4xl font-medium leading-[0.9] tracking-[-0.07em]">
                    À très bientôt
                    <br />

                    <span className="text-neutral-300">
                      chez NUBI.
                    </span>
                  </h2>

                  <p className="mt-6 text-sm leading-6 text-neutral-500">
                    Votre réservation a bien
                    été enregistrée.
                  </p>

                  {bookingReference && (
                    <div className="mt-5 border border-neutral-200 bg-white p-5">

                      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                        Référence
                      </p>

                      <p className="mt-2 text-sm font-semibold">
                        {bookingReference}
                      </p>

                    </div>
                  )}

                  <div className="mt-5 border border-neutral-200 bg-white">

                    <SummaryRow
                      icon={
                        <CalendarDays className="h-4 w-4" />
                      }
                      label="Date"
                      value={
                        selectedDate
                          ? formatDate(
                              selectedDate
                            )
                          : "—"
                      }
                    />

                    <SummaryRow
                      icon={
                        <Clock3 className="h-4 w-4" />
                      }
                      label="Heure"
                      value={
                        selectedTime ||
                        "—"
                      }
                    />

                    <SummaryRow
                      icon={
                        <Users className="h-4 w-4" />
                      }
                      label="Convives"
                      value={`${guests} ${
                        guests > 1
                          ? "personnes"
                          : "personne"
                      }`}
                    />

                    <SummaryRow
                      icon={
                        <Armchair className="h-4 w-4" />
                      }
                      label="Chaise"
                      value={
                        selectedChairData
                          ? `Chaise #${selectedChairData.id}`
                          : "—"
                      }
                    />

                  </div>

                  <div className="mt-7 flex flex-col gap-3">

                    <Link
                      href="/account"
                      className="inline-flex h-12 items-center justify-center gap-3 border border-neutral-200 bg-white px-6 text-[9px] font-semibold uppercase tracking-[0.18em]"
                    >
                      Voir mes réservations
                    </Link>

                    <Link
                      href="/"
                      className="group inline-flex h-12 items-center justify-center gap-3 bg-[#111214] px-6 text-[9px] font-semibold uppercase tracking-[0.18em] text-white"
                    >
                      Retour à l'accueil

                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>

                  </div>

                </div>
              )}

              {/* ==================================================
                  MINI SUMMARY
              ================================================== */}

              {step !== 6 && (
                <div className="mt-8 border-t border-neutral-200 pt-7">

                  <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
                    Votre réservation
                  </p>

                  <div className="mt-4 space-y-4">

                    <MiniSummaryRow
                      icon={
                        <CalendarDays className="h-4 w-4 text-[#344054]" />
                      }
                      label="Date"
                      value={
                        selectedDate
                          ? formatDate(
                              selectedDate
                            )
                          : "À choisir"
                      }
                    />

                    <MiniSummaryRow
                      icon={
                        <Clock3 className="h-4 w-4 text-[#344054]" />
                      }
                      label="Horaire"
                      value={
                        selectedTime ||
                        "À choisir"
                      }
                    />

                    <MiniSummaryRow
                      icon={
                        <Users className="h-4 w-4 text-[#344054]" />
                      }
                      label="Convives"
                      value={`${guests} ${
                        guests > 1
                          ? "personnes"
                          : "personne"
                      }`}
                    />

                    <MiniSummaryRow
                      icon={
                        <Armchair className="h-4 w-4 text-[#344054]" />
                      }
                      label="Chaise"
                      value={
                        selectedChairData
                          ? `Chaise #${selectedChairData.id}`
                          : "À choisir"
                      }
                    />

                  </div>
                </div>
              )}

              {/* ==================================================
                  CONTACT
              ================================================== */}

              <div className="mt-7 border-t border-neutral-200 pt-6">

                <div className="flex items-start gap-3">

                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />

                  <div>

                    <p className="text-xs font-semibold">
                      NUBI · Cotonou
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-neutral-400">
                      Cotonou, Bénin
                    </p>

                  </div>

                </div>

                <div className="mt-5 space-y-3">

                  <a
                    href="tel:+22921302810"
                    className="flex items-center gap-3 text-xs text-neutral-500 hover:text-[#111214]"
                  >
                    <Phone className="h-3.5 w-3.5 text-neutral-400" />

                    +229 21 30 28 10
                  </a>

                  <a
                    href="mailto:bonjour@nubi.bj"
                    className="flex items-center gap-3 text-xs text-neutral-500 hover:text-[#111214]"
                  >
                    <Mail className="h-3.5 w-3.5 text-neutral-400" />

                    bonjour@nubi.bj
                  </a>

                </div>

              </div>

            </div>
          </aside>

        </div>
      </section>

      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer className="border-t border-neutral-200 bg-white">

        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-6 py-8 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-16">

          <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-neutral-300">
            NUBI · Cotonou · Bénin
          </p>

          <div className="flex items-center gap-6">

            <Link
              href="/menu"
              className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400 transition hover:text-[#111214]"
            >
              Menu
            </Link>

            <Link
              href="/events"
              className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400 transition hover:text-[#111214]"
            >
              Événements
            </Link>

            <Link
              href="/contact"
              className="text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400 transition hover:text-[#111214]"
            >
              Contact
            </Link>

          </div>

        </div>

      </footer>

    </main>
  );
}

/* ============================================================
   STEP LABEL
============================================================ */

function StepLabel({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  return (
    <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
      Étape {number} · {label}
    </p>
  );
}

/* ============================================================
   BACK BUTTON
============================================================ */

function BackButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group mb-8 inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400 hover:text-[#111214]"
    >
      <ChevronLeft className="h-3.5 w-3.5" />

      {label}
    </button>
  );
}

/* ============================================================
   SUMMARY ROW
============================================================ */

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 border-b border-neutral-200 p-5 last:border-b-0">

      <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#f1f1ef]">
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-[9px] uppercase tracking-[0.15em] text-neutral-400">
          {label}
        </p>

        <p className="mt-1 truncate text-sm font-medium capitalize">
          {value}
        </p>

      </div>

    </div>
  );
}

/* ============================================================
   MINI SUMMARY ROW
============================================================ */

function MiniSummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">

      {icon}

      <div>

        <p className="text-[9px] uppercase tracking-[0.15em] text-neutral-400">
          {label}
        </p>

        <p className="mt-1 max-w-[280px] text-xs font-medium capitalize">
          {value}
        </p>

      </div>

    </div>
  );
}

/* ============================================================
   ERROR
============================================================ */

function ErrorMessage({
  message,
}: {
  message: string;
}) {
  return (
    <div className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-600">
      {message}
    </div>
  );
}

/* ============================================================
   PRELOAD
============================================================ */

useGLTF.preload(
  "/models/chair.glb"
);

useGLTF.preload(
  "/models/floor.glb"
);

useGLTF.preload(
  "/models/bar.glb"
);