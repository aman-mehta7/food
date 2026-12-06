"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import { SceneLoader } from "@/components/food/SceneLoader";
import { BURGER_MODEL } from "@/components/food/model";

type FoodCanvasProps = {
  className?: string;
};

useGLTF.setDecoderPath("/draco/");

const Scene = dynamic(
  () => import("./FoodCanvasScene").then((mod) => mod.FoodCanvasScene),
  { ssr: false },
);

/** Client-only R3F canvas for the hero burger stage. */
export function FoodCanvas({ className }: FoodCanvasProps) {
  useEffect(() => {
    useGLTF.preload(BURGER_MODEL, true);
  }, []);

  return (
    <div className={`relative ${className ?? ""}`}>
      <SceneLoader className="absolute inset-0 z-10" />
      <Suspense fallback={null}>
        <Scene className="h-full w-full" />
      </Suspense>
    </div>
  );
}
