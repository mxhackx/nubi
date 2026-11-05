"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Minus,
  Phone,
  Plus,
  Users,
  CreditCard,
  Loader2,
  Building2,
  UtensilsCrossed,
  MoonStar,
} from "lucide-react";
import { Suspense, useCallback, useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { Display, Eyebrow } from "../components/nubi-ui";
import { ParcoursPrivatisation } from "../components/parcours-privatisation";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT } from "@/lib/nubi/brand";
import {
  createReservation,
  fetchSpaces,
  launchDepositPayment,
  type ApiReservation,
  type SpaceType as ReservationSpace,
} from "@/lib/nubi/api";
import { formatAmount } from "@/lib/nubi/money";
import {
  ESPACES_OUVERTS,
  MAX_ONLINE_GUESTS,
  SPACE_API_VALUES,
  TIME_SLOTS,
  type SpaceType,
} from "@/lib/nubi/reservation";

type Step = 1 | 2 | 3 | 4 | 5 | 6;

interface GuestInfo {
  name: string;
  telephone: string;
  occasion: string;
  notes: string;
}

/* Les icônes restent la affaire de la page. Les libellés, les descriptions,
   les heures ouvertes et le plafond des dix couverts se lisent en revanche
   dans `src/lib/nubi/reservation.ts` : c'est la table que partagent ce
   parcours en six étapes et la porte de réservation rapide posée dans le
   chrome. Deux listes recopiées finissent par dire des heures différentes. */
const SPACE_ICONS: Record<SpaceType, typeof Building2> = {
  terrasse: Building2,
  gastro: UtensilsCrossed,
  boite: MoonStar,
};

const SPACE_OPTIONS = ESPACES_OUVERTS.map((espace) => ({
  ...espace,
  icon: SPACE_ICONS[espace.id],
}));

const OCCASIONS = [
 "Aucune occasion particulière",
 "Anniversaire",
 "Dîner romantique",
 "Dîner professionnel",
 "Réunion",
 "Autre",
];

const STEP_LABELS = [
  { id: 1, label: "Date" },
  { id: 2, label: "Espace" },
  { id: 3, label: "Heure" },
  { id: 4, label: "Invités" },
  { id: 5, label: "Informations" },
  { id: 6, label: "Paiement" },
];

/* Clé "YYYY-MM-DD" construite sur l'année/le mois/le jour *locaux* du
   calendrier choisi : toISOString() décalerait la date d'un jour selon
   le fuseau du navigateur. */
/* L'ORDRE DU PARCOURS — 2026-11-04 : « met la 4e étape à la première, comme
   ça on sait directement comment rediriger ». Les identifiants des étapes ne
   bougent pas (le code de chacune reste lu par son numéro), seul l'ordre de
   passage change : le nombre de convives d'abord — au-delà de
   `MAX_ONLINE_GUESTS`, le visiteur part aussitôt vers la privatisation —,
   puis la date, l'espace, l'heure, les informations et le paiement. */
const ORDRE_DES_ETAPES: Step[] = [4, 1, 2, 3, 5, 6];

const rangDe = (step: Step) => ORDRE_DES_ETAPES.indexOf(step) + 1;

const ETAPES_DANS_L_ORDRE = ORDRE_DES_ETAPES.map(
  (id) => STEP_LABELS.find((item) => item.id === id)!
);

function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

/* Le titre de section est un `h2` : le `Display` l'est déjà par défaut, et le
   fronton de la page porte le seul `h1` du document. Écrire `as="h1"` ici
   donnait deux titres de premier rang à la page — le premier de la
   hiérarchie se perd quand il est répété.

   Le commentaire est HORS du JSX : posé entre deux enfants d'un `<div>`, un
   bloc de commentaire n'est pas un commentaire mais du texte. Mesuré sur
   `/book` en HTML rendu, il sortait littéralement après chaque surtitre
   d'étape (« Étape 01/* Le titre de section est un… »), à l'écran, pour le
   visiteur.

   `centered` est lu par l'étape 06 seule (ordre du 2026-10-30) : le surtitre
   est un `flex`, donc `text-center` du parent ne le déplace pas — il lui faut
   `justify-center` à lui. */
function StepHeading({
  number,
  title,
  sub,
  centered = false,
}: {
  number: string;
  title: string;
  sub?: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mb-10 text-center" : "mb-10"}>
      <Eyebrow className={centered ? "justify-center" : ""}>{number}</Eyebrow>

      <Display className="mt-5 text-[min(clamp(2.2rem,5vw,3.4rem),var(--nubi-plainte))]">
        {title}
      </Display>

      {sub && (
        <p
          className={[
            "mt-4 max-w-xl text-sm leading-7 text-ivoire/60",
            centered ? "mx-auto" : "",
          ].join(" ")}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

/* Le parcours se lit dans l'adresse (`?parcours=privatisation`) : c'est ce
   que portent le bandeau, l'accueil et les anciennes adresses
   `/privatisation`. `useSearchParams` vit dans sa propre frontière
   `Suspense`, comme le demande Next pour une page prérendue. */
function LectureDuParcours({
  onChange,
}: {
  onChange: (parcours: "reservation" | "privatisation") => void;
}) {
  const params = useSearchParams();
  const demande = params.get("parcours") === "privatisation" ? "privatisation" : "reservation";

  useEffect(() => {
    onChange(demande);
  }, [demande, onChange]);

  return null;
}

export default function BookPage() {
  const [step, setStep] = useState<Step>(ORDRE_DES_ETAPES[0]);

  const [calendarDate, setCalendarDate] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  });

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSpace, setSelectedSpace] = useState<SpaceType | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [guests, setGuests] = useState(2);

  /* Le onzième convive ne s'ajoute pas : il ouvre le relais de
     privatisation à la place du compteur. */
  const router = useRouter();
  const [parcours, setParcours] = useState<"reservation" | "privatisation">("reservation");

  const allerAuParcours = useCallback(
    (cible: "reservation" | "privatisation") => {
      router.push(cible === "privatisation" ? "/book?parcours=privatisation" : "/book", {
        scroll: false,
      });
      setParcours(cible);
      requestAnimationFrame(() =>
        document.getElementById("parcours")?.scrollIntoView({ behavior: "smooth" })
      );
    },
    [router]
  );

  const ouvrirPrivatisation = useCallback(() => allerAuParcours("privatisation"), [allerAuParcours]);
  const revenirALaReservation = useCallback(() => allerAuParcours("reservation"), [allerAuParcours]);

  const [guestInfo, setGuestInfo] = useState<GuestInfo>({
    name: "",
    telephone: "",
    occasion: "",
    notes: "",
  });

  const [isSubmittingReservation, setIsSubmittingReservation] =
    useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /* La ligne écrite par le serveur. Elle porte la référence, mais surtout
     le montant que LA BASE a retenu pour cette table : c'est lui qui
     s'affiche et qui se paie, pas une supposition du front. */
  const [booking, setBooking] = useState<ApiReservation | null>(
    null
  );

  const [isLaunchingPayment, setIsLaunchingPayment] = useState(false);

  /* Les prix des trois espaces, lus dans la base (loi du 2026-10-19 : le
     montant d'un acompte se règle dans la console, sur l'espace). Tant que
     la lecture n'est pas faite, le récapitulatif montre un tiret — jamais
     un chiffre recopié ici. */
  const [spaceDeposits, setSpaceDeposits] = useState<
    Partial<Record<ReservationSpace, number>>
  >({});

  useEffect(() => {
    let cancelled = false;

    fetchSpaces()
      .then((spaces) => {
        if (cancelled) return;

        setSpaceDeposits(
          Object.fromEntries(
            spaces.map((space) => [space.type, space.depositAmount])
          ) as Partial<Record<ReservationSpace, number>>
        );
      })
      .catch((error) => {
        console.error("Lecture des acomptes par espace :", error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedDeposit = selectedSpace
    ? spaceDeposits[SPACE_API_VALUES[selectedSpace]]
    : undefined;

  /* Après la réservation, c'est le montant enregistré qui fait foi. */
  const shownDeposit = booking?.depositAmount ?? selectedDeposit ?? null;

  const calendarDays = useMemo(() => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const firstWeekday = (firstDay.getDay() + 6) % 7;

    const days: Array<Date | null> = [];

    for (let i = 0; i < firstWeekday; i++) {
      days.push(null);
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [calendarDate]);

  const monthLabel = calendarDate.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  const today = useMemo(() => {
    const date = new Date();

    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
  }, []);

  /* LA MAIN MISE PAR LA PORTE RAPIDE.

     Le chrome pose en haut à droite une réservation express : l'espace, la
     date, les couverts et l'heure s'y choisissent, et `/book` s'ouvre avec —
     `/book?space=terrasse&date=2026-11-02&guests=4&time=20:30`. Le visiteur ne
     refait pas les étapes qu'il vient de passer : le parcours reprend à la
     première qui lui reste.

     La lecture se fait dans un effet, jamais à l'initialisation des états :
     `window.location.search` n'existe pas au rendu serveur, et un état initial
     qui dépendrait du navigateur ferait diverger le HTML rendu et l'écran.

     Rien n'est deviné. Une date absente ou passée laisse la page s'ouvrir à
     l'étape 01, comme une visite ordinaire ; un espace hors liste n'est pas
     choisi « quand même » ; une heure que l'espace ne serve pas — un 12:00 à la
     boîte — n'est pas retenue. La porte rapide ne peut donc pas faire entrer le
     visiteur dans une réservation qu'elle aurait inventée. */
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);

    const dateClé = query.get("date") ?? "";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateClé)) return;

    const [annee = 0, mois = 0, jour = 0] = dateClé.split("-").map(Number);

    const date = new Date(annee, mois - 1, jour);

    /* Le aller-retour par `toDateKey` rejette le 32 novembre comme le 13e
       mois : construits à la main, ils décaleraient silencieusement la date
       d'un rang dans le calendrier. */
    if (toDateKey(date) !== dateClé || date < today) return;

    setSelectedDate(date);
    setCalendarDate(new Date(annee, mois - 1, 1));

    const espace = query.get("space") as SpaceType | null;

    if (!espace || !ESPACES_OUVERTS.some((option) => option.id === espace)) return;

    setSelectedSpace(espace);

    const heure = query.get("time") ?? "";

    if (!TIME_SLOTS[espace].includes(heure)) {
      setStep(4);

      return;
    }

    setSelectedTime(heure);

    const couverts = Number(query.get("guests"));

    if (
      !Number.isInteger(couverts) ||
      couverts < 1 ||
      couverts > MAX_ONLINE_GUESTS
    ) {
      setStep(4);

      return;
    }

    setGuests(couverts);
    setStep(5);
  }, [today]);

  const selectedSpaceData = SPACE_OPTIONS.find(
    (space) => space.id === selectedSpace
  );

  const availableTimeSlots = selectedSpace
    ? TIME_SLOTS[selectedSpace]
    : [];

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  /* Le relais écrit la demande à la place du visiteur : WhatsApp et l'appel
     partent avec la date, l'espace et l'heure déjà renseignés. C'est un
     relais, pas une réservation — la base ne bouge pas. */

  function isSameDay(a: Date | null, b: Date | null) {
    if (!a || !b) return false;

    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  /* Le lundi, le lieu est fermé (2026-11-05) : la date se grise comme une
     date passée, au lieu de mener à une liste d'heures vide. */
  function isPastDate(date: Date) {
    return date < today || date.getDay() === 1;
  }

  function changeMonth(direction: number) {
    setCalendarDate((current) => {
      const next = new Date(current);

      next.setMonth(current.getMonth() + direction);

      return next;
    });
  }

  function selectDate(date: Date) {
    if (isPastDate(date)) return;

    setSelectedDate(date);
    setSelectedSpace(null);
    setSelectedTime("");
    setErrorMessage("");
    setStep(2);
  }

  function selectSpace(space: SpaceType) {
    setSelectedSpace(space);
    setSelectedTime("");
    setErrorMessage("");
    setStep(3);
  }

  function selectTime(time: string) {
    setSelectedTime(time);
    setErrorMessage("");
    setStep(5);
  }

  function goBack() {
    setErrorMessage("");

    const rang = ORDRE_DES_ETAPES.indexOf(step);
    if (rang <= 0) return;

    setStep(ORDRE_DES_ETAPES[rang - 1]);
  }

  /* Après les convives, la première étape qui reste à remplir : une date,
     un espace ou une heure déjà reçus par l'adresse ne se redemandent pas. */
  function apresLesConvives(): Step {
    if (!selectedDate) return 1;
    if (!selectedSpace) return 2;
    if (!selectedTime) return 3;
    return 5;
  }

  function goToGuestInformation() {
    if (!selectedSpace || !selectedTime) {
      setErrorMessage("Veuillez compléter votre réservation.");
      return;
    }

    setErrorMessage("");
    setStep(5);
  }

  function updateGuestInfo<K extends keyof GuestInfo>(
    field: K,
    value: GuestInfo[K]
  ) {
    setGuestInfo((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function validateGuestInformation() {
    setErrorMessage("");

    if (!guestInfo.name.trim()) {
      setErrorMessage("Veuillez renseigner votre nom.");
      return false;
    }

    if (!guestInfo.telephone.trim()) {
      setErrorMessage("Veuillez renseigner votre numéro de téléphone.");
      return false;
    }

    return true;
  }

  function goToConfirmationStep(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateGuestInformation()) return;

    setStep(6);
  }

  async function submitReservation() {
    if (!selectedDate || !selectedSpace || !selectedTime) {
      setErrorMessage("Votre réservation est incomplète.");
      return;
    }

    if (isSubmittingReservation || booking) return;

    if (!validateGuestInformation()) return;

    setErrorMessage("");
    setIsSubmittingReservation(true);

    try {
      const reservation = await createReservation({
        date: toDateKey(selectedDate),
        time: selectedTime,
        space: SPACE_API_VALUES[selectedSpace],
        guests,
        name: guestInfo.name.trim(),
        telephone: guestInfo.telephone.trim(),
        occasion: guestInfo.occasion.trim() || null,
        notes: guestInfo.notes.trim() || null,
      });

      setBooking(reservation);
    } catch (error) {
      console.error("Erreur enregistrement réservation :", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de l'enregistrement de votre réservation."
      );

      setIsSubmittingReservation(false);
    }
  }

  /* L'acompte se paie chez FedaPay, jamais dans cette page. Le front
     n'envoie que l'identifiant de la réservation : le montant, le nom et le
     téléphone se relisent en base côté serveur, et la caisse renvoie une URL
     toute faite. Le visiteur part donc avec `window.location`, ce qui garde
     le parcours dans le même onglet — une fenêtre ouverte par script se
     fermerait sur beaucoup de téléphones. */
  async function payDeposit() {
    if (!booking || isLaunchingPayment) return;

    setErrorMessage("");
    setIsLaunchingPayment(true);

    try {
      const launch = await launchDepositPayment(booking.id);

      window.location.assign(launch.url);
    } catch (error) {
      console.error("Ouverture de la caisse FedaPay :", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d'ouvrir le paiement. Appelez l'équipe, votre table reste notée."
      );

      setIsLaunchingPayment(false);
    }
  }

  function resetBooking() {
    setStep(ORDRE_DES_ETAPES[0]);
    setSelectedDate(null);
    setSelectedSpace(null);
    setSelectedTime("");
    setGuests(2);

    setGuestInfo({
      name: "",
      telephone: "",
      occasion: "",
      notes: "",
    });

    setBooking(null);
    setErrorMessage("");
    setIsSubmittingReservation(false);
    setIsLaunchingPayment(false);
  }

  return (
    <main className="nubi-jour bg-blanc text-encre">
      {/* HERO — la page se compose sur le blanc de la marque (`--nubi-blanc`,
          #eef3f7), la nuit ne garde que le fronton photo et le bandeau final.
          `nubi-jour` retourne l'ivoire en encre : toute l'écriture atténuée de
          la page suit seule, les panneaux n'ont plus qu'à changer de fond.
          Le titre du fronton declare son ivoire, sinon il hériterait de
          l'encre de la page et s'éteindrait sur la photo.

          LOI DE LA MAISON (2026-10-17) : on n'assombrit pas une photo. L'`
          opacity-60 saturate-[0.8]` de l'image et le voile plat
          `from-noir via-noir/70 to-noir` qui la couvrait rendaient 6 % de sa
          lumière (alpha moyen 1,00 sur tout le cadre : la photo n'existait
          plus). Le fronton prend maintenant la même matière que `PageHero` —
          deux nappes directionnelles, rien de plat — et l'image est rendue
          telle que prise. Mesuré sur ce cadre (762×538, titre en bas à
          gauche) : lumière rendue 0,06 → 0,15, chroma 0,10 → 0,28, contraste
          du titre 8,59 → 5,19 en `min`, 11 → 8,08 au p10, corps 15,36. La
          marge sous le seuil des 3:1 (grande typo) reste de 2,2 : c'est le
          prix d'un titre posé sur une photo, et il est le même sur les onze
          autres heroes. */}
      {/* ORDRE DU 2026-10-27 — « fais le sur toutes les pages » : la soirée du
          bar monte jusqu'à y = 0 et le bandeau la traverse (mesure : médiane
          0,007 › 0,028 sur les 88 px du haut, l'ivoire y tient 15,8:1 au pire).
          La réserve de 88 px du chrome est DESCENDUE dans le fronton, `min-h`
          et `pt` du bloc d'écriture, et non ajoutés : le bas du cadre, le titre
          cloué et la jointure d'après rendent les mêmes rangs qu'avant. */}
      <section
        data-nubi-chrome="fronton"
        className="nubi-fronton-blanc nubi-nuit relative overflow-hidden text-ivoire"
      >
        {/* LE BANDEAU SE LIT AUSSI SUR CETTE PHOTO — mesure du 2026-10-27.
            Depuis que le bandeau est posé au sommet du document, la rangée des
            liens du haut (visible à partir de 1200 px) traverse le visage de
            cette soirée : l'ivoire y tombait à 6,73:1 au médian et 1,57:1 au
            pire pixel (les lèvres, sous « L'EXPÉRIENCE » et « ACCUEIL »). Rien
            n'a été peint sur l'image — la loi du 2026-10-17 tient. Le cadre est
            seulement REMONTÉ sur le néon, et pour la seule portée où la rangée
            nue existe : `object-[50%_15%]` sous `min-[1200px]`. Mesuré après
            recadrage : 17,66:1 au médian, 4,15:1 au pire. En dessous de
            1200 px la photo garde son cadrage d'origine (le bandeau n'y montre
            qu'une plaque et un bouton, tous deux opaques). */}
        <img
          src={NUBI_IMAGES.soireeTerrasseBar}
          alt="Une soirée au bar des terrasses du NUBI, tables occupées sous les lumières"
          className="
            absolute
            inset-0
            h-full
            w-full
            object-cover
            min-[1200px]:object-[50%_15%]
          "
        />

        {/* LOI DU 2026-10-21 — UNE NAPPE, CELLE DU TEXTE. Les deux nappes
            plein cadre se multipliaient comme sur les autres heroes : 80 % de
            la lumière à droite, 75 % de ces 80 % sous la seconde, soit la
            photo grise SUR TOUT le cadre — l'« assombrissement » retiré. Le
            bloc d'écriture est cloué en bas (`justify-end`, 52 vh de haut) :
            une seule bande tient ce bloc, à la mesure de PageHero. */}
        <div aria-hidden="true" className="absolute inset-0 bg-[rgb(10_8_16/0.5)]" />

        <div className="relative z-10 mx-auto flex min-h-[calc(52vh_+_88px)] w-full max-w-[1400px] flex-col items-start justify-end px-6 pb-14 pt-[200px] text-left md:px-12">
          {/* La seule page du site dont le hero est de côté (2026-11-05). */}
          <Eyebrow tone="ivoire" className="[&_span]:text-ivoire/80">{parcours === "privatisation" ? "Privatisation" : "Réservation"}</Eyebrow>

          <h1 className="mt-5 font-revolve uppercase tracking-[0.06em] text-ivoire">
            {parcours === "privatisation" ? "Le lieu," : "Réservez"}{" "}
            <span>
              {parcours === "privatisation" ? "rien que pour vous." : "votre soirée."}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-ivoire/85">
            {parcours === "privatisation"
              ? `Au-delà de ${MAX_ONLINE_GUESTS} convives, NUBI s'ouvre en exclusivité : composez votre demande, l'équipe vous répond avec une proposition.`
              : "Une date, un univers, une heure. La terrasse ou la nuit — votre expérience NUBI se compose ici, à Cotonou."}
          </p>

          {/* « privatiser doit être plus visible, style bouton » (2026-11-04) :
              la porte de la seconde piste est une plaque comme les autres,
              pleine sur la photo, où un contour se perdait dans le noir. */}
          {parcours === "reservation" && (
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={ouvrirPrivatisation}
                className="nubi-bouton nubi-bouton-pleine group inline-flex items-center gap-4 px-7 py-4 text-[13px] uppercase tracking-[0.2em]"
              >
                Privatiser le lieu
                <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </button>
              <span className="text-[13px] uppercase tracking-[0.2em] text-ivoire/80">
                Plus de {MAX_ONLINE_GUESTS} convives
              </span>
            </div>
          )}
        </div>
      </section>

      <div id="parcours" className="scroll-mt-24" />
      <Suspense fallback={null}>
        <LectureDuParcours onChange={setParcours} />
      </Suspense>

      {parcours === "privatisation" ? (
        <ParcoursPrivatisation
          dateInitiale={selectedDate ? toDateKey(selectedDate) : ""}
          onRetour={revenirALaReservation}
        />
      ) : (
      <>
      {/* PROGRESS — la rangée des six chapitres garde le fond de la page :
          l'argent (`--nubi-argent`, #cdd8e2) est retiré du site. ORDRE DU
          2026-10-30 — les lignes séparatrices de sections sont retirées sur
          tout le site : la rangée ne porte plus de liseré du bas, l'air de
          `py-7` la détache seule. Les panneaux du parcours, eux, se lisent
          toujours par leur propre liseré. */}
      <section>
        <div className="nubi-shell py-7">
          <div className="flex items-center justify-between">
            {ETAPES_DANS_L_ORDRE.map((item, index) => {
              const rang = rangDe(item.id as Step);
              const active = rangDe(step) >= rang;
              const current = step === item.id;

              return (
                <div key={item.id} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={[
 "flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-medium transition-colors duration-500",
                        active
                          ? "border-encre/40 bg-encre/15 text-encre"
                          : "border-encre/10 bg-perle text-encre/60",
                        current ? "ring-4 ring-or/10" : "",
                      ].join(" ")}
                    >
                      {rangDe(step) > rang ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        rang
                      )}
                    </div>

                    <span
                      className={[
 "mt-2 hidden text-[8px] uppercase tracking-[0.15em] sm:block",
                        active ? "text-ivoire/70" : "text-ivoire/60",
                      ].join(" ")}
                    >
                      {item.label}
                    </span>
                  </div>

                  {index < 5 && (
                    <div
                      className={[
 "mx-2 h-px flex-1 transition-colors duration-500",
                        rangDe(step) > rang ? "bg-or" : "bg-ivoire/10",
                      ].join(" ")}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <div className="nubi-shell py-16 md:py-20">
        {/* ÉTAPE 06 CENTRÉE — ordre du 2026-10-30 (« centre ce truc : Confirmez
            votre réservation… »). Le récapitulatif latéral ne se rend qu'aux
            étapes 1 à 5 (`step < 6`) ; à l'étape 06 la seconde piste de la
            grille restait donc vide et le panneau de confirmation restait
            coincé dans la piste de gauche, contre le bord de page. La grille
            reprend une colonne unique, bornée à 36 rem, posée au milieu. Les
            deux littéraux sont écrits ici : Tailwind ne compose pas une classe
            à l'exécution, il faut qu'il les lise dans la source. */}
        <div
          className={
            step === 6
              ? "mx-auto grid w-full max-w-xl gap-10"
              : "grid gap-10 lg:grid-cols-[1fr_360px]"
          }
        >
          <section>
            {/* STEP 1 — DATE */}
            {step === 1 && (
              <div>
                <StepHeading
                  number="Étape 02"
                  title="Choisissez votre date"
                  sub="Sélectionnez le jour auquel vous souhaitez profiter de votre expérience."
                />

                <div className="max-w-2xl border border-ivoire/15 bg-blanc">
                  <div className="flex items-center justify-between border-b border-ivoire/10 px-5 py-5">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      className="flex h-9 w-9 items-center justify-center border border-ivoire/15 text-ivoire/60 transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="text-center">
                      <p className="text-sm capitalize text-ivoire">
                        {monthLabel}
                      </p>

                      <CalendarDays className="mx-auto mt-2 h-4 w-4 text-metal" />
                    </div>

                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      className="flex h-9 w-9 items-center justify-center border border-ivoire/15 text-ivoire/60 transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 border-b border-ivoire/10">
                    {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(
                      (day) => (
                        <div
                          key={day}
                          className="py-4 text-center text-[8px] uppercase tracking-[0.15em] text-ivoire/60"
                        >
                          {day}
                        </div>
                      )
                    )}
                  </div>

                  <div className="grid grid-cols-7">
                    {calendarDays.map((date, index) => {
                      if (!date) {
                        return (
                          <div
                            key={`empty-${index}`}
                            className="aspect-square border-b border-r border-ivoire/5"
                          />
                        );
                      }

                      const past = isPastDate(date);
                      const selected = isSameDay(selectedDate, date);
                      const isToday = isSameDay(today, date);

                      return (
                        <button
                          key={date.toISOString()}
                          type="button"
                          disabled={past}
                          onClick={() => selectDate(date)}
                          className={[
 "relative aspect-square border-b border-r border-ivoire/5 text-sm transition-colors duration-300",
                            past
                              ? "cursor-not-allowed text-ivoire/15"
                              : "text-ivoire/70 hover:bg-or",
                            selected
                              ? "bg-or"
                              : "",
                          ].join(" ")}
                        >
                          {date.getDate()}

                          {isToday && !selected && (
                            <span className="absolute bottom-3 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-or" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 — ESPACE */}
            {step === 2 && (
              <div>
                <StepHeading
                  number="Étape 03"
                  title="Choisissez votre espace"
                  sub={formattedDate}
                />

                <div className="grid max-w-3xl gap-4 md:grid-cols-2">
                  {SPACE_OPTIONS.map((space) => {
                    const Icon = space.icon;
                    const selected = selectedSpace === space.id;

                    return (
                      <button
                        key={space.id}
                        type="button"
                        onClick={() => selectSpace(space.id)}
                        className={[
 "nubi-bouton group relative flex min-h-[230px] flex-col justify-between p-6 text-left",
                          selected ? "nubi-bouton-pleine" : "nubi-bouton-fruste",
                        ].join(" ")}
                      >
                        <div
                          className={[
 "flex h-12 w-12 items-center justify-center border",
                            selected
                              ? "border-ivoire/20 bg-ivoire/10"
                              : "border-ivoire/15",
                          ].join(" ")}
                        >
                          <Icon
                            className={[
 "h-5 w-5",
                              selected ? "text-current" : "text-ivoire/60",
                            ].join(" ")}
                          />
                        </div>

                        <div>
                          <p className="text-[9px] uppercase tracking-[0.2em]">
                            {space.label}
                          </p>

                          <p
                            className={[
 "mt-3 text-xs leading-6",
                              selected
                                ? "opacity-70"
                                : "text-ivoire/60",
                            ].join(" ")}
                          >
                            {space.description}
                          </p>
                        </div>

                        {selected && (
                          <span className="absolute right-5 top-5">
                            <Check className="h-4 w-4" />
                          </span>
                        )}

                        <ArrowRight
                          className={[
 "absolute bottom-6 right-6 h-4 w-4 transition-transform duration-500 group-hover:translate-x-1",
                            selected ? "text-blanc" : "text-ivoire/60",
                          ].join(" ")}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3 — HEURE */}
            {step === 3 && selectedSpace && (
              <div>
                <StepHeading
                  number="Étape 04"
                  title="Choisissez votre heure"
                  sub={`${formattedDate} · ${selectedSpaceData?.label}`}
                />

                <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
                  {availableTimeSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => selectTime(time)}
                      className="nubi-bouton nubi-bouton-fruste group flex items-center justify-center gap-3 px-5 py-5 text-sm"
                    >
                      <Clock3 className="h-4 w-4 text-ivoire/60 transition-colors group-hover:text-current" />

                      {time}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4 — INVITÉS : dix couverts en ligne. Au-delà, l'étape
                devient un relais de privatisation. */}
            {step === 4 && (
              <div>
                <StepHeading
                  number="Étape 01"
                  title="Combien serez-vous ?"
                  sub={`Jusqu'à ${MAX_ONLINE_GUESTS} personnes, la table se réserve ici en quelques étapes. Au-delà, NUBI s'ouvre en privatisation.`}
                />

                <div className="max-w-2xl border border-ivoire/15 bg-blanc p-6 md:p-10">
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="flex h-16 w-16 items-center justify-center border border-ivoire/15">
                      <Users className="h-7 w-7 text-metal" />
                    </div>

                    <p className="mt-6 text-[9px] uppercase tracking-[0.18em] text-ivoire/60">
                      Nombre de personnes
                    </p>

                    <p className="mt-2 text-xs text-ivoire/60">
                      De 1 à {MAX_ONLINE_GUESTS} personnes en ligne
                    </p>

                    <div className="mt-8 flex items-center border border-ivoire/15">
                      <button
                        type="button"
                        disabled={guests <= 1}
                        onClick={() =>
                          setGuests((value) => Math.max(1, value - 1))
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-l-xl text-ivoire/70 transition-colors hover:bg-or disabled:opacity-20 disabled:hover:bg-transparent"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="flex h-12 w-16 items-center justify-center border-x border-ivoire/10 text-base text-ivoire">
                        {guests}
                      </span>

                      {/* Le convive de trop ne s'ajoute pas : il ouvre la
                          privatisation. */}
                      <button
                        type="button"
                        onClick={() => {
                          if (guests >= MAX_ONLINE_GUESTS) {
                            ouvrirPrivatisation();

                            return;
                          }

                          setGuests((value) => value + 1);
                        }}
                        className="flex h-12 w-12 items-center justify-center rounded-r-xl text-ivoire/70 transition-colors hover:bg-or"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage("");
                        ouvrirPrivatisation();
                      }}
                      className="nubi-bouton nubi-bouton-fruste group mt-9 inline-flex items-center justify-center gap-3 px-6 py-3.5 text-[9px] uppercase tracking-[0.18em]"
                    >
                      Plus de {MAX_ONLINE_GUESTS} ? Privatiser le lieu
                      <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage("");
                      setStep(apresLesConvives());
                    }}
                    className="nubi-bouton group mt-8 flex w-full items-center justify-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em]"
                  >
                    Continuer

                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4, relais — PRIVATISATION : la demande est déjà écrite,
                l'équipe la conclut par message ou par appel. Ni acompte, ni
                ligne en base. */}
            {step === 5 && (
              <div>
                <StepHeading
                  number="Étape 05"
                  title="Vos informations"
                  sub="Un nom et un numéro suffisent. Aucun compte à créer, aucun mot de passe à retenir : l'équipe NUBI vous appelle sur ce numéro."
                />

                <form
                  onSubmit={goToConfirmationStep}
                  className="max-w-2xl space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Nom complet
                    </label>

                    <input
                      type="text"
                      value={guestInfo.name}
                      onChange={(event) =>
                        updateGuestInfo("name", event.target.value)
                      }
                      placeholder="Votre nom"
                      className="nubi-saisie w-full px-4 py-3.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Numéro de téléphone
                    </label>

                    <div className="relative">
                      <div className="phone-field">
                        <PhoneInput
                          defaultCountry="bj"
                          value={guestInfo.telephone}
                          onChange={(phone) =>
                            updateGuestInfo("telephone", phone)
                          }
                          inputProps={{
                            name: "telephone",
                            autoComplete: "tel",
                            placeholder: "01 90 00 00 00",
                          }}
                          className="w-full"
                          hideDropdown={false}
                        />
                      </div>

                      <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ivoire/60" />
                    </div>

                    <p className="mt-2 text-[10px] text-ivoire/60">
                      Sélectionnez votre pays puis indiquez votre numéro :
                      c&apos;est là que l&apos;équipe vous rappelle.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Occasion
                    </label>

                    <select
                      value={guestInfo.occasion}
                      onChange={(event) =>
                        updateGuestInfo("occasion", event.target.value)
                      }
                      className="nubi-saisie w-full appearance-none px-4 py-3.5 text-sm"
                    >
                      <option value="" className="bg-blanc text-encre">
                        Sélectionner une occasion
                      </option>

                      {OCCASIONS.map((occasion) => (
                        <option
                          key={occasion}
                          value={occasion}
                          className="bg-blanc text-encre"
                        >
                          {occasion}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      Notes
                    </label>

                    <textarea
                      value={guestInfo.notes}
                      onChange={(event) =>
                        updateGuestInfo("notes", event.target.value)
                      }
                      placeholder="Une demande particulière ?"
                      rows={5}
                      className="nubi-saisie w-full resize-none px-4 py-3.5 text-sm leading-7"
                    />
                  </div>

                  <button
                    type="submit"
                    className="nubi-bouton group flex w-full items-center justify-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em]"
                  >
                    Vérifier ma réservation

                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </form>
              </div>
            )}

            {/* STEP 6 — CONFIRMATION */}
            {step === 6 && (
              <div>
                <StepHeading
                  number="Étape 06"
                  title="Confirmez votre réservation"
                  centered
                  sub={
                    booking
                      ? "Votre réservation est enregistrée."
                      : "Vérifiez les informations ci-dessous avant de confirmer votre réservation."
                  }
                />

                {/* La plaque remplit la colonne centrée : `max-w-2xl` la
                    collait au bord gauche de la piste, même largeur qu'aux
                    étapes 1 à 5 où le récapitulatif latéral existait à côté. */}
                <div className="border border-ivoire/15 bg-blanc">
                  <div className="divide-y divide-ivoire/5">
                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <CalendarDays className="h-4 w-4 text-metal" />
                        Date
                      </span>

                      <span className="text-xs capitalize text-ivoire">
                        {formattedDate}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <Building2 className="h-4 w-4 text-metal" />
                        Espace
                      </span>

                      <span className="text-xs text-ivoire">
                        {selectedSpaceData?.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <Clock3 className="h-4 w-4 text-metal" />
                        Heure
                      </span>

                      <span className="text-xs text-ivoire">
                        {selectedTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <Users className="h-4 w-4 text-metal" />
                        Invités
                      </span>

                      <span className="text-xs text-ivoire">
                        {guests} {guests > 1 ? "personnes" : "personne"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-ivoire/5 px-6 py-5">
                      <span className="flex items-center gap-3 text-xs text-ivoire/60">
                        <CreditCard className="h-4 w-4 text-metal" />
                        Acompte
                      </span>

                      {/* Le montant vient de la base : celui de l'espace
                          choisi avant la réservation, puis celui que la
                          ligne a enregistré. Un tiret le temps que la
                          lecture se fasse vaut mieux qu'un chiffre recopié
                          dans le markup. */}
                      <span className="text-sm text-bleu">
                        {formatAmount(shownDeposit)}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    {booking ? (
                      <div className="border border-bleu/30 bg-bleu/[0.06] px-6 py-8 text-center">
                        <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                          Référence de votre réservation
                        </p>

                        <p className="mt-4 font-revolve text-[min(clamp(1.5rem,3vw,2rem),var(--nubi-plainte))] leading-none text-bleu">
                          {booking.reference}
                        </p>

                        <p className="mx-auto mt-5 max-w-sm text-[10px] leading-5 text-ivoire/60">
                          Notez cette référence : l&apos;équipe NUBI vous la
                          demandera au téléphone, et elle sert à retrouver
                          votre paiement après la caisse.
                        </p>

                        {/* L'acompte est la porte de cette étape : la table
                            se paie, et le parcours repart chez le
                            prestataire avec la référence en main. */}
                        <button
                          type="button"
                          onClick={payDeposit}
                          disabled={isLaunchingPayment}
                          className="nubi-bouton group mt-8 flex w-full items-center justify-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isLaunchingPayment ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Ouverture du paiement...
                            </>
                          ) : (
                            <>
                              <CreditCard className="h-4 w-4" />
                              Payer l&apos;acompte de{" "}
                              {formatAmount(
                                booking.depositAmount,
                                booking.currency
                              )}
                              <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                            </>
                          )}
                        </button>

                        <p className="mx-auto mt-4 max-w-sm text-[10px] leading-5 text-ivoire/60">
                          L&apos;acompte retient votre table. Le paiement se
                          fait chez notre prestataire, par mobile money ou
                          carte, puis vous revenez ici avec le statut.
                        </p>

                        <div className="mt-8 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
                          <a
                            href={`tel:${CONTACT.phoneDial}`}
                            className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60 transition-colors hover:text-bleu"
                          >
                            Appeler l&apos;équipe
                          </a>

                          <button
                            type="button"
                            onClick={resetBooking}
                            className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60 transition-colors hover:text-bleu"
                          >
                            Nouvelle réservation
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={submitReservation}
                          disabled={isSubmittingReservation}
                          className="nubi-bouton group flex w-full items-center justify-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSubmittingReservation ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Enregistrement...
                            </>
                          ) : (
                            <>
                              Confirmer ma réservation
                              <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                            </>
                          )}
                        </button>

                        <p className="mt-4 text-center text-[10px] leading-5 text-ivoire/60">
                          Votre réservation est enregistrée dès confirmation.
                          La référence NUBI s&apos;affiche ici : notez-la,
                          l&apos;équipe vous la demandera.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ERROR */}
            {errorMessage && (
              <div className="mt-6 max-w-2xl border border-lumiere/30 bg-lumiere/10 px-4 py-4 text-xs text-lumiere">
                {errorMessage}
              </div>
            )}

            {/* BACK — ordre du 2026-10-30 : la porte de retour existait déjà
                pour les étapes 2 à 5, mais l'étape 06 en était exclue
                (`step < 6`) : arrivé sur le récapitulatif, le visiteur ne
                pouvait plus remonter corriger une heure ou un nombre
                d'invités, il ne lui restait que revalider tout le parcours.
                La porte est donc rendue à l'étape 06 tant que rien n'est
                enregistré (`!booking`) ; dès que la référence existe, elle se
                retire — on ne « revient pas en arrière » sur une réservation
                déjà prise, on repart par « Nouvelle réservation ».
                À l'étape 06 la colonne est centrée : le lien, lui, est un
                `flex`, donc son `mx-auto` ne suffit pas, il lui faut
                `justify-center`. */}
            {rangDe(step) > 1 && (step < 6 || !booking) && (
              <button
                type="button"
                onClick={goBack}
                className={[
                  "mt-8 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-ivoire/60 transition-colors hover:text-or",
                  step === 6 ? "mx-auto justify-center" : "",
                ].join(" ")}
              >
                <ArrowLeft className="h-4 w-4" />
                Étape précédente
              </button>
            )}
          </section>

          {/* SUMMARY */}
          {step < 6 && (
            <aside>
              {/* Le récapitulatif latéral est la seule plaque du parcours :
                  l'argent (#cdd8e2) est retiré du site, elle prend donc le
                  blanc pur (#ffffff) posé sur le blanc de la marque
                  (`bg-blanc`, #eef3f7) — la plaque se lit en relief, le
                  formulaire reste sur le papier. */}
              <div className="sticky top-8 space-y-6">
              <div className="border border-ivoire/15 bg-white">
                <div className="border-b border-ivoire/10 px-6 py-5">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                    Votre réservation
                  </p>

                  <p className="mt-1 font-revolve text-lg leading-none text-or">
                    Récapitulatif
                  </p>
                </div>

                <div className="divide-y divide-ivoire/5">
                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <CalendarDays className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Date
                        </p>

                        <p className="mt-1 text-xs capitalize text-ivoire/80">
                          {formattedDate || "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Building2 className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Espace
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {selectedSpaceData?.label || "Non sélectionné"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Clock3 className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Heure
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {selectedTime || "Non sélectionnée"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <Users className="mt-0.5 h-4 w-4 text-metal/70" />

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                          Invités
                        </p>

                        <p className="mt-1 text-xs text-ivoire/80">
                          {guests} {guests > 1 ? "personnes" : "personne"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-ivoire/5 px-6 py-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-[0.15em] text-ivoire/60">
                        Acompte
                      </span>

                      {/* Même montant que le panneau de confirmation : lu
                          sur l'espace choisi dans la base, jamais écrit
                          dans la page. */}
                      <span className="text-sm text-bleu">
                        {formatAmount(shownDeposit)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* LA SECONDE PISTE, TOUJOURS EN VUE — 2026-11-04 : la page ne
                  montre qu'un parcours, la réservation d'une table ; la
                  privatisation se tient sous le récapitulatif, présente à
                  chaque étape, sans prendre la place du premier. */}
              <div className="relative overflow-hidden border border-ivoire/15 bg-noir">
                <img
                  src={NUBI_IMAGES.nuitTerrasseTables}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover opacity-50"
                />
                <div className="nubi-nuit relative p-6 text-ivoire">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/80">
                    Soirée privée
                  </p>
                  <p className="mt-3 font-revolve text-2xl leading-tight">
                    Plus de {MAX_ONLINE_GUESTS} convives ?
                  </p>
                  <p className="mt-2 text-xs leading-6 text-ivoire/80">
                    La terrasse, la salle, la boîte ou le lieu entier, rien
                    que pour vous.
                  </p>
                  <button
                    type="button"
                    onClick={ouvrirPrivatisation}
                    className="nubi-bouton group mt-5 flex w-full items-center justify-center gap-3 px-6 py-3.5 text-[9px] uppercase tracking-[0.18em]"
                  >
                    Privatiser le lieu
                    <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
              </div>
            </aside>
          )}
        </div>
      </div>
      </>
      )}

      {/* LA BANDE « CONTACT » EST RETIRÉE LE 2026-10-29 (« retire ça sur la
          page de réservation : NUBI · Cotonou / Une question avant de
          réserver ? / horaires / coordonnées / Instagram »). Le parcours de
          réservation se termine sur sa confirmation ; l'adresse, les horaires
          et les coordonnées restent sur `/contact`, et le pied de page les
          porte déjà. Le filet du haut disparaît avec elle. */}
    </main>
  );
}
