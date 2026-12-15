"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useCart } from "@/lib/cart/store";
import { FoodArtwork } from "@/components/food/FoodArtwork";
import type { FoodItem } from "@/lib/types";

type FoodCardProps = {
  item: FoodItem;
  index?: number;
};

/** Capsule-shaped burger-halo product card with real photography, subtle parallax, and black-and-red styling. */
export function FoodCard({ item, index = 0 }: FoodCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const topArcId = `${uid}-top-arc`;
  const titleArcId = `${uid}-title-arc`;

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  });

  const isOdd = index % 2 === 1;
  const cardY = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    isOdd ? [24, 4, -16] : [14, 0, -14],
  );

  const rawPX = useMotionValue(0);
  const rawPY = useMotionValue(0);
  const haloPX = useSpring(rawPX, { stiffness: 180, damping: 22 });
  const haloPY = useSpring(rawPY, { stiffness: 180, damping: 22 });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    rawPX.set(nx * 5);
    rawPY.set(ny * 5);
  };

  const handlePointerLeave = () => {
    rawPX.set(0);
    rawPY.set(0);
  };

  const handleAdd = () => {
    addItem(item.id, 1);
    setAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div ref={cardRef} className="h-full">
      <motion.div
        style={prefersReducedMotion ? undefined : { y: cardY }}
        className="h-full"
      >
        <article
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="group relative mx-auto flex h-full w-full max-w-[300px] flex-col items-center justify-between overflow-hidden rounded-full border border-accent/40 bg-gradient-to-b from-[var(--card-from)] via-[var(--card-via)] to-[var(--card-to)] px-3 pt-3 pb-6 text-center shadow-[0_18px_45px_-20px_rgba(225,45,36,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/80 hover:shadow-[0_26px_65px_-16px_rgba(225,45,36,0.45)] sm:max-w-none"
        >
          {/* Concentric inner capsule border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-full border border-accent/25 transition-colors duration-300 group-hover:border-accent/50"
          />

          {/* Top curved category & popular text following the capsule dome */}
          <div className="relative z-10 w-full px-1 pt-0.5">
            <svg
              viewBox="0 0 220 62"
              className="mx-auto w-full max-w-[220px] overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <path id={topArcId} d="M 24,58 A 104,104 0 0,1 196,58" />
              </defs>
              <text
                fill="currentColor"
                className="fill-muted text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
                  {item.category}
                  {item.featured ? "  •  POPULAR" : ""}
                </textPath>
              </text>
            </svg>
            <span className="sr-only">
              {item.category}
              {item.featured ? " — Popular" : ""}
            </span>
          </div>

          {/* Circular burger-style studio pedestal halo with real food photography */}
          <motion.div
            style={
              prefersReducedMotion ? undefined : { x: haloPX, y: haloPY }
            }
            className="relative z-10 -mt-5 mb-3 flex items-center justify-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full opacity-80 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(circle, rgba(225,45,36,0.22) 0%, rgba(153,27,27,0.12) 48%, transparent 72%)",
              }}
            />

            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-accent/45 bg-gradient-to-b from-[var(--halo-from)] via-[var(--halo-via)] to-accent/[0.16] p-2 shadow-[0_18px_45px_-18px_rgba(225,45,36,0.32)] transition-all duration-300 group-hover:scale-[1.03] group-hover:border-accent/80 group-hover:shadow-[0_22px_55px_-14px_rgba(225,45,36,0.48)] sm:h-40 sm:w-40">
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-accent/30 bg-[var(--halo-ring-bg)] transition-colors duration-300 group-hover:border-accent/60">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 144px, 160px"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-110"
                  />
                ) : (
                  <div className="transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-110">
                    <FoodArtwork
                      category={item.category}
                      variant={item.id}
                      className="h-20 w-20 drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Floating circular price seal */}
            <p className="absolute -bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full border border-accent/45 bg-[var(--seal-bg)] px-3.5 py-0.5 font-[family-name:var(--font-display)] text-sm font-medium text-foreground shadow-[0_8px_20px_-4px_rgba(225,45,36,0.35)] transition-colors duration-300 group-hover:border-accent/80">
              ${item.price.toFixed(2)}
            </p>
          </motion.div>

          {/* Curved dish title & straight two-line description */}
          <div className="relative z-10 mt-1 flex w-full flex-1 flex-col items-center justify-center px-3">
            <h3 className="w-full">
              <span className="sr-only">{item.name}</span>
              <svg
                viewBox="0 0 220 44"
                className="mx-auto w-full max-w-[220px] overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <path id={titleArcId} d="M 8,20 A 260,260 0 0,0 212,20" />
                </defs>
                <text
                  fill="currentColor"
                  style={{ fontFamily: "var(--font-display)" }}
                  className="fill-foreground text-[16px] font-medium tracking-tight"
                >
                  <textPath
                    href={`#${titleArcId}`}
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    {item.name}
                  </textPath>
                </text>
              </svg>
            </h3>
            <p className="mt-0.5 line-clamp-2 px-2 text-xs leading-relaxed text-muted">
              {item.description}
            </p>
          </div>

          {/* Bottom capsule-aligned pill button */}
          <div className="relative z-10 mt-3 flex w-full justify-center">
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex w-[76%] cursor-pointer items-center justify-center gap-2 rounded-t-2xl rounded-b-[3rem] px-5 py-2.5 text-xs font-semibold tracking-wide transition-all active:scale-[0.98] ${
                added
                  ? "bg-foreground text-background shadow-[0_10px_24px_-10px_rgba(250,245,242,0.38)]"
                  : "bg-accent text-accent-foreground shadow-[0_10px_24px_-10px_rgba(225,45,36,0.55)] hover:bg-[#ff3b30] hover:shadow-[0_12px_28px_-8px_rgba(225,45,36,0.72)]"
              }`}
            >
              <span>{added ? "Added to cart" : "Add to cart"}</span>
              <span
                aria-hidden="true"
                className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-current/15 text-[11px] leading-none"
              >
                {added ? "✓" : "+"}
              </span>
            </button>
          </div>
        </article>
      </motion.div>
    </div>
  );
}
