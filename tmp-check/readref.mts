import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const rows = await prisma.reservation.findMany({ take: 3, orderBy: { createdAt: "desc" }, select: { id: true, reference: true, depositAmount: true, paymentStatus: true, status: true, email: true, telephone: true, fedapayTransactionId: true } });
console.log(JSON.stringify(rows, null, 1));
await prisma.$disconnect();
