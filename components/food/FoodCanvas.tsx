"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect } from "react";
import type { MotionValue } from "motion/react";
import { useGLTF } from "@react-three/drei";
import { SceneLoader } from "@/components/food/SceneLoader";
import { BURGER_MODEL } from "@/components/food/model";

type FoodCanvasProps = {
  className?: string;
  hovered?: boolean;
  scrollProgress?: MotionValue<number>;
  pointerX?: MotionValue<number>;
  pointerY?: MotionValue<number>;
  reducedMotion?: boolean;
};

useGLTF.setDecoderPath("/draco/");

const Scene = dynamic(
  () => import("./FoodCanvasScene").then((mod) => mod.FoodCanvasScene),
  { ssr: false },
);

/** Client-only R3F canvas for the hero burger stage. */
export function FoodCanvas({
  className,
  hovered,
  scrollProgress,
  pointerX,
  pointerY,
  reducedMotion,
}: FoodCanvasProps) {
  useEffect(() => {
    useGLTF.preload(BURGER_MODEL, true);
  }, []);

  return (
    <div className={`relative ${className ?? ""}`}>
      <SceneLoader className="absolute inset-0 z-10" />
      <Suspense fallback={null}>
        <Scene
          className="h-full w-full"
          hovered={hovered}
          scrollProgress={scrollProgress}
          pointerX={pointerX}
          pointerY={pointerY}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </div>
  );
}
