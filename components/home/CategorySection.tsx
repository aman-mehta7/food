"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
  const [activeCategory, setActiveCategory] = useState<Category>("burgers");
  const prefersReducedMotion = useReducedMotion();

  const activeItems = getItemsByCategory(activeCategory);

  return (
    <section
      aria-labelledby="categories-heading"
      className="border-b border-border/70 bg-background py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Clean editorial section header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
        </div>

        {/* Simple, clean 6-category selector */}
        <div
          role="tablist"
          aria-label="Food categories"
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
          {CATEGORIES.map((category) => {
            const count = getItemsByCategory(category.id).length;
            const isActive = activeCategory === category.id;

            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category.id)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                  isActive
                    ? "border-foreground bg-foreground text-background shadow-sm"
                    : "border-border bg-surface text-foreground hover:border-foreground/25"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    isActive ? "bg-background/15" : "bg-surface-muted/60"
                  }`}
                >
                  <FoodArtwork category={category.id} className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-[family-name:var(--font-display)] text-sm leading-tight">
                    {category.label}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      isActive ? "text-background/75" : "text-muted"
                    }`}
                  >
                    {count} {count === 1 ? "item" : "items"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean product grid directly below */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {activeItems.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
