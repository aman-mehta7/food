"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { FoodCanvas } from "@/components/food/FoodCanvas";

export function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-background via-background/40 to-transparent" />

      <div className="absolute inset-0 z-20">
        <FoodCanvas className="h-full w-full" />
      </div>

      <div className="pointer-events-none relative z-30 mx-auto flex min-h-[100svh] max-w-5xl flex-col justify-end px-6 pb-16 pt-28">
        <motion.p
          className="font-[family-name:var(--font-display)] text-5xl tracking-tight text-foreground sm:text-6xl md:text-7xl"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          Bite
        </motion.p>

        <motion.h1
          className="mt-4 max-w-lg text-2xl leading-snug text-foreground sm:text-3xl"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          Hot food, delivered fast.
        </motion.h1>

        <motion.p
          className="mt-3 max-w-md text-base text-muted sm:text-lg"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          Order from the menu and get your favorites at the door.
        </motion.p>

        <motion.div
          className="pointer-events-auto mt-8"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            href="/menu"
            className="inline-block bg-accent px-6 py-3 text-sm text-accent-foreground transition-opacity hover:opacity-90"
          >
            Order now
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
