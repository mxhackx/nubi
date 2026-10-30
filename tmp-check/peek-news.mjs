import { PrismaClient } from '../src/generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';

const p = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const news = await p.news.findMany({ select: { slug:true, title:true, category:true, status:true, eventStartAt:true, space: { select: { type:true, capacity:true } } } });
console.log(JSON.stringify(news, null, 1));
console.log('contacts', await p.contact.count());
await p.$disconnect();
