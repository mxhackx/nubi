"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Clock3,
  CalendarDays,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface Article {
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  href: string;
}

/* =========================================================
   DATA
========================================================= */

const articles: Article[] = [
  {
    title: "The art of a memorable dinner",
    excerpt:
      "What makes a dinner unforgettable? We explore the small details that transform a simple meal into a lasting experience.",
    category: "Restaurant",
    date: "Sept. 10, 2026",
    readTime: "5 min read",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=90",
    href: "/blog/art-of-a-memorable-dinner",
  },
  {
    title: "Why seasonal ingredients matter",
    excerpt:
      "Cooking with the seasons means better ingredients, better flavors and a menu that constantly evolves.",
    category: "Food",
    date: "Sept. 6, 2026",
    readTime: "4 min read",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85",
    href: "/blog/seasonal-ingredients",
  },
  {
    title: "Behind the kitchen",
    excerpt:
      "Meet the people behind every plate and discover what happens before a dish reaches your table.",
    category: "Behind the scenes",
    date: "Aug. 29, 2026",
    readTime: "6 min read",
    image:
      "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=85",
    href: "/blog/behind-the-kitchen",
  },
  {
    title: "A table for two",
    excerpt:
      "A quiet dinner, good food and the right atmosphere. Our guide to making an evening together feel special.",
    category: "Experiences",
    date: "Aug. 21, 2026",
    readTime: "4 min read",
    image:
      "https://images.unsplash.com/photo-1525182008055-f88b95ff7980?auto=format&fit=crop&w=1000&q=85",
    href: "/blog/a-table-for-two",
  },
  {
    title: "The ingredients we love",
    excerpt:
      "From fresh herbs to carefully selected produce, these are some of the ingredients that define our kitchen.",
    category: "Ingredients",
    date: "Aug. 14, 2026",
    readTime: "5 min read",
    image:
      "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=1000&q=85",
    href: "/blog/ingredients-we-love",
  },
  {
    title: "How we build our menu",
    excerpt:
      "A menu should feel simple. Behind that simplicity is a process of testing, tasting and refining.",
    category: "Our kitchen",
    date: "Aug. 5, 2026",
    readTime: "7 min read",
    image:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1000&q=85",
    href: "/blog/how-we-build-our-menu",
  },
];

/* =========================================================
   ARTICLE CARD
========================================================= */

function ArticleCard({
  article,
  featured = false,
}: {
  article: Article;
  featured?: boolean;
}) {
  return (
    <article
      className={
        featured
          ? "group overflow-hidden rounded-[2rem] border border-neutral-200 bg-white md:rounded-[2.5rem]"
          : "group overflow-hidden rounded-2xl border border-neutral-200 bg-white"
      }
    >
      {/* Image */}

      <Link
        href={article.href}
        className={
          featured
            ? "relative block h-[380px] overflow-hidden sm:h-[480px]"
            : "relative block h-64 overflow-hidden"
        }
      >
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes={
            featured
              ? "(max-width: 768px) 100vw, 70vw"
              : "(max-width: 768px) 100vw, 33vw"
          }
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />

        <div className="absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-black/20" />

        {/* Category */}

        <div className="absolute left-5 top-5 rounded-full border border-white/30 bg-black/30 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
          {article.category}
        </div>

        {/* Arrow */}

        <div className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-neutral-950 shadow-xl transition-all duration-300 group-hover:-translate-y-1">
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </Link>

      {/* Content */}

      <div className={featured ? "p-7 sm:p-9" : "p-6"}>
        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
          <span>{article.date}</span>

          <span className="h-1 w-1 rounded-full bg-neutral-300" />

          <span className="flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" />
            {article.readTime}
          </span>
        </div>

        <Link href={article.href}>
          <h2
            className={
              featured
                ? "mt-5 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.045em] transition-colors group-hover:text-neutral-500 sm:text-5xl"
                : "mt-4 text-2xl font-semibold leading-tight tracking-[-0.04em] transition-colors group-hover:text-neutral-500"
            }
          >
            {article.title}
          </h2>
        </Link>

        <p
          className={
            featured
              ? "mt-5 max-w-2xl text-base leading-7 text-neutral-500 sm:text-lg"
              : "mt-3 text-sm leading-6 text-neutral-500"
          }
        >
          {article.excerpt}
        </p>

        <Link
          href={article.href}
          className="group/link mt-6 inline-flex items-center gap-2 text-sm font-semibold text-neutral-950 transition-all duration-200 hover:gap-3"
        >
          Read article
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

/* =========================================================
   BLOG
========================================================= */

export default function BlogPage() {
  const featuredArticle = articles[0];
  const remainingArticles = articles.slice(1);

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <main>
        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="px-6 pb-16 pt-16 md:px-10 md:pb-20 md:pt-24">
          <div className="mx-auto max-w-7xl">
            {/* Label */}

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-8 bg-neutral-300" />

              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
                Journal
              </p>

              <span className="h-px w-8 bg-neutral-300" />
            </div>

            {/* Title */}

            <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
              <div>
                <h1 className="max-w-5xl text-6xl font-semibold leading-[0.9] tracking-[-0.065em] sm:text-7xl md:text-8xl">
                  Stories from
                  <br />
                  <span className="font-normal italic">our table.</span>
                </h1>
              </div>

              <div className="max-w-sm lg:pb-2">
                <p className="text-base leading-7 text-neutral-500">
                  Recipes, stories, people and ideas from our kitchen.
                  Discover what happens behind every plate.
                </p>
              </div>
            </div>

            {/* Categories */}

            <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-6">
              {[
                "All stories",
                "Food",
                "Restaurant",
                "Experiences",
                "Behind the scenes",
              ].map((category, index) => (
                <Link
                  key={category}
                  href={
                    index === 0
                      ? "/blog"
                      : `/blog/category/${category
                          .toLowerCase()
                          .replaceAll(" ", "-")}`
                  }
                  className={`rounded-full border px-4 py-2.5 text-xs font-medium transition-all duration-200 ${
                    index === 0
                      ? "border-neutral-950 bg-neutral-950 text-white"
                      : "border-neutral-200 text-neutral-500 hover:border-neutral-950 hover:text-neutral-950"
                  }`}
                >
                  {category}
                </Link>
              ))}

              {/* Search */}

              <button
                type="button"
                className="ml-auto flex items-center gap-2 rounded-full border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-500 transition-all hover:border-neutral-950 hover:text-neutral-950"
              >
                <Search className="h-3.5 w-3.5" />
                Search
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================
            FEATURED ARTICLE
        ===================================================== */}

        <section className="px-6 pb-20 md:px-10 md:pb-28">
          <div className="mx-auto max-w-7xl">
            <ArticleCard article={featuredArticle} featured />
          </div>
        </section>

        {/* =====================================================
            LATEST STORIES
        ===================================================== */}

        <section className="border-t border-neutral-200 px-6 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-7xl">
            {/* Header */}

            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-500">
                  Latest stories
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">
                  From the journal.
                </h2>
              </div>

              <p className="max-w-xs text-sm leading-6 text-neutral-400 sm:text-right">
                A closer look at our food, our people and the experience
                around the table.
              </p>
            </div>

            {/* Grid */}

            <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {remainingArticles.map((article) => (
                <ArticleCard key={article.title} article={article} />
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================
            NEWSLETTER
        ===================================================== */}

        <section className="bg-neutral-50 px-6 py-20 md:px-10 md:py-28">
          <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_.8fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-500">
                Stay in the loop
              </p>

              <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-6xl">
                Good food.
                <br />
                <span className="font-normal italic">
                  Straight to your inbox.
                </span>
              </h2>
            </div>

            <div>
              <p className="text-sm leading-6 text-neutral-500">
                Receive occasional stories, seasonal news and special
                announcements from our restaurant.
              </p>

              <form className="mt-6">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="email"
                    placeholder="Your email address"
                    className="h-12 flex-1 rounded-full border border-neutral-200 bg-white px-5 text-sm outline-none transition focus:border-neutral-950"
                  />

                  <button
                    type="submit"
                    className="group flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Subscribe
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* =====================================================
            ARCHIVE
        ===================================================== */}

        <section className="border-t border-neutral-200 px-6 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-500">
                  Browse
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                  Explore the archive.
                </h2>
              </div>

              <div className="divide-y divide-neutral-200 border-t border-neutral-200">
                {[
                  ["September 2026", "1 story"],
                  ["August 2026", "3 stories"],
                  ["July 2026", "6 stories"],
                  ["June 2026", "4 stories"],
                  ["May 2026", "7 stories"],
                ].map(([month, count]) => (
                  <Link
                    key={month}
                    href={`/blog/archive/${month
                      .toLowerCase()
                      .replace(" ", "-")}`}
                    className="group flex items-center justify-between py-6"
                  >
                    <div className="flex items-center gap-4">
                      <CalendarDays className="h-4 w-4 text-neutral-400" />

                      <span className="text-lg font-medium transition-colors group-hover:text-neutral-500">
                        {month}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-xs text-neutral-400">
                        {count}
                      </span>

                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            FINAL CTA
        ===================================================== */}

        <section className="bg-neutral-950 px-6 py-24 text-white md:px-10 md:py-32">
          <div className="mx-auto flex max-w-5xl flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-500">
                Your table is waiting
              </p>

              <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-6xl">
                Read less.
                <br />
                <span className="font-normal italic">
                  Taste more.
                </span>
              </h2>
            </div>

            <Link
              href="/book"
              className="group flex w-fit items-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-semibold text-neutral-950 transition-all duration-300 hover:-translate-y-1"
            >
              Book a Table

              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      </main>

    </div>
  );
}
