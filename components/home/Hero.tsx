"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { FoodCanvas } from "@/components/food/FoodCanvas";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const haloHoveredRef = useRef(false);
  const [haloHovered, setHaloHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const haloTextArcId = `${uid}-halo-welcome`;
  const haloBottomArcId = `${uid}-halo-tagline`;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  });

  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const smoothPointerX = useSpring(rawPointerX, {
    stiffness: 140,
    damping: 22,
  });
  const smoothPointerY = useSpring(rawPointerY, {
    stiffness: 140,
    damping: 22,
  });

    useEffect(() => {
      if (prefersReducedMotion) return;

      const handlePointerMove = (event: globalThis.PointerEvent) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (!vw || !vh) return;
        const nx = (event.clientX / vw) * 2 - 1;
        const ny = (event.clientY / vh) * 2 - 1;
        rawPointerX.set(Math.max(-1, Math.min(1, nx)));
        rawPointerY.set(Math.max(-1, Math.min(1, ny)));
      };

    const handlePointerLeave = () => {
      rawPointerX.set(0);
      rawPointerY.set(0);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [prefersReducedMotion, rawPointerX, rawPointerY]);

  const updateHaloHover = (clientX: number, clientY: number) => {
    const halo = haloRef.current;
    if (!halo) return;

    const rect = halo.getBoundingClientRect();
    if (!rect.width) return;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const radius = rect.width / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const inside = dx * dx + dy * dy <= radius * radius;

    if (inside !== haloHoveredRef.current) {
      haloHoveredRef.current = inside;
      setHaloHovered(inside);
    }
  };

  const clearHaloHover = () => {
    if (!haloHoveredRef.current) return;
    haloHoveredRef.current = false;
    setHaloHovered(false);
  };

  // Scroll parallax transforms
  const copyY = useTransform(smoothScroll, [0, 1], [0, 36]);
  const copyOpacity = useTransform(smoothScroll, [0, 0.9], [1, 0.25]);
  const glowY = useTransform(smoothScroll, [0, 1], [0, -64]);
  const watermarkY = useTransform(smoothScroll, [0, 1], [0, -88]);
  const ringY = useTransform(smoothScroll, [0, 1], [0, -40]);
  const ringScale = useTransform(smoothScroll, [0, 1], [1, 1.07]);
  const toggleY = useTransform(smoothScroll, [0, 1], [0, -48]);

  // Pointer parallax transforms
  const glowPX = useTransform(smoothPointerX, [-1, 1], [-16, 16]);
  const glowPY = useTransform(smoothPointerY, [-1, 1], [-12, 12]);
  const watermarkPX = useTransform(smoothPointerX, [-1, 1], [-22, 22]);
  const watermarkPY = useTransform(smoothPointerY, [-1, 1], [-14, 14]);
  const ringPX = useTransform(smoothPointerX, [-1, 1], [-10, 10]);
  const ringPY = useTransform(smoothPointerY, [-1, 1], [-8, 8]);
  const togglePX = useTransform(smoothPointerX, [-1, 1], [12, -12]);

  return (
    <section
      ref={heroRef}
      className="relative overflow-x-clip border-b border-accent/25 bg-background pt-20 pb-14 sm:pt-24 sm:pb-16 lg:flex lg:min-h-[88svh] lg:items-center lg:pt-20 lg:pb-16"
    >
      {/* Subtle red perimeter vignette along the hero edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          boxShadow: "inset 0 0 140px 16px var(--hero-vignette)",
        }}
      />
      {/* Ambient studio lighting */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion ? undefined : { y: glowY, x: glowPX }
        }
        className="pointer-events-none absolute inset-0 z-0"
      >
        <motion.div
          style={prefersReducedMotion ? undefined : { y: glowPY }}
          className="h-full w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 18% 46%, var(--hero-glow-1) 0%, transparent 52%), radial-gradient(circle at 68% 48%, var(--hero-glow-2) 0%, var(--hero-glow-mid) 38%, transparent 72%)",
            }}
          />
        </motion.div>
      </motion.div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left: Editorial Headline, Copy, CTAs & Specs */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: copyY, opacity: copyOpacity }
            }
            className="relative z-20 lg:col-span-5"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="inline-flex items-center gap-2.5 rounded-full border border-fresh/25 bg-fresh/[0.07] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-fresh"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-fresh" />
              <span>Bite Kitchen · Interactive Menu</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
              className="mt-4 font-[family-name:var(--font-display)] text-[2.6rem] leading-[1.03] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]"
            >
              Crafted hot.
              <br />
              <span className="italic text-fresh">Delivered fast.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: EASE_OUT }}
              className="mt-4 max-w-md text-base leading-relaxed text-muted sm:text-[1.0625rem]"
            >
              Double-seared smash burgers, wood-fired pies, and seasonal bowls —
              inspect our signature dish in 3D and get it fresh at your door.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE_OUT }}
              className="mt-6 flex flex-wrap items-center gap-3.5"
            >
              <Link
                href="/menu"
                className="group inline-flex items-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-accent-foreground shadow-[0_12px_30px_-10px_rgba(225,45,36,0.55)] transition-all hover:opacity-95 active:scale-[0.99]"
              >
                <span>Order now</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  <path
                    d="M3 8h10m0 0L9 4m4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>

              <Link
                href="/menu"
                className="inline-flex items-center justify-center rounded-full border border-fresh/30 bg-fresh/[0.06] px-6 py-3.5 text-sm font-medium text-fresh backdrop-blur-sm transition-colors hover:bg-fresh/[0.12]"
              >
                Explore full menu
              </Link>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.32, ease: EASE_OUT }}
              className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-fresh/20 pt-5"
            >
              <div>
                <dt className="text-xs uppercase tracking-wider text-fresh/85">
                  Delivery
                </dt>
                <dd className="mt-0.5 font-[family-name:var(--font-display)] text-base text-foreground">
                  20–30 min
                </dd>
              </div>
              <div aria-hidden="true" className="h-7 w-px bg-fresh/20" />
              <div>
                <dt className="text-xs uppercase tracking-wider text-fresh/85">
                  Signature
                </dt>
                <dd className="mt-0.5 font-[family-name:var(--font-display)] text-base text-foreground">
                  Smash Burger · $12.50
                </dd>
              </div>
              <div aria-hidden="true" className="h-7 w-px bg-fresh/20" />
              <div>
                <dt className="text-xs uppercase tracking-wider text-fresh/85">
                  Kitchen
                </dt>
                <dd className="mt-0.5 font-[family-name:var(--font-display)] text-base text-foreground">
                  Made to order
                </dd>
              </div>
            </motion.dl>
          </motion.div>

          {/* Right: Open Studio 3D Showcase */}
          <div
            onPointerMove={(event) =>
              updateHaloHover(event.clientX, event.clientY)
            }
            onPointerLeave={clearHaloHover}
            className="relative h-[320px] w-full sm:h-[400px] lg:col-span-7 lg:h-[490px] xl:h-[540px]"
          >
            {/* Subtle oversized background editorial type */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: watermarkY, x: watermarkPX }
              }
              className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center overflow-hidden"
            >
              <motion.span
                style={prefersReducedMotion ? undefined : { y: watermarkPY }}
                className="font-[family-name:var(--font-display)] text-[7rem] font-semibold tracking-tighter text-foreground/[0.035] sm:text-[10.5rem] lg:text-[13rem]"
              >
                BITE
              </motion.span>
            </motion.div>

            {/* Studio pedestal halo ring */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: ringY, scale: ringScale }
              }
              className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center"
            >
              <motion.div
                ref={haloRef}
                style={
                  prefersReducedMotion
                    ? undefined
                    : { x: ringPX, y: ringPY }
                }
                className={`relative flex h-60 w-60 items-center justify-center rounded-full border bg-gradient-to-b from-surface/80 via-surface-muted/40 to-accent/[0.08] transition-[border-color,box-shadow] duration-300 sm:h-72 sm:w-72 lg:h-[23rem] lg:w-[23rem] xl:h-[25rem] xl:w-[25rem] ${haloHovered
                  ? "border-accent/65 shadow-[0_28px_85px_-18px_rgba(196,43,35,0.36)]"
                  : "border-accent/35 shadow-[0_24px_70px_-24px_rgba(196,43,35,0.22)]"
                  }`}
              >
                {/* Curved welcome text arching above the halo */}
                <svg
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 h-[calc(100%+3rem)] w-[calc(100%+3rem)] overflow-visible"
                >
                  <defs>
                    <path
                      id={haloTextArcId}
                      d="M 51.4,75.3 A 194,194 0 0,1 348.6,75.3"
                    />
                    <path
                      id={haloBottomArcId}
                      d="M 16.9,285.4 A 202,202 0 0,0 383.1,285.4"
                    />
                  </defs>
                  <text
                    fill="currentColor"
                    style={{
                      fontFamily: "var(--font-drippy)",
                      filter: "drop-shadow(0 2px 12px rgba(225, 45, 36, 0.34))",
                    }}
                    className="fill-foreground text-[15.5px] font-normal uppercase tracking-[0.16em] transition-colors duration-300 sm:text-[17.5px]"
                  >
                    <textPath
                      href={`#${haloTextArcId}`}
                      startOffset="50%"
                      textAnchor="middle"
                    >
                      <tspan className="fill-accent">✦</tspan>
                      {"  Welcome to "}
                      <tspan className="fill-accent">Bite</tspan>
                      {"  "}
                      <tspan className="fill-accent">✦</tspan>
                    </textPath>
                  </text>
                  <text
                    fill="currentColor"
                    style={{
                      fontFamily: "var(--font-drippy)",
                      filter: "drop-shadow(0 2px 10px rgba(225, 45, 36, 0.28))",
                    }}
                    className="fill-foreground/95 text-[13.5px] font-normal tracking-[0.08em] transition-colors duration-300 sm:text-[15px]"
                  >
                    <textPath
                      href={`#${haloBottomArcId}`}
                      startOffset="50%"
                      textAnchor="middle"
                    >
                      {"Just one "}
                      <tspan className="fill-accent">bite</tspan>
                      {" to make your day"}
                    </textPath>
                  </text>
                </svg>

                <div
                  className={`h-[84%] w-[84%] rounded-full border transition-colors duration-300 ${haloHovered ? "border-accent/45" : "border-accent/25"
                    }`}
                />
              </motion.div>
            </motion.div>

            {/* Floating Sun/Moon theme toggle beside the burger model */}
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: toggleY, x: togglePX }
              }
              className="absolute top-2 right-2 z-40 sm:top-5 sm:right-3 lg:top-6 lg:right-4"
            >
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -7, 0] }
                }
                transition={{
                  duration: 3.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <ThemeToggle variant="orb" />
              </motion.div>
            </motion.div>

            {/* Interactive 3D Burger Canvas (top layer so animations never get covered) */}
            <div className="relative z-30 h-full w-full">
              <FoodCanvas
                className="h-full w-full"
                hovered={haloHovered}
                scrollProgress={smoothScroll}
                pointerX={smoothPointerX}
                pointerY={smoothPointerY}
                reducedMotion={Boolean(prefersReducedMotion)}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
