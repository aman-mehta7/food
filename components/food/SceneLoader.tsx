"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";

type SceneLoaderProps = {
  className?: string;
};

export function SceneLoader({ className }: SceneLoaderProps) {
  const { active, progress } = useProgress();
  const value = Math.min(100, Math.round(progress));
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!active && value >= 100) {
      const timeout = window.setTimeout(() => setVisible(false), 180);
      return () => window.clearTimeout(timeout);
    }
    setVisible(true);
  }, [active, value]);

  if (!visible) return null;

  return (
    <div
      className={className}
      role="status"
      aria-live="polite"
      aria-label="Loading 3D burger"
      style={{
        background:
          "linear-gradient(180deg, var(--surface-muted) 0%, var(--background) 100%)",
      }}
    >
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6">
        <p className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-foreground">
          Bite
        </p>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-border">
          <div
            className="h-full bg-accent transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(value, 8)}%` }}
          />
        </div>
        <p className="text-sm text-muted">Loading {value}%</p>
      </div>
    </div>
  );
}
