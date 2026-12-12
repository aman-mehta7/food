"use client";

import { useProgress } from "@react-three/drei";

type SceneLoaderProps = {
  className?: string;
};

export function SceneLoader({ className }: SceneLoaderProps) {
  const { active, progress } = useProgress();
  const value = Math.min(100, Math.round(progress));
  const done = !active && value >= 100;

  return (
    <div
      className={`${className ?? ""} transition-opacity duration-300 ${
        done ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
      aria-hidden={done}
      aria-label="Loading 3D burger"
      style={{
        background:
          "radial-gradient(circle at 50% 50%, rgba(247, 241, 232, 0.9) 0%, rgba(247, 241, 232, 0.45) 58%, transparent 100%)",
      }}
    >
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6">
        <p className="font-[family-name:var(--font-display)] text-xl tracking-tight text-foreground">
          Bite
        </p>
        <div className="h-1 w-36 overflow-hidden rounded-full bg-border">
          <div
            className="h-full bg-accent transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(value, 8)}%` }}
          />
        </div>
        <p className="text-xs font-medium tracking-wide text-muted">
          Preparing 3D view · {value}%
        </p>
      </div>
    </div>
  );
}
