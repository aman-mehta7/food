"use client";

import { useEffect, useId, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const WAVE_ITEMS = [
  { offset: "6.25%", label: "DOUBLE SMASH" },
  { offset: "18.75%", label: "HOT & CRISPY" },
  { offset: "31.25%", label: "WOOD-FIRED PIZZA" },
  { offset: "43.75%", label: "20 MIN DELIVERY" },
  { offset: "56.25%", label: "FRESH GREENS" },
  { offset: "68.75%", label: "KETCHUP GLAZE" },
  { offset: "81.25%", label: "TRUFFLE FRIES" },
  { offset: "93.75%", label: "MADE TO ORDER" },
] as const;

type FoodKind = "burger" | "pizza" | "fries" | "cookie";

const WAVE_ICONS: ReadonlyArray<{
  x: number;
  y: number;
  angle: number;
  kind: FoodKind;
}> = [
  { x: 0, y: 68, angle: -15.8, kind: "cookie" },
  { x: 360, y: 68, angle: 15.8, kind: "burger" },
  { x: 720, y: 68, angle: -15.8, kind: "pizza" },
  { x: 1080, y: 68, angle: 15.8, kind: "fries" },
  { x: 1440, y: 68, angle: -15.8, kind: "cookie" },
  { x: 1800, y: 68, angle: 15.8, kind: "burger" },
  { x: 2160, y: 68, angle: -15.8, kind: "pizza" },
  { x: 2520, y: 68, angle: 15.8, kind: "fries" },
];

// Four C1-smooth sine periods across 2880px (each period = 720px, amplitude = ±25.5px).
const MAIN_WAVE_PATH =
  "M 0 68 C 120 34, 240 34, 360 68 S 600 102, 720 68 S 960 34, 1080 68 S 1320 102, 1440 68 S 1680 34, 1800 68 S 2040 102, 2160 68 S 2400 34, 2520 68 S 2760 102, 2880 68";

// Counter-phase ribbon weaving behind the main snake path.
const COUNTER_WAVE_PATH =
  "M 0 68 C 120 102, 240 102, 360 68 S 600 34, 720 68 S 960 102, 1080 68 S 1320 34, 1440 68 S 1680 102, 1800 68 S 2040 34, 2160 68 S 2400 102, 2520 68 S 2760 34, 2880 68";

function CuteFoodIcon({ kind }: { kind: FoodKind }) {
  switch (kind) {
    case "burger":
      return (
        <g>
          {/* Top toasted bun */}
          <path d="M-12 -1 C-12 -11, 12 -11, 12 -1 Z" fill="#e8a45a" />
          <ellipse cx="-5" cy="-6" rx="1.3" ry="0.8" fill="#fff8f0" />
          <ellipse cx="0" cy="-8" rx="1.3" ry="0.8" fill="#fff8f0" />
          <ellipse cx="5" cy="-5.5" rx="1.3" ry="0.8" fill="#fff8f0" />
          {/* Crisp green lettuce */}
          <path
            d="M-13 0 Q-9 3.5 -5 0 T3 0 T13 0"
            stroke="#2f6f44"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Melted cheese + ketchup dab */}
          <path d="M-11 2 H11 L8 6 L4 2.5 L-11 2 Z" fill="#f3c14b" />
          <path
            d="M-8 2.5 Q-4 5.5 0 2.5"
            stroke="#c42b23"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Seared patty */}
          <rect x="-12" y="3.5" width="24" height="4.5" rx="2.2" fill="#5b3120" />
          {/* Bottom bun */}
          <path d="M-11.5 8.5 H11.5 Q11.5 12.5 0 12.5 Q-11.5 12.5 -11.5 8.5 Z" fill="#df974d" />
        </g>
      );
    case "pizza":
      return (
        <g>
          {/* Golden crust */}
          <path d="M-11 -9 Q0 -14 11 -9 L9 -5 Q0 -9.5 -9 -5 Z" fill="#d98b3c" />
          {/* Melted cheese slice */}
          <path d="M-9.5 -5.5 Q0 -9.5 9.5 -5.5 L0 13 Z" fill="#f5c956" />
          {/* Ketchup pepperoni */}
          <circle cx="-2.5" cy="-2" r="2.3" fill="#c42b23" />
          <circle cx="3.5" cy="0.5" r="2" fill="#c42b23" />
          <circle cx="-0.5" cy="5.5" r="1.9" fill="#c42b23" />
          {/* Fresh basil leaf */}
          <ellipse
            cx="2"
            cy="-4.5"
            rx="2.4"
            ry="1.2"
            transform="rotate(-24 2 -4.5)"
            fill="#2f6f44"
          />
        </g>
      );
    case "fries":
      return (
        <g>
          {/* Golden fries */}
          <rect x="-8" y="-11" width="3.2" height="12" rx="1.2" transform="rotate(-10 -6 -5)" fill="#f3c452" />
          <rect x="-3.5" y="-13" width="3.2" height="14" rx="1.2" fill="#f7d36a" />
          <rect x="1" y="-12" width="3.2" height="13" rx="1.2" transform="rotate(6 2 -5)" fill="#eeb940" />
          <rect x="5" y="-10" width="3.2" height="11" rx="1.2" transform="rotate(14 6 -4)" fill="#f5cb5c" />
          {/* Ketchup-red fry carton */}
          <path d="M-9.5 -2 Q0 1.5 9.5 -2 L7.5 12 H-7.5 Z" fill="#c42b23" />
          <circle cx="0" cy="5" r="2.6" fill="#fff8f0" fillOpacity="0.9" />
          <path d="M-1.5 5 H1.5" stroke="#2f6f44" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case "cookie":
      return (
        <g>
          <circle cx="0" cy="0" r="11" fill="#d39257" />
          <circle cx="0" cy="0" r="9.5" fill="#dfa269" />
          {/* Dark chocolate chunks */}
          <circle cx="-4" cy="-3.5" r="2" fill="#3a2318" />
          <circle cx="4.5" cy="-2" r="1.8" fill="#3a2318" />
          <circle cx="-2.5" cy="4.5" r="2.1" fill="#3a2318" />
          <circle cx="3.5" cy="4" r="1.6" fill="#3a2318" />
          {/* Glossy highlight */}
          <path
            d="M-6 -6 Q-2 -8.5 3 -7"
            stroke="#fff8f0"
            strokeWidth="1.5"
            strokeOpacity="0.65"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
  }
}

function WaveTile({ ariaHidden = false }: { ariaHidden?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const mainId = `${uid}-main-wave`;
  const gradMainId = `${uid}-grad-main`;
  const gradCounterId = `${uid}-grad-counter`;
  const gradGlossId = `${uid}-grad-gloss`;

  return (
    <svg
      aria-hidden={ariaHidden || undefined}
      width={2880}
      height={136}
      viewBox="0 0 2880 136"
      overflow="visible"
      fill="none"
      className="h-full w-[2880px] shrink-0 select-none"
    >
      <defs>
        <path id={mainId} d={MAIN_WAVE_PATH} />

        {/* Thick red & green shiny gradient */}
        <linearGradient
          id={gradMainId}
          x1="0"
          y1="0"
          x2="2880"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#c42b23" />
          <stop offset="14%" stopColor="#db372e" />
          <stop offset="23%" stopColor="#89442a" />
          <stop offset="30%" stopColor="#2f6f44" />
          <stop offset="42%" stopColor="#3c8654" />
          <stop offset="50%" stopColor="#c42b23" />
          <stop offset="64%" stopColor="#db372e" />
          <stop offset="73%" stopColor="#89442a" />
          <stop offset="80%" stopColor="#2f6f44" />
          <stop offset="92%" stopColor="#3c8654" />
          <stop offset="100%" stopColor="#c42b23" />
        </linearGradient>

        <linearGradient
          id={gradCounterId}
          x1="0"
          y1="0"
          x2="2880"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2f6f44" />
          <stop offset="25%" stopColor="#c42b23" />
          <stop offset="50%" stopColor="#2f6f44" />
          <stop offset="75%" stopColor="#c42b23" />
          <stop offset="100%" stopColor="#2f6f44" />
        </linearGradient>

        {/* Top-to-bottom glossy reflection band */}
        <linearGradient
          id={gradGlossId}
          x1="0"
          y1="20"
          x2="0"
          y2="116"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff8f0" stopOpacity="0.45" />
          <stop offset="38%" stopColor="#fff8f0" stopOpacity="0.16" />
          <stop offset="70%" stopColor="#1c1410" stopOpacity="0" />
          <stop offset="100%" stopColor="#1c1410" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      {/* Secondary intertwining wave accent */}
      <path
        d={COUNTER_WAVE_PATH}
        stroke={`url(#${gradCounterId})`}
        strokeWidth={10}
        strokeOpacity={0.28}
        fill="none"
      />

      {/* Soft depth shadow underneath the thick snake ribbon */}
      <path
        d={MAIN_WAVE_PATH}
        transform="translate(0, 5)"
        stroke="#1c1410"
        strokeWidth={70}
        strokeOpacity={0.14}
        fill="none"
      />

      {/* Main thick red & green snake ribbon */}
      <path
        d={MAIN_WAVE_PATH}
        stroke={`url(#${gradMainId})`}
        strokeWidth={68}
        fill="none"
      />

      {/* Subtle vertical glaze shading for 3D glossy volume */}
      <path
        d={MAIN_WAVE_PATH}
        stroke={`url(#${gradGlossId})`}
        strokeWidth={66}
        fill="none"
      />

      {/* Crisp upper specular shine streak like glossy ketchup glaze */}
      <path
        d={MAIN_WAVE_PATH}
        transform="translate(0, -19)"
        stroke="#fff8f0"
        strokeWidth={7}
        strokeOpacity={0.34}
        strokeLinecap="round"
        fill="none"
      />

      {/* Secondary soft inner shine */}
      <path
        d={MAIN_WAVE_PATH}
        transform="translate(0, -11)"
        stroke="#fff8f0"
        strokeWidth={14}
        strokeOpacity={0.12}
        strokeLinecap="round"
        fill="none"
      />

      {/* Key phrases riding the wave crests and troughs */}
      <text
        fill="#fff8f0"
        fontSize="14.5"
        fontWeight="700"
        letterSpacing="0.14em"
        dominantBaseline="central"
        className="font-sans"
      >
        {WAVE_ITEMS.map((item) => (
          <textPath
            key={item.offset}
            href={`#${mainId}`}
            startOffset={item.offset}
            textAnchor="middle"
          >
            {item.label}
          </textPath>
        ))}
      </text>

      {/* Cute food medallions riding along the wave inflections */}
      {WAVE_ICONS.map((icon) => (
        <g
          key={`${icon.x}-${icon.kind}`}
          transform={`translate(${icon.x}, ${icon.y}) rotate(${icon.angle})`}
        >
          <circle cx="0" cy="2" r="22" fill="#1c1410" fillOpacity="0.16" />
          <circle
            cx="0"
            cy="0"
            r="21"
            fill="#fff8f0"
            stroke="#e2d3c2"
            strokeWidth="1.5"
          />
          <CuteFoodIcon kind={icon.kind} />
        </g>
      ))}
    </svg>
  );
}

/** Thick, glossy red-and-green wavy snake banner with centered-origin seesaw parallax. */
export function WavyBanner() {
  const bannerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 22,
    mass: 0.35,
  });

  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const smoothPointerX = useSpring(rawPointerX, {
    stiffness: 130,
    damping: 20,
  });
  const smoothPointerY = useSpring(rawPointerY, {
    stiffness: 130,
    damping: 20,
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

  // Seesaw tilt anchored at the middle (origin-center) + scroll & hover parallax
  const parallaxY = useTransform(smoothScroll, [0, 1], [18, -18]);
  const seesawRotate = useTransform(smoothScroll, [0, 0.5, 1], [-2.6, 0, 2.6]);
  const pointerTilt = useTransform(smoothPointerX, [-1, 1], [-3.2, 3.2]);
  const pointerX = useTransform(smoothPointerX, [-1, 1], [-18, 18]);
  const pointerY = useTransform(smoothPointerY, [-1, 1], [-10, 10]);
  const seesawScale = useTransform(smoothScroll, [0, 0.5, 1], [0.99, 1.02, 0.99]);

  return (
    <section
      ref={bannerRef}
      aria-label="Kitchen highlights"
      style={{
        maskImage:
          "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
      }}
      className="group relative z-20 -mt-10 flex h-[136px] w-full items-center overflow-x-clip overflow-y-visible bg-transparent sm:-mt-12 lg:-mt-14"
    >
      {/* Centered-origin seesaw parallax wrapper */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: parallaxY,
                rotate: seesawRotate,
                transformOrigin: "50% 50%",
              }
        }
        className="-mx-8 w-[calc(100%+4rem)] origin-center"
      >
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  x: pointerX,
                  y: pointerY,
                  rotate: pointerTilt,
                  scale: seesawScale,
                  transformOrigin: "50% 50%",
                }
          }
          className="w-full origin-center"
        >
          <div className="animate-snake-marquee flex h-[136px] w-[5760px] items-center group-hover:[animation-play-state:paused] motion-reduce:animate-none">
            <WaveTile />
            <WaveTile ariaHidden />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
