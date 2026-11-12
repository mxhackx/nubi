import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

/* Les inscriptions à la lettre du NUBI sont rangées dans la boîte de
   messages (`Contact`) sous le nom « Newsletter » : l'équipe les lit au même
   endroit que le reste, sans table de plus. Une adresse déjà inscrite
   répond comme une nouvelle — le visiteur n'a pas à savoir qui est abonné. */
const NOM = "Newsletter";
const MESSAGE = "Inscription à la newsletter (pied de page)";

// POST /api/newsletter  { email }
export async function POST(request: Request) {
  try {
    const limited = rateLimit(`newsletter:${clientIp(request)}`, {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const body = await request.json().catch(() => ({}));

    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json(
        { message: "Adresse email invalide" },
        { status: 400 }
      );
    }

    const dejaInscrit = await prisma.contact.findFirst({
      where: { email, name: NOM },
      select: { id: true },
    });

    if (!dejaInscrit) {
      await prisma.contact.create({
        data: { name: NOM, email, phone: "—", message: MESSAGE },
      });
    }

    return NextResponse.json(
      { message: "Merci, vous êtes inscrit à la lettre du NUBI." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erreur lors de l'inscription à la newsletter :", error);

    return NextResponse.json(
      { message: "Impossible de vous inscrire pour le moment." },
      { status: 500 }
    );
  }
}
