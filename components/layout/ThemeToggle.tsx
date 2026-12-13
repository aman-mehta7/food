"use client";

import { useId, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

type ThemeToggleProps = {
  variant?: "pill" | "orb";
  className?: string;
};

const STORAGE_KEY = "bite-theme";
const THEME_EVENT = "bite-theme-change";

function subscribe(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerSnapshot(): Theme {
  return "dark";
}

function SunLogo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="4.5"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.28 5.28l1.56 1.56M17.16 17.16l1.56 1.56M18.72 5.28l-1.56 1.56M6.84 17.16l-1.56 1.56"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonLogo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M19.2 14.4A7.6 7.6 0 0 1 9.6 4.8a7.8 7.8 0 1 0 9.6 9.6Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 5.2v2.4M16.3 6.4h2.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const MAJOR_RAYS = [0, 45, 90, 135, 180, 225, 270, 315] as const;
const MINOR_RAYS = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5] as const;

function CelestialOrbSvg({ isDark }: { isDark: boolean }) {
  const uid = useId().replace(/:/g, "");
  const glowId = `${uid}-orb-glow`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      className="h-full w-full overflow-visible"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="65%" stopColor="currentColor" stopOpacity="0.08" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient core glow */}
      <circle cx="32" cy="32" r="24" fill={`url(#${glowId})`} />

      {/* Outer dashed orbital ring */}
      <circle
        cx="32"
        cy="32"
        r="27.5"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1"
        strokeDasharray="2.5 4"
        className="origin-center transition-transform duration-700 ease-out group-hover:rotate-45"
      />

      {/* Inner hairline framing circle */}
      <circle
        cx="32"
        cy="32"
        r="22.5"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />

      {isDark ? (
        /* Night emblem: sculpted crescent moon, orbital arc & 4-point stars */
        <g className="origin-center transition-transform duration-500 ease-out group-hover:-rotate-12 group-hover:scale-105">
          {/* Crescent moon body */}
          <path
            d="M37.8 39.2A10.8 10.8 0 0 1 25.2 21.6a11.4 11.4 0 1 0 15.8 14.8 10.6 10.6 0 0 1-3.2 2.8Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Inner crescent highlight arc */}
          <path
            d="M24.2 25.8a8.8 8.8 0 0 0 9.6 12.6"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          {/* Primary 4-point star */}
          <path
            d="M41.5 19.5 Q41.5 23.5 45.5 23.5 Q41.5 23.5 41.5 27.5 Q41.5 23.5 37.5 23.5 Q41.5 23.5 41.5 19.5 Z"
            fill="currentColor"
          />
          {/* Secondary 4-point star */}
          <path
            d="M44.5 30.5 Q44.5 32.5 46.5 32.5 Q44.5 32.5 44.5 34.5 Q44.5 32.5 42.5 32.5 Q44.5 32.5 44.5 30.5 Z"
            fill="currentColor"
            fillOpacity="0.8"
          />
          {/* Orbiting starlight dots */}
          <circle cx="20.5" cy="21" r="1.1" fill="currentColor" fillOpacity="0.7" />
          <circle cx="35.5" cy="44" r="0.9" fill="currentColor" fillOpacity="0.6" />
        </g>
      ) : (
        /* Day emblem: radiant sun disc with tapered major & minor beams */
        <g className="origin-center transition-transform duration-700 ease-out group-hover:rotate-45 group-hover:scale-105">
          {MAJOR_RAYS.map((deg) => (
            <path
              key={deg}
              d="M32 13.5 L33.2 18.8 L30.8 18.8 Z"
              fill="currentColor"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          {MINOR_RAYS.map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="16.2"
              x2="32"
              y2="19.2"
              stroke="currentColor"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          {/* Solar core */}
          <circle
            cx="32"
            cy="32"
            r="8.2"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <circle
            cx="32"
            cy="32"
            r="4.2"
            fill="currentColor"
            fillOpacity="0.45"
          />
        </g>
      )}
    </svg>
  );
}

/** Theme switcher showing a Sun logo in day (light) mode and a Moon logo in night (dark) mode. */
export function ThemeToggle({
  variant = "pill",
  className = "",
}: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDark = theme === "dark";

  const toggleTheme = () => {
    const next: Theme = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  if (variant === "orb") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          isDark
            ? "Night mode active — switch to day mode"
            : "Day mode active — switch to night mode"
        }
        title={isDark ? "Switch to day mode" : "Switch to night mode"}
        className={`group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-accent/45 bg-surface/85 p-1 text-accent shadow-[0_16px_40px_-10px_rgba(225,45,36,0.4)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-accent/85 hover:shadow-[0_20px_48px_-8px_rgba(225,45,36,0.58)] active:scale-95 sm:h-16 sm:w-16 ${className}`}
      >
        <CelestialOrbSvg isDark={isDark} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        isDark
          ? "Night mode active — switch to day mode"
          : "Day mode active — switch to night mode"
      }
      title={isDark ? "Switch to day mode" : "Switch to night mode"}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface/85 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:border-accent/60 hover:text-accent ${className}`}
    >
      {isDark ? (
        <MoonLogo className="h-3.5 w-3.5 text-accent" />
      ) : (
        <SunLogo className="h-3.5 w-3.5 text-accent" />
      )}
      <span>{isDark ? "Night" : "Day"}</span>
    </button>
  );
}
