"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { FoodArtwork } from "@/components/food/FoodArtwork";
import { FoodCard } from "@/components/food/FoodCard";
import { getItemsByCategory } from "@/lib/data/menu";
import type { Category } from "@/lib/types";

type CategoryMeta = {
  id: Category;
  label: string;
};

const CATEGORIES: readonly CategoryMeta[] = [
  { id: "burgers", label: "Burgers" },
  { id: "pizza", label: "Pizza" },
  { id: "bowls", label: "Bowls" },
  { id: "sides", label: "Sides" },
  { id: "drinks", label: "Drinks" },
  { id: "desserts", label: "Desserts" },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function CategorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<Category>("burgers");
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  });

  const headerY = useTransform(smoothScroll, [0, 0.5, 1], [16, 0, -16]);
  const catEvenY = useTransform(smoothScroll, [0, 0.5, 1], [14, 0, -14]);
  const catOddY = useTransform(smoothScroll, [0, 0.5, 1], [24, 4, -18]);
  const dividerY = useTransform(smoothScroll, [0, 0.5, 1], [10, 0, -10]);

  const activeItems = getItemsByCategory(activeCategory);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="categories-heading"
      className="border-b border-border/70 bg-background py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Clean editorial section header */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: headerY }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              Menu Categories
            </p>
            <h2
              id="categories-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight text-foreground sm:text-4xl"
            >
              Browse by category
            </h2>
          </div>

          <Link
            href={`/menu#${activeCategory}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent"
          >
            <span>View full menu</span>
            <span aria-hidden="true">→</span>
          </Link>
        </motion.div>

        {/* Image-only 6-category selector with subtle parallax */}
        <div
          role="tablist"
          aria-label="Food categories"
          className="mt-8 grid grid-cols-3 gap-4 sm:grid-cols-6 sm:gap-5"
        >
          {CATEGORIES.map((category, idx) => {
            const categoryItems = getItemsByCategory(category.id);
            const count = categoryItems.length;
            const categoryImage = categoryItems.find((item) => item.image)?.image;
            const isActive = activeCategory === category.id;

            return (
              <motion.div
                key={category.id}
                style={
                  prefersReducedMotion
                    ? undefined
                    : { y: idx % 2 === 0 ? catEvenY : catOddY }
                }
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-label={`${category.label} (${count} ${count === 1 ? "item" : "items"})`}
                  title={category.label}
                  onClick={() => setActiveCategory(category.id)}
                  className={`group relative mx-auto block aspect-square w-full max-w-[120px] cursor-pointer overflow-hidden rounded-full border-2 bg-surface transition-all duration-300 ${
                    isActive
                      ? "scale-105 border-accent ring-4 ring-accent/25 shadow-[0_16px_38px_-10px_rgba(225,45,36,0.6)]"
                      : "border-border opacity-80 hover:scale-105 hover:border-accent/60 hover:opacity-100 hover:shadow-[0_12px_28px_-10px_rgba(225,45,36,0.35)]"
                  }`}
                >
                  {categoryImage ? (
                    <Image
                      src={categoryImage}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 110px, 120px"
                      className="object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-surface-muted/70">
                      <FoodArtwork category={category.id} className="h-12 w-12" />
                    </div>
                  )}

                  {/* Bottom gradient scrim + curved category label */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                  />
                  <svg
                    viewBox="0 0 120 120"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id={`${uid}-cat-${category.id}`}
                        d="M 20.2,83 A 46,46 0 0,0 99.8,83"
                      />
                    </defs>
                    <text
                      fill="#fff9f7"
                      style={{
                        fontSize: "9.5px",
                        fontWeight: 600,
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        textShadow: "0 1px 4px rgba(0, 0, 0, 0.9)",
                      }}
                    >
                      <textPath
                        href={`#${uid}-cat-${category.id}`}
                        startOffset="50%"
                        textAnchor="middle"
                      >
                        {category.label}
                      </textPath>
                    </text>
                  </svg>

                  <span className="sr-only">{category.label}</span>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Red divider & generous breathing room between categories and products */}
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: dividerY }}
          className="my-10 h-px w-full bg-gradient-to-r from-accent/15 via-accent/75 to-accent/15 sm:my-12"
        />

        {/* Clean product grid below */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {activeItems.map((item, idx) => (
              <FoodCard key={item.id} item={item} index={idx} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
