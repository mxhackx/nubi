/* Verification #183 — fabrique le jeton de session admin pour curler les
   écrans de la console en local. Lecture seule en base, aucune écriture.
   Le jeton n'est jamais imprimé : il est écrit dans tmp-check/cookie183.txt,
   que le shell lit par substitution. */

import { writeFileSync } from "node:fs";

import { SignJWT } from "jose";

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

process.loadEnvFile(new URL("../.env", import.meta.url).pathname);

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const admin = await prisma.admin.findFirst({
  where: { isActive: true },
  select: { id: true, email: true },
});

if (!admin) {
  console.error("aucun administrateur actif en base");
  process.exit(1);
}

const secret = new TextEncoder().encode(process.env.AUTH_SECRET!);

const token = await new SignJWT({ adminId: admin.id, email: admin.email })
  .setProtectedHeader({ alg: "HS256" })
  .setIssuedAt()
  .setExpirationTime("1h")
  .sign(secret);

writeFileSync(new URL("./cookie183.txt", import.meta.url), token, {
  mode: 0o600,
});

console.log(`session prête · administrateur ${admin.email}`);

await prisma.$disconnect();
