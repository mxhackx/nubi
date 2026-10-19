import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const rows = await prisma.reservation.findMany({ select: { reference: true, space: true, spaceId: true, depositAmount: true } });
console.log(JSON.stringify(rows));
await prisma.$disconnect();
