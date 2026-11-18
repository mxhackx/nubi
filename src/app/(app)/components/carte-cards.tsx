"use client";

import { motion } from "motion/react";

import type { MenuItem } from "@/lib/nubi/menu";

import { Photo } from "@/components/photo";
export function CarteCards({ items }: { items: MenuItem[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, index) => {
        return (
          <motion.article
            key={`${item.sectionSlug}-${item.slug}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (index % 4) * 0.08 }}
            whileHover={{
              y: -12,
              rotate: index % 2 === 1 ? -1 : 1,
            }}
            className="group relative overflow-hidden border border-encre/10 transition-all duration-500 hover:border-encre hover:shadow-[0_22px_46px_-28px_rgba(10,10,11,0.45)]"
          >

            <div className="relative aspect-[0.9] overflow-hidden">
              <Photo
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-noir/45 via-transparent to-transparent p-5 pt-16">
                <h3 className="font-revolve text-3xl leading-none tracking-[-0.02em] text-blanc md:text-4xl">
                  {item.name}
                </h3>
                <p className="mt-3 max-w-[32ch] text-sm leading-6 text-blanc/90 [text-shadow:0_1px_10px_rgb(0_0_0/0.65)]">
                  {item.description}
                </p>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
