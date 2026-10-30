import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  phraseDesPlaces,
  placesRestantes,
  surInscription,
} from "@/lib/nubi/inscriptions";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

/* =========================================================
   POST /api/events/[slug]/register

   ORDRE DU 2026-10-29 — « il faut rajouter la possibilite de s'inscrire a
   certains evenements. » Le mot « certains » est porté par
   `surInscription` : dîner, plateau, privatisation et soirée à liste
   prennent des noms ; une nuit ouverte et un coucher de soleil n'en
   prennent pas.

   PAS DE TABLE NOUVELLE : une inscription est un message. Elle se range
   dans `Contact` — la boîte que l'équipe lit déjà — avec le rendez-vous
   (`newsId`), le nombre de convives (`guests`) et la note dans le corps
   du message. Rien à joindre, rien à relancer. La jauge du 2026-10-30 a
   ajouté ces deux colonnes (migration
   `20261030075057_add_event_registration_capacity`), pas un second
   fichier d'inscrits à tenir en parallèle de la boîte.

   L'e-mail de `Contact` est obligatoire en base ; quand le visiteur n'en
   donne pas, l'adresse est dérivée dans un domaine réservé (RFC 2606) et
   n'est donc jamais délivrable — le téléphone reste le seul contact réel,
   comme pour les réservations.

   LA JAUGE (ordre du 2026-10-30, « s'inscrire à certains événements avec
   des limites de personnes ») : `News.registrationCapacity` fixe le total
   de personnes, convives compris ; `Contact.guests` dit ce qui est déjà
   pris. Les deux se lisent DANS UNE TRANSACTION, sous verrou de la ligne
   `News` : sans lui, deux inscriptions simultanées liraient le même
   « restant » et la table déborderait d'un convive. Le refus est un 409,
   pas un 500 — la soirée est pleine, elle n'est pas cassée.
========================================================= */

const CONVIVES_MIN = 1;
const CONVIVES_MAX = 10;

/* Le domaine réservé des inscriptions sans e-mail. Distinct de
   `phone.nubi.invalid` : une inscription n'ouvre pas de compte. */
const INSCRIPTION_DOMAIN = "inscription.nubi.invalid";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Un numéro se juge à ce qu'il porte : au moins six chiffres pour joindre
   quelqu'un. Le format international (le sélecteur du formulaire en pose
   un) passe tel quel. */
const digitsOf = (phone: string) => phone.replace(/\D/g, "");

const dateHeure = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Porto-Novo",
  dateStyle: "full",
  timeStyle: "short",
});

function corpsDeLInscription({
  title,
  slug,
  guests,
  note,
  eventStartAt,
}: {
  title: string;
  slug: string;
  guests: number;
  note: string;
  eventStartAt: Date | null;
}) {
  const lignes = [
    `Inscription — ${title}`,
    `Rendez-vous : ${slug}`,
    `Convives : ${guests}`,
  ];

  if (eventStartAt) {
    lignes.push(`Date : ${dateHeure.format(eventStartAt)}`);
  }

  if (note) {
    lignes.push("", note);
  }

  return lignes.join("\n");
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const limited = rateLimit(`inscription:${clientIp(request)}`, {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const { slug } = await params;

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const note =
      typeof body.message === "string" ? body.message.trim() : "";

    const guestsDemandes =
      typeof body.guests === "number"
        ? body.guests
        : Number.parseInt(String(body.guests ?? ""), 10);

    const guests = Number.isFinite(guestsDemandes)
      ? Math.trunc(guestsDemandes)
      : Number.NaN;

    if (name.length < 2) {
      return NextResponse.json(
        { message: "Le nom est trop court" },
        { status: 400 }
      );
    }

    if (digitsOf(phone).length < 6) {
      return NextResponse.json(
        { message: "Numéro de téléphone invalide" },
        { status: 400 }
      );
    }

    if (email && !emailRegex.test(email)) {
      return NextResponse.json(
        { message: "Adresse email invalide" },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(guests) ||
      guests < CONVIVES_MIN ||
      guests > CONVIVES_MAX
    ) {
      return NextResponse.json(
        {
          message: `Le nombre de convives va de ${CONVIVES_MIN} à ${CONVIVES_MAX}`,
        },
        { status: 400 }
      );
    }

    const news = await prisma.news.findUnique({
      where: { slug },
    });

    if (!news) {
      return NextResponse.json(
        { message: "Événement introuvable" },
        { status: 404 }
      );
    }

    /* Publié ET pas fini : une soirée brouillon ne prend pas de noms, et
       une soirée passée davantage encore. */
    if (news.status !== "PUBLISHED" || !surInscription(news)) {
      return NextResponse.json(
        {
          message:
            "Cet événement ne prend pas d'inscription",
        },
        { status: 409 }
      );
    }

    /* La jauge et l'écriture, dans la même transaction. Le verrou de ligne
       tient les inscriptions concurrentes en file : chacune lit un restant
       à jour, la dernière refusée est refusée pour de vrai. */
    const resultat = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "News" WHERE id = ${news.id} FOR UPDATE`;

      const somme = await tx.contact.aggregate({
        _sum: { guests: true },
        where: { newsId: news.id },
      });

      const places = placesRestantes(
        news.registrationCapacity,
        somme._sum.guests ?? 0
      );

      if (
        places.complet ||
        (places.restantes !== null && guests > places.restantes)
      ) {
        return { refus: true as const, places };
      }

      const contact = await tx.contact.create({
        data: {
          name,
          phone,
          email:
            email ||
            `${digitsOf(phone)}@${INSCRIPTION_DOMAIN}`,
          message: corpsDeLInscription({
            title: news.title,
            slug: news.slug,
            guests,
            note,
            eventStartAt: news.eventStartAt,
          }),
          newsId: news.id,
          guests,
        },
      });

      return { refus: false as const, contact, places };
    });

    if (resultat.refus) {
      const { places } = resultat;

      return NextResponse.json(
        {
          message: places.complet
            ? "Cette soirée est complète"
            : `Il ne reste que ${phraseDesPlaces(places)}`,
          complet: places.complet,
          restantes: places.restantes,
          capacite: places.capacite,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: "Inscription enregistrée",
        restantes: resultat.places.restantes,
        capacite: resultat.places.capacite,
        contact: {
          id: resultat.contact.id,
          createdAt: resultat.contact.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de l'inscription à l'événement :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible d'enregistrer l'inscription, veuillez réessayer",
      },
      { status: 500 }
    );
  }
}
