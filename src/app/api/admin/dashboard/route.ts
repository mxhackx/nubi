import { NextResponse } from "next/server";
import { mediaProjection } from "@/lib/media/reference";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function GET() {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const now = new Date();

    /*
     * Début / fin de la journée actuelle
     */
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    /*
     * Début / fin des 30 derniers jours
     */
    const startOf30Days = new Date(now);
    startOf30Days.setDate(
      startOf30Days.getDate() - 30
    );
    startOf30Days.setHours(0, 0, 0, 0);

    /*
     * ---------------------------------------------------------
     * STATISTIQUES PRINCIPALES
     * ---------------------------------------------------------
     */

    const [
      reservationsToday,
      reservationsPending,
      reservationsConfirmed,
      reservationsCompleted,
      reservationsCancelled,

      contactsNew,

      reviewsPending,
      reviewsPublished,

      newsPublished,
      newsDrafts,

      spaces,

      totalMenuSections,
      totalMenuItems,

      totalGalleryAlbums,
      totalGalleryImages,

      totalReservations30Days,
    ] = await Promise.all([
      /*
       * Réservations aujourd'hui
       */
      prisma.reservation.count({
        where: {
          date: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
      }),

      /*
       * Réservations en attente
       */
      prisma.reservation.count({
        where: {
          status: "PENDING",
        },
      }),

      /*
       * Réservations confirmées
       */
      prisma.reservation.count({
        where: {
          status: "CONFIRMED",
        },
      }),

      /*
       * Réservations terminées
       */
      prisma.reservation.count({
        where: {
          status: "COMPLETED",
        },
      }),

      /*
       * Réservations annulées
       */
      prisma.reservation.count({
        where: {
          status: "CANCELLED",
        },
      }),

      /*
       * Nouveaux contacts
       */
      prisma.contact.count({
        where: {
          status: "NEW",
        },
      }),

      /*
       * Avis à modérer
       */
      prisma.review.count({
        where: {
          status: "PENDING",
        },
      }),

      /*
       * Avis publiés
       */
      prisma.review.count({
        where: {
          status: "PUBLISHED",
        },
      }),

      /*
       * Actualités publiées
       */
      prisma.news.count({
        where: {
          status: "PUBLISHED",
        },
      }),

      /*
       * Brouillons
       */
      prisma.news.count({
        where: {
          status: "DRAFT",
        },
      }),

      /*
       * Espaces
       */
      prisma.space.findMany({
        orderBy: {
          position: "asc",
        },

        select: {
          id: true,
          name: true,
          slug: true,
          type: true,
          image: mediaProjection,
          capacity: true,
          /* L'acompte réglé pour l'espace : le nombre que le visiteur doit
             réellement payer aujourd'hui, et celui que la console aligne. */
          depositAmount: true,
          isActive: true,

          _count: {
            select: {
              reservations: true,
              menuSections: true,
              galleryAlbums: true,
              news: true,
              reviews: true,
            },
          },
        },
      }),

      /*
       * Sections de menu
       */
      prisma.menuSection.count({
        where: {
          isActive: true,
        },
      }),

      /*
       * Plats / boissons
       */
      prisma.menuItem.count({
        where: {
          isAvailable: true,
        },
      }),

      /*
       * Albums
       */
      prisma.galleryAlbum.count({
        where: {
          isActive: true,
        },
      }),

      /*
       * Images
       */
      prisma.galleryImage.count({
        where: {
          isActive: true,
        },
      }),

      /*
       * Réservations des 30 derniers jours
       */
      prisma.reservation.count({
        where: {
          createdAt: {
            gte: startOf30Days,
          },
        },
      }),
    ]);

    /*
     * ---------------------------------------------------------
     * RÉSERVATIONS RÉCENTES
     * ---------------------------------------------------------
     */

    const recentReservations =
      await prisma.reservation.findMany({
        orderBy: {
          createdAt: "desc",
        },

        take: 8,

        select: {
          id: true,
          reference: true,
          date: true,
          time: true,
          space: true,
          guests: true,
          name: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
        },
      });

    /*
     * ---------------------------------------------------------
     * CONTACTS RÉCENTS
     * ---------------------------------------------------------
     */

    const recentContacts =
      await prisma.contact.findMany({
        orderBy: {
          createdAt: "desc",
        },

        take: 6,

        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          message: true,
          status: true,
          createdAt: true,
        },
      });

    /*
     * ---------------------------------------------------------
     * AVIS RÉCENTS
     * ---------------------------------------------------------
     */

    const recentReviews =
      await prisma.review.findMany({
        orderBy: {
          createdAt: "desc",
        },

        take: 6,

        select: {
          id: true,
          name: true,
          rating: true,
          title: true,
          content: true,
          status: true,
          publishedAt: true,
          createdAt: true,

          space: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
        },
      });

    /*
     * ---------------------------------------------------------
     * ACTUALITÉS RÉCENTES
     * ---------------------------------------------------------
     */

    const recentNews =
      await prisma.news.findMany({
        orderBy: {
          createdAt: "desc",
        },

        take: 6,

        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          publishedAt: true,
          createdAt: true,
          image: mediaProjection,

          space: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
        },
      });

    /*
     * ---------------------------------------------------------
     * RÉPARTITION DES RÉSERVATIONS PAR ESPACE
     * ---------------------------------------------------------
     */

    const reservationsBySpace =
      await prisma.reservation.groupBy({
        by: ["space"],

        _count: {
          _all: true,
        },

        where: {
          createdAt: {
            gte: startOf30Days,
          },
        },
      });

    /*
     * ---------------------------------------------------------
     * RÉSERVATIONS PAR STATUT
     * ---------------------------------------------------------
     */

    const reservationsByStatus =
      await prisma.reservation.groupBy({
        by: ["status"],

        _count: {
          _all: true,
        },

        where: {
          createdAt: {
            gte: startOf30Days,
          },
        },
      });

    /*
     * ---------------------------------------------------------
     * AVIS PAR NOTE
     * ---------------------------------------------------------
     */

    const reviewsByRating =
      await prisma.review.groupBy({
        by: ["rating"],

        _count: {
          _all: true,
        },

        where: {
          status: "PUBLISHED",
        },
      });

    /*
     * ---------------------------------------------------------
     * ACTIVITÉ RÉCENTE
     * ---------------------------------------------------------
     *
     * On regroupe les différents contenus récents afin que
     * le frontend puisse afficher une timeline simple.
     */

    const activity = [
      ...recentReservations.map(
        (reservation) => ({
          id: `reservation-${reservation.id}`,
          type: "reservation" as const,
          title:
            `Nouvelle réservation ${reservation.reference}`,
          description:
            `${reservation.name} · ${reservation.guests} personne${
              reservation.guests > 1
                ? "s"
                : ""
            }`,
          status: reservation.status,
          createdAt:
            reservation.createdAt,
        })
      ),

      ...recentContacts.map(
        (contact) => ({
          id: `contact-${contact.id}`,
          type: "contact" as const,
          title:
            `Message de ${contact.name}`,
          description:
            contact.message.length > 100
              ? `${contact.message.slice(0, 100)}…`
              : contact.message,
          status: contact.status,
          createdAt:
            contact.createdAt,
        })
      ),

      ...recentReviews.map(
        (review) => ({
          id: `review-${review.id}`,
          type: "review" as const,
          title:
            `Nouvel avis de ${review.name}`,
          description:
            `${review.rating ? `${review.rating}/5` : "Sans note"}${
              review.space
                ? ` · ${review.space.name}`
                : ""
            }`,
          status: review.status,
          createdAt:
            review.createdAt,
        })
      ),

      ...recentNews.map(
        (news) => ({
          id: `news-${news.id}`,
          type: "news" as const,
          title:
            news.title,
          description:
            news.status === "PUBLISHED"
              ? "Actualité publiée"
              : "Nouvelle actualité",
          status: news.status,
          createdAt:
            news.createdAt,
        })
      ),
    ]
      .sort(
        (a, b) =>
          b.createdAt.getTime() -
          a.createdAt.getTime()
      )
      .slice(0, 15);

    /*
     * ---------------------------------------------------------
     * RÉPONSE
     * ---------------------------------------------------------
     */

    return NextResponse.json(
      {
        success: true,

        generatedAt: now,

        overview: {
          reservations: {
            today: reservationsToday,
            pending: reservationsPending,
            confirmed: reservationsConfirmed,
            completed: reservationsCompleted,
            cancelled: reservationsCancelled,
            last30Days:
              totalReservations30Days,
          },

          contacts: {
            new: contactsNew,
          },

          reviews: {
            pending: reviewsPending,
            published: reviewsPublished,
          },

          news: {
            published: newsPublished,
            drafts: newsDrafts,
          },

          menu: {
            sections:
              totalMenuSections,
            items:
              totalMenuItems,
          },

          gallery: {
            albums:
              totalGalleryAlbums,
            images:
              totalGalleryImages,
          },
        },

        spaces: spaces.map(
          (space) => ({
            id: space.id,
            name: space.name,
            slug: space.slug,
            type: space.type,
            image: space.image,
            capacity: space.capacity,
            depositAmount: space.depositAmount,
            isActive:
              space.isActive,

            _count: {
              reservations:
                space._count.reservations,

              menuSections:
                space._count.menuSections,

              galleryAlbums:
                space._count.galleryAlbums,

              news:
                space._count.news,

              reviews:
                space._count.reviews,
            },
          })
        ),

        analytics: {
          reservationsBySpace:
            reservationsBySpace.map(
              (item) => ({
                space: item.space,
                count:
                  item._count._all,
              })
            ),

          reservationsByStatus:
            reservationsByStatus.map(
              (item) => ({
                status: item.status,
                count:
                  item._count._all,
              })
            ),

          reviewsByRating:
            reviewsByRating.map(
              (item) => ({
                rating: item.rating,
                count:
                  item._count._all,
              })
            ),
        },

        recent: {
          reservations:
            recentReservations,

          contacts:
            recentContacts,

          reviews:
            recentReviews,

          news:
            recentNews,
        },

        activity,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "Dashboard error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Impossible de récupérer les données du dashboard",
      },
      {
        status: 500,
      }
    );
  }
}
