import "dotenv/config";
import { PrismaClient } from '../src/generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';

const p = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const news = await p.news.findMany({
  orderBy: { eventStartAt: 'asc' },
  select: {
    slug: true, title: true, excerpt: true, category: true, status: true,
    featured: true, eventStartAt: true, eventEndAt: true,
    registrationCapacity: true,
    content: true,
    space: { select: { type: true, name: true, capacity: true } },
    image: { select: { url: true } },
  },
});

for (const n of news) {
  console.log('---', n.slug, '|', n.category, '|', n.status, '| cap', n.registrationCapacity,
    '| space', n.space?.type, n.space?.name, '| img', n.image?.url?.slice(0, 40));
  console.log('  titre:', n.title, '| excerpt:', (n.excerpt ?? '').slice(0, 60));
  const paragraphs = (n.content ?? '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  console.log('  paragraphes:', paragraphs.length, '| mots:', (n.content ?? '').split(/\s+/).filter(Boolean).length);
  paragraphs.forEach((par, i) => console.log(`    [${i}] ${par.slice(0, 110)}`));
}

console.log('total news', news.length);
console.log('contacts', await p.contact.count());
await p.$disconnect();
