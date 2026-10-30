import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const copies = {
  TERRASSE: {
    shortDescription:
      "Une terrasse de plein air entre les arbres et la mer, où le jour prend son temps.",
    description:
      "Une terrasse de plein air, entre les arbres et la mer, pensée pour les longues journées de Cotonou — du premier café au coucher du soleil.",
  },
  BOITE: {
    shortDescription:
      "Quand la terrasse s'éteint, le bar s'allume et la nuit prend le relais.",
  },
} as const;

async function main() {
  for (const [type, data] of Object.entries(copies)) {
    const row = await prisma.space.update({
      where: { type: type as "TERRASSE" | "BOITE" },
      data,
      select: { type: true, shortDescription: true, description: true },
    });
    console.log(JSON.stringify(row));
  }

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
