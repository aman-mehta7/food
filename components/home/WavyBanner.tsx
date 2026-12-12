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

type BlockTheme = "red" | "green";

type SnakeBlock = {
  cx: number;
  cy: number;
  tilt: number;
  theme: BlockTheme;
  line1: string;
  line2: string;
};

const SNAKE_BLOCKS: readonly SnakeBlock[] = [
  { cx: 120, cy: 60, tilt: -11.5, theme: "red", line1: "DOUBLE", line2: "SMASH" },
  { cx: 360, cy: 116, tilt: 11.5, theme: "green", line1: "HOT &", line2: "CRISPY" },
  { cx: 600, cy: 60, tilt: -11.5, theme: "red", line1: "WOOD-FIRED", line2: "PIZZA" },
  { cx: 840, cy: 116, tilt: 11.5, theme: "green", line1: "20 MIN", line2: "DELIVERY" },
  { cx: 1080, cy: 60, tilt: -11.5, theme: "red", line1: "KETCHUP", line2: "GLAZE" },
  { cx: 1320, cy: 116, tilt: 11.5, theme: "green", line1: "FRESH", line2: "GREENS" },
  { cx: 1560, cy: 60, tilt: -11.5, theme: "red", line1: "TRUFFLE", line2: "FRIES" },
  { cx: 1800, cy: 116, tilt: 11.5, theme: "green", line1: "MADE TO", line2: "ORDER" },
  { cx: 2040, cy: 60, tilt: -11.5, theme: "red", line1: "AGED", line2: "CHEDDAR" },
  { cx: 2280, cy: 116, tilt: 11.5, theme: "green", line1: "FRESH", line2: "BAKED" },
  { cx: 2520, cy: 60, tilt: -11.5, theme: "red", line1: "DOUBLE", line2: "SMASH" },
  { cx: 2760, cy: 116, tilt: 11.5, theme: "green", line1: "HOT &", line2: "CRISPY" },
];

type FoodKind = "burger" | "pizza" | "fries" | "cookie";

const WAVE_ICONS: ReadonlyArray<{
  x: number;
  y: number;
  angle: number;
  kind: FoodKind;
}> = [
  { x: 0, y: 88, angle: -13, kind: "cookie" },
  { x: 240, y: 88, angle: 13, kind: "burger" },
  { x: 480, y: 88, angle: -13, kind: "pizza" },
  { x: 720, y: 88, angle: 13, kind: "fries" },
  { x: 960, y: 88, angle: -13, kind: "cookie" },
  { x: 1200, y: 88, angle: 13, kind: "burger" },
  { x: 1440, y: 88, angle: -13, kind: "pizza" },
  { x: 1680, y: 88, angle: 13, kind: "fries" },
  { x: 1920, y: 88, angle: -13, kind: "cookie" },
  { x: 2160, y: 88, angle: 13, kind: "burger" },
  { x: 2400, y: 88, angle: -13, kind: "pizza" },
  { x: 2640, y: 88, angle: 13, kind: "fries" },
];

// Articulated spine connecting the cubes along the steeper snake wave.
const SPINE_PATH =
  "M 0 88 L 120 60 L 240 88 L 360 116 L 480 88 L 600 60 L 720 88 L 840 116 L 960 88 L 1080 60 L 1200 88 L 1320 116 L 1440 88 L 1560 60 L 1680 88 L 1800 116 L 1920 88 L 2040 60 L 2160 88 L 2280 116 L 2400 88 L 2520 60 L 2640 88 L 2760 116 L 2880 88";

function CuteFoodIcon({ kind }: { kind: FoodKind }) {
  switch (kind) {
    case "burger":
      return (
        <g>
          <path d="M-12 -1 C-12 -11, 12 -11, 12 -1 Z" fill="#e8a45a" />
          <ellipse cx="-5" cy="-6" rx="1.3" ry="0.8" fill="#fff8f0" />
          <ellipse cx="0" cy="-8" rx="1.3" ry="0.8" fill="#fff8f0" />
          <ellipse cx="5" cy="-5.5" rx="1.3" ry="0.8" fill="#fff8f0" />
          <path
            d="M-13 0 Q-9 3.5 -5 0 T3 0 T13 0"
            stroke="#15803d"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M-11 2 H11 L8 6 L4 2.5 L-11 2 Z" fill="#f3c14b" />
          <path
            d="M-8 2.5 Q-4 5.5 0 2.5"
            stroke="#dc2626"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <rect x="-12" y="3.5" width="24" height="4.5" rx="2.2" fill="#5b3120" />
          <path
            d="M-11.5 8.5 H11.5 Q11.5 12.5 0 12.5 Q-11.5 12.5 -11.5 8.5 Z"
            fill="#df974d"
          />
        </g>
      );
    case "pizza":
      return (
        <g>
          <path d="M-11 -9 Q0 -14 11 -9 L9 -5 Q0 -9.5 -9 -5 Z" fill="#d98b3c" />
          <path d="M-9.5 -5.5 Q0 -9.5 9.5 -5.5 L0 13 Z" fill="#f5c956" />
          <circle cx="-2.5" cy="-2" r="2.3" fill="#dc2626" />
          <circle cx="3.5" cy="0.5" r="2" fill="#dc2626" />
          <circle cx="-0.5" cy="5.5" r="1.9" fill="#dc2626" />
          <ellipse
            cx="2"
            cy="-4.5"
            rx="2.4"
            ry="1.2"
            transform="rotate(-24 2 -4.5)"
            fill="#15803d"
          />
        </g>
      );
    case "fries":
      return (
        <g>
          <rect
            x="-8"
            y="-11"
            width="3.2"
            height="12"
            rx="1.2"
            transform="rotate(-10 -6 -5)"
            fill="#f3c452"
          />
          <rect x="-3.5" y="-13" width="3.2" height="14" rx="1.2" fill="#f7d36a" />
          <rect
            x="1"
            y="-12"
            width="3.2"
            height="13"
            rx="1.2"
            transform="rotate(6 2 -5)"
            fill="#eeb940"
          />
          <rect
            x="5"
            y="-10"
            width="3.2"
            height="11"
            rx="1.2"
            transform="rotate(14 6 -4)"
            fill="#f5cb5c"
          />
          <path d="M-9.5 -2 Q0 1.5 9.5 -2 L7.5 12 H-7.5 Z" fill="#dc2626" />
          <circle cx="0" cy="5" r="2.6" fill="#fff8f0" fillOpacity="0.92" />
          <path
            d="M-1.5 5 H1.5"
            stroke="#15803d"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      );
    case "cookie":
      return (
        <g>
          <circle cx="0" cy="0" r="11" fill="#d39257" />
          <circle cx="0" cy="0" r="9.5" fill="#dfa269" />
          <circle cx="-4" cy="-3.5" r="2" fill="#3a2318" />
          <circle cx="4.5" cy="-2" r="1.8" fill="#3a2318" />
          <circle cx="-2.5" cy="4.5" r="2.1" fill="#3a2318" />
          <circle cx="3.5" cy="4" r="1.6" fill="#3a2318" />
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
  const redBlockGradId = `${uid}-red-block`;
  const greenBlockGradId = `${uid}-green-block`;
  const glossGradId = `${uid}-gloss-block`;

  return (
    <svg
      aria-hidden={ariaHidden || undefined}
      width={2880}
      height={176}
      viewBox="0 0 2880 176"
      overflow="visible"
      fill="none"
      className="h-full w-[2880px] shrink-0 select-none"
    >
      <defs>
        {/* Pure jewel crimson lacquer gradient (never mixes with green) */}
        <linearGradient id={redBlockGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e12d24" />
          <stop offset="52%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#881318" />
        </linearGradient>

        {/* Pure deep emerald basil gradient (never mixes with red) */}
        <linearGradient id={greenBlockGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e8a47" />
          <stop offset="52%" stopColor="#145c32" />
          <stop offset="100%" stopColor="#0d3f22" />
        </linearGradient>

        {/* Specular lacquer reflection */}
        <linearGradient id={glossGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8f0" stopOpacity="0.46" />
          <stop offset="45%" stopColor="#fff8f0" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#fff8f0" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Subtle articulated spine connecting all blocks */}
      <path
        d={SPINE_PATH}
        stroke="#1c1410"
        strokeWidth={10}
        strokeOpacity={0.14}
        strokeLinejoin="miter"
        fill="none"
      />

      {/* Crisp alternating red & green glossy candy-wrapper / gift-strip cubes */}
      {SNAKE_BLOCKS.map((block) => {
        const w = 136;
        const h = 72;
        const x = -w / 2;
        const y = -h / 2;
        const fillUrl =
          block.theme === "red"
            ? `url(#${redBlockGradId})`
            : `url(#${greenBlockGradId})`;
        const wrapperPath = `M ${x} ${y} L ${x + w} ${y} L ${x + w} -14 L ${x + w + 25} -28 L ${x + w + 17} -8 L ${x + w + 24} 0 L ${x + w + 17} 8 L ${x + w + 25} 28 L ${x + w} 14 L ${x + w} ${y + h} L ${x} ${y + h} L ${x} 14 L ${x - 25} 28 L ${x - 17} 8 L ${x - 24} 0 L ${x - 17} -8 L ${x - 25} -28 L ${x} -14 Z`;

        return (
          <g
            key={block.cx}
            transform={`translate(${block.cx}, ${block.cy}) rotate(${block.tilt})`}
          >
            {/* Candy-wrapper drop shadow */}
            <path
              d={wrapperPath}
              transform="translate(0, 5)"
              fill="#1c1410"
              fillOpacity={0.2}
            />

            {/* Main pure red or green sharp candy-wrapper cube body + crimped tails */}
            <path
              d={wrapperPath}
              fill={fillUrl}
              stroke="#fff8f0"
              strokeOpacity={0.28}
              strokeWidth={1.35}
              strokeLinejoin="miter"
            />

            {/* Upper glossy lacquer band across center cube */}
            <rect
              x={x + 2}
              y={y + 2}
              width={w - 4}
              height={27}
              fill={`url(#${glossGradId})`}
            />

            {/* Pinched gift-ribbon tie bands at both wrapper necks */}
            <rect
              x={x - 3}
              y={-16}
              width={6}
              height={32}
              fill="#f3c452"
              stroke="#fff8f0"
              strokeOpacity={0.45}
              strokeWidth={0.9}
            />
            <rect
              x={x + w - 3}
              y={-16}
              width={6}
              height={32}
              fill="#f3c452"
              stroke="#fff8f0"
              strokeOpacity={0.45}
              strokeWidth={0.9}
            />

            {/* Subtle wrapper crease lines on left & right tails */}
            <line
              x1={x - 5}
              y1={-5}
              x2={x - 18}
              y2={-13}
              stroke="#fff8f0"
              strokeOpacity={0.35}
              strokeWidth={1.1}
            />
            <line
              x1={x - 5}
              y1={5}
              x2={x - 18}
              y2={13}
              stroke="#1c1410"
              strokeOpacity={0.22}
              strokeWidth={1.1}
            />
            <line
              x1={x + w + 5}
              y1={-5}
              x2={x + w + 18}
              y2={-13}
              stroke="#fff8f0"
              strokeOpacity={0.35}
              strokeWidth={1.1}
            />
            <line
              x1={x + w + 5}
              y1={5}
              x2={x + w + 18}
              y2={13}
              stroke="#1c1410"
              strokeOpacity={0.22}
              strokeWidth={1.1}
            />

            {/* Sharp top highlight streak */}
            <line
              x1={x + 7}
              y1={y + 6}
              x2={x + w - 7}
              y2={y + 6}
              stroke="#fff8f0"
              strokeOpacity={0.46}
              strokeWidth={2.2}
              strokeLinecap="butt"
            />

            {/* Crisp two-line key phrase inside cube */}
            <text
              x={0}
              y={-8}
              fill="#fff8f0"
              fontSize="12"
              fontWeight="700"
              letterSpacing="0.11em"
              textAnchor="middle"
              dominantBaseline="central"
              className="font-sans"
            >
              {block.line1}
            </text>
            <text
              x={0}
              y={11}
              fill="#fff8f0"
              fontSize="12.5"
              fontWeight="700"
              letterSpacing="0.12em"
              textAnchor="middle"
              dominantBaseline="central"
              className="font-sans"
            >
              {block.line2}
            </text>
          </g>
        );
      })}

      {/* Cute food tiles pinned cleanly at block intersections */}
      {WAVE_ICONS.map((icon) => (
        <g
          key={`${icon.x}-${icon.kind}`}
          transform={`translate(${icon.x}, ${icon.y}) rotate(${icon.angle})`}
        >
          <rect
            x="-20"
            y="-16"
            width="40"
            height="40"
            fill="#1c1410"
            fillOpacity="0.2"
          />
          <rect
            x="-20"
            y="-20"
            width="40"
            height="40"
            fill="#fff8f0"
            stroke="#e2d3c2"
            strokeWidth="1.6"
          />
          <g transform="scale(0.96)">
            <CuteFoodIcon kind={icon.kind} />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Blocky, glossy crimson-and-emerald wavy snake banner with centered-origin seesaw parallax. */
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
  const seesawRotate = useTransform(smoothScroll, [0, 0.5, 1], [-2.2, 0, 2.2]);
  const pointerTilt = useTransform(smoothPointerX, [-1, 1], [-2.2, 2.2]);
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
      className="group pointer-events-none relative z-20 -mt-24 flex w-full items-center overflow-x-clip bg-transparent py-20 sm:-mt-28 sm:py-24"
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
          className="relative w-full origin-center"
        >
          {/* Softly blurred red-to-green glow strip behind the moving blocks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-[72px] -translate-y-1/2 blur-xl"
            style={{
              background:
                "linear-gradient(90deg, rgba(185, 28, 28, 0.55) 0%, rgba(220, 38, 38, 0.36) 28%, rgba(255, 248, 240, 0.25) 50%, rgba(22, 163, 74, 0.36) 72%, rgba(20, 83, 45, 0.55) 100%)",
            }}
          />
          <div className="animate-snake-marquee pointer-events-auto flex h-[176px] w-[5760px] items-center group-hover:[animation-play-state:paused] motion-reduce:animate-none">
            <WaveTile />
            <WaveTile ariaHidden />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
