"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

type BlockTheme = "red" | "green";
type FoodKind = "burger" | "pizza" | "fries" | "cookie";

type TrackItem =
  | {
    id: string;
    kind: "cube";
    theme: BlockTheme;
    line1: string;
    line2: string;
    delay: number;
    foodId: string;
  }
  | {
    id: string;
    kind: "food";
    food: FoodKind;
    delay: number;
    foodId: string;
  };

const MOTION_DURATION_SEC = 24;

// 16 alternating candy-wrapper cubes & food tiles spaced every 1.5s along the 24s zig-zag path.
const TRACK_ITEMS: readonly TrackItem[] = [
  { id: "c1", kind: "cube", theme: "red", line1: "DOUBLE", line2: "SMASH", delay: 0, foodId: "smash-burger" },
  { id: "f1", kind: "food", food: "burger", delay: -1.5, foodId: "smash-burger" },
  { id: "c2", kind: "cube", theme: "green", line1: "HOT &", line2: "CRISPY", delay: -3, foodId: "crispy-chicken" },
  { id: "f2", kind: "food", food: "pizza", delay: -4.5, foodId: "margherita" },
  { id: "c3", kind: "cube", theme: "red", line1: "WOOD-FIRED", line2: "PIZZA", delay: -6, foodId: "pepperoni" },
  { id: "f3", kind: "food", food: "fries", delay: -7.5, foodId: "truffle-fries" },
  { id: "c4", kind: "cube", theme: "green", line1: "20 MIN", line2: "DELIVERY", delay: -9, foodId: "grain-bowl" },
  { id: "f4", kind: "food", food: "cookie", delay: -10.5, foodId: "molten-cookie" },
  { id: "c5", kind: "cube", theme: "red", line1: "KETCHUP", line2: "GLAZE", delay: -12, foodId: "smash-burger" },
  { id: "f5", kind: "food", food: "burger", delay: -13.5, foodId: "crispy-chicken" },
  { id: "c6", kind: "cube", theme: "green", line1: "FRESH", line2: "GREENS", delay: -15, foodId: "grain-bowl" },
  { id: "f6", kind: "food", food: "pizza", delay: -16.5, foodId: "pepperoni" },
  { id: "c7", kind: "cube", theme: "red", line1: "TRUFFLE", line2: "FRIES", delay: -18, foodId: "truffle-fries" },
  { id: "f7", kind: "food", food: "fries", delay: -19.5, foodId: "garlic-knots" },
  { id: "c8", kind: "cube", theme: "green", line1: "MADE TO", line2: "ORDER", delay: -21, foodId: "margherita" },
  { id: "f8", kind: "food", food: "cookie", delay: -22.5, foodId: "molten-cookie" },
];

// Stationary zig-zag path spanning off-screen left (-160) to off-screen right (2360).
const ZIGZAG_PATH =
  "M -160 100 L 34 65 Q 50 62 66 65 L 244 135 Q 260 138 276 135 L 454 65 Q 470 62 486 65 L 664 135 Q 680 138 696 135 L 874 65 Q 890 62 906 65 L 1084 135 Q 1100 138 1116 135 L 1294 65 Q 1310 62 1326 65 L 1504 135 Q 1520 138 1536 135 L 1714 65 Q 1730 62 1746 65 L 1924 135 Q 1940 138 1956 135 L 2134 65 Q 2150 62 2166 65 L 2360 100";

const BURST_RAYS = [0, 60, 120, 180, 240, 300] as const;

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

function CandyCube({
  theme,
  line1,
  line2,
  selected,
  redFillId,
  greenFillId,
  glossFillId,
}: {
  theme: BlockTheme;
  line1: string;
  line2: string;
  selected: boolean;
  redFillId: string;
  greenFillId: string;
  glossFillId: string;
}) {
  const w = 132;
  const h = 68;
  const x = -w / 2;
  const y = -h / 2;
  const fillUrl = theme === "red" ? `url(#${redFillId})` : `url(#${greenFillId})`;
  const wrapperPath = `M ${x} ${y} L ${x + w} ${y} L ${x + w} -13 L ${x + w + 24} -26 L ${x + w + 16} -7 L ${x + w + 23} 0 L ${x + w + 16} 7 L ${x + w + 24} 26 L ${x + w} 13 L ${x + w} ${y + h} L ${x} ${y + h} L ${x} 13 L ${x - 24} 26 L ${x - 16} 7 L ${x - 23} 0 L ${x - 16} -7 L ${x - 24} -26 L ${x} -13 Z`;

  return (
    <g>
      <path
        d={wrapperPath}
        transform="translate(0, 5)"
        fill="#1c1410"
        fillOpacity={selected ? 0.34 : 0.2}
      />
      <path
        d={wrapperPath}
        fill={fillUrl}
        stroke={selected ? "#f3c452" : "#fff8f0"}
        strokeOpacity={selected ? 0.95 : 0.28}
        strokeWidth={selected ? 2.2 : 1.35}
        strokeLinejoin="miter"
      />
      <rect
        x={x + 2}
        y={y + 2}
        width={w - 4}
        height={26}
        fill={`url(#${glossFillId})`}
      />
      <rect
        x={x - 3}
        y={-15}
        width={6}
        height={30}
        fill="#f3c452"
        stroke="#fff8f0"
        strokeOpacity={0.55}
        strokeWidth={0.9}
      />
      <rect
        x={x + w - 3}
        y={-15}
        width={6}
        height={30}
        fill="#f3c452"
        stroke="#fff8f0"
        strokeOpacity={0.55}
        strokeWidth={0.9}
      />
      <line
        x1={x - 5}
        y1={-5}
        x2={x - 17}
        y2={-12}
        stroke="#fff8f0"
        strokeOpacity={0.35}
        strokeWidth={1.1}
      />
      <line
        x1={x - 5}
        y1={5}
        x2={x - 17}
        y2={12}
        stroke="#1c1410"
        strokeOpacity={0.22}
        strokeWidth={1.1}
      />
      <line
        x1={x + w + 5}
        y1={-5}
        x2={x + w + 17}
        y2={-12}
        stroke="#fff8f0"
        strokeOpacity={0.35}
        strokeWidth={1.1}
      />
      <line
        x1={x + w + 5}
        y1={5}
        x2={x + w + 17}
        y2={12}
        stroke="#1c1410"
        strokeOpacity={0.22}
        strokeWidth={1.1}
      />
      <line
        x1={x + 7}
        y1={y + 5.5}
        x2={x + w - 7}
        y2={y + 5.5}
        stroke="#fff8f0"
        strokeOpacity={0.5}
        strokeWidth={2.1}
        strokeLinecap="butt"
      />
      <text
        x={0}
        y={-7.5}
        fill="#fff8f0"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="0.11em"
        textAnchor="middle"
        dominantBaseline="central"
        className="font-sans"
      >
        {line1}
      </text>
      <text
        x={0}
        y={10.5}
        fill="#fff8f0"
        fontSize="12"
        fontWeight="700"
        letterSpacing="0.12em"
        textAnchor="middle"
        dominantBaseline="central"
        className="font-sans"
      >
        {line2}
      </text>
    </g>
  );
}

/** Stationary zig-zag path banner with continuously moving, clickable candy-wrapper cubes & food tiles. */
export function WavyBanner() {
  const bannerRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const burstTimeoutRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState<{ id: string; count: number } | null>(
    null,
  );

  const uid = useId().replace(/:/g, "");
  const pathId = `${uid}-zigzag-track`;
  const redFillId = `${uid}-red-block`;
  const greenFillId = `${uid}-green-block`;
  const glossFillId = `${uid}-gloss-block`;
  const trackLineGradId = `${uid}-track-line`;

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

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (prefersReducedMotion) {
      svg.setCurrentTime?.(12);
      svg.pauseAnimations?.();
    } else {
      svg.unpauseAnimations?.();
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (burstTimeoutRef.current !== null) {
        window.clearTimeout(burstTimeoutRef.current);
      }
    };
  }, []);

  const handleActivateItem = (item: TrackItem) => {
    setSelectedItemId((prev) => (prev === item.id ? null : item.id));
    setBurstKey((prev) => ({ id: item.id, count: (prev?.count ?? 0) + 1 }));
    if (burstTimeoutRef.current !== null) {
      window.clearTimeout(burstTimeoutRef.current);
    }
    burstTimeoutRef.current = window.setTimeout(() => {
      setBurstKey(null);
    }, 520);
  };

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
      className="pointer-events-none relative z-40 -mt-24 flex w-full flex-col items-center overflow-x-clip bg-transparent py-20 sm:-mt-28 sm:py-24"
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
          {/* Softly blurred red-to-green glow strip behind the zig-zag track */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-[72px] -translate-y-1/2 blur-xl"
            style={{
              background:
                "linear-gradient(90deg, rgba(185, 28, 28, 0.55) 0%, rgba(220, 38, 38, 0.36) 28%, rgba(255, 248, 240, 0.25) 50%, rgba(22, 163, 74, 0.36) 72%, rgba(20, 83, 45, 0.55) 100%)",
            }}
          />

          <svg
            ref={svgRef}
            viewBox="0 0 2200 200"
            preserveAspectRatio="xMidYMid slice"
            overflow="visible"
            fill="none"
            className="pointer-events-none h-[180px] w-full select-none sm:h-[200px]"
          >
            <defs>
              <path id={pathId} d={ZIGZAG_PATH} />

              <linearGradient id={redFillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e12d24" />
                <stop offset="52%" stopColor="#b91c1c" />
                <stop offset="100%" stopColor="#881318" />
              </linearGradient>

              <linearGradient id={greenFillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e8a47" />
                <stop offset="52%" stopColor="#145c32" />
                <stop offset="100%" stopColor="#0d3f22" />
              </linearGradient>

              <linearGradient id={glossFillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff8f0" stopOpacity="0.46" />
                <stop offset="45%" stopColor="#fff8f0" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#fff8f0" stopOpacity="0" />
              </linearGradient>

              <linearGradient id={trackLineGradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#b91c1c" />
                <stop offset="48%" stopColor="#e2d3c2" />
                <stop offset="100%" stopColor="#15803d" />
              </linearGradient>
            </defs>

            {/* Stationary zig-zag guide rail */}
            <path
              d={ZIGZAG_PATH}
              stroke={`url(#${trackLineGradId})`}
              strokeWidth={10}
              strokeOpacity={0.22}
              strokeLinejoin="miter"
              fill="none"
            />
            <path
              d={ZIGZAG_PATH}
              stroke={`url(#${trackLineGradId})`}
              strokeWidth={2.5}
              strokeOpacity={0.65}
              strokeDasharray="10 8"
              strokeLinejoin="miter"
              fill="none"
            />

            {/* Elements following the stationary zig-zag path (continue moving on hover) */}
            {TRACK_ITEMS.map((item) => {
              const isSelected = selectedItemId === item.id;
              const isBursting = burstKey?.id === item.id;
              const label =
                item.kind === "cube"
                  ? `${item.line1} ${item.line2}`
                  : `View ${item.food}`;

              return (
                <g key={item.id}>
                  <animateMotion
                    dur={`${MOTION_DURATION_SEC}s`}
                    begin={`${item.delay}s`}
                    repeatCount="indefinite"
                    rotate="auto"
                    calcMode="linear"
                  >
                    <mpath href={`#${pathId}`} />
                  </animateMotion>

                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={label}
                    pointerEvents="all"
                    onPointerDown={(event) => {
                      event.stopPropagation();
                      handleActivateItem(item);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleActivateItem(item);
                      }
                    }}
                    style={{ transformOrigin: "0px 0px" }}
                    className={`pointer-events-auto cursor-pointer outline-none transition-transform duration-200 ease-out active:scale-95 ${isBursting
                      ? "scale-[1.24]"
                      : "hover:scale-[1.15]"
                      }`}
                  >
                    {/* Generous transparent hit area so moving items register taps/clicks cleanly */}
                    {item.kind === "cube" ? (
                      <rect
                        x={-90}
                        y={-36}
                        width={180}
                        height={72}
                        fill="transparent"
                      />
                    ) : (
                      <rect
                        x={-24}
                        y={-24}
                        width={48}
                        height={48}
                        fill="transparent"
                      />
                    )}
                    {item.kind === "cube" ? (
                      <CandyCube
                        theme={item.theme}
                        line1={item.line1}
                        line2={item.line2}
                        selected={isSelected}
                        redFillId={redFillId}
                        greenFillId={greenFillId}
                        glossFillId={glossFillId}
                      />
                    ) : (
                      <g>
                        <rect
                          x="-20"
                          y="-16"
                          width="40"
                          height="40"
                          fill="#1c1410"
                          fillOpacity={isSelected ? 0.34 : 0.2}
                        />
                        <rect
                          x="-20"
                          y="-20"
                          width="40"
                          height="40"
                          fill="#fff8f0"
                          stroke={isSelected ? "#f3c452" : "#e2d3c2"}
                          strokeWidth={isSelected ? 2.4 : 1.6}
                        />
                        <g transform="scale(0.96)">
                          <CuteFoodIcon kind={item.food} />
                        </g>
                      </g>
                    )}

                    {/* Sparkle pop burst when clicked */}
                    {isBursting && (
                      <g key={burstKey.count} className="pointer-events-none">
                        {BURST_RAYS.map((deg) => (
                          <g key={deg} transform={`rotate(${deg})`}>
                            <motion.rect
                              initial={{ y: -14, opacity: 1, scale: 1 }}
                              animate={{ y: -44, opacity: 0, scale: 0.4 }}
                              transition={{ duration: 0.46, ease: "easeOut" }}
                              x="-3"
                              y="-3"
                              width="6"
                              height="6"
                              fill={deg % 120 === 0 ? "#f3c452" : "#fff8f0"}
                            />
                          </g>
                        ))}
                      </g>
                    )}
                  </g>
                </g>
              );
            })}
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}
