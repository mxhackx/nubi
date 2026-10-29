const { PrismaClient } = await import("./src/generated/prisma/client.js").catch(() => import("@prisma/client"));
const { PrismaPg } = await import("@prisma/adapter-pg");
const { readFileSync } = await import("node:fs");
// .env local, lu par le client lui-même
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const want = ["soiree-robe-noire-bar", "evenement-table-fleurs", "evenement-decor-fleurs", "soiree-bar-neon-6", "salle-lumiere-bleue", "pre-ouverture-tapis-rouge"];
const media = await prisma.media.findMany({ where: { url: { in: want.map((w) => `/images/${w}.webp`) } }, select: { id: true, url: true, alt: true } });
const byUrl = new Map(media.map((m) => [m.url, m]));
for (const w of want) console.log(w.padEnd(26), byUrl.get(`/images/${w}.webp`)?.id ?? "ABSENT");
const news = await prisma.news.findMany({ where: { slug: { in: ["nubi-halloween", "nubi-private"] } }, select: { slug: true, imageId: true, title: true } });
console.log(news);
await prisma.$disconnect();
