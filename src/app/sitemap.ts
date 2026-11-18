import type { MetadataRoute } from "next";

import { prisma } from "@/lib/prisma";
import { PUBLIC_PATHS, SITE_ORIGIN } from "@/lib/nubi/site";

/* Plan du site */

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = PUBLIC_PATHS.map((path) => ({
    url: `${SITE_ORIGIN}${path === "/" ? "" : path}`,
    lastModified: new Date(),
    changeFrequency: path === "/blog" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));

  try {
    const news = await prisma.news.findMany({
      where: { status: "PUBLISHED" },
      select: {
        slug: true,
        publishedAt: true,
        eventStartAt: true,
      },
      orderBy: { publishedAt: "desc" },
    });

    const evenements: MetadataRoute.Sitemap = news.map((item) => ({
      url: `${SITE_ORIGIN}/events/${item.slug}`,
      lastModified: item.publishedAt ?? item.eventStartAt ?? new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    }));

    return [...pages, ...evenements];
  } catch {
    return pages;
  }
}
