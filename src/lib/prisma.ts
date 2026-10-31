import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: pg.Pool | undefined;
};

// 1. Initialiser le pool de connexions pg de manière globale
if (!globalForPrisma.pgPool) {
  globalForPrisma.pgPool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1, // Crucial pour le Serverless : limite à 1 connexion par fonction Vercel
  });
}

// 2. Initialiser l'adaptateur Prisma avec le pool existant
const adapter = new PrismaPg(globalForPrisma.pgPool);

// 3. Exporter l'instance unique de Prisma Client
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
