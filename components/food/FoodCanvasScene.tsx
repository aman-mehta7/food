"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  ContactShadows,
  OrbitControls,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { BURGER_MODEL, DRACO_PATH } from "@/components/food/model";

// Prefer local Draco decoder so we don't wait on a CDN.
useGLTF.setDecoderPath(DRACO_PATH);

/** Target height of the burger in scene units. */
const BURGER_TARGET_SIZE = 1.6;
const SYNCED_CLIP_NAME = "burgerSynced";
/** Play only the first half of the hover animation so layers stay tightly framed. */
const ANIMATION_MAX_PROGRESS = 0.5;

type FoodCanvasSceneProps = {
  className?: string;
  hovered?: boolean;
  scrollProgress?: MotionValue<number>;
  pointerX?: MotionValue<number>;
  pointerY?: MotionValue<number>;
  reducedMotion?: boolean;
};

/**
 * Merge every exported action into one clip and stretch shorter
 * tracks so they share the same duration. Stops the crumple from
 * parts finishing at different times.
 */
function createSyncedClip(clips: THREE.AnimationClip[]) {
  if (clips.length === 0) return null;

  const targetDuration = Math.max(...clips.map((clip) => clip.duration));
  const tracks: THREE.KeyframeTrack[] = [];

  for (const clip of clips) {
    const timeScale =
      clip.duration > 0 ? targetDuration / clip.duration : 1;

    for (const track of clip.tracks) {
      const cloned = track.clone();
      for (let i = 0; i < cloned.times.length; i += 1) {
        cloned.times[i] *= timeScale;
      }
      tracks.push(cloned);
    }
  }

  return new THREE.AnimationClip(SYNCED_CLIP_NAME, targetDuration, tracks);
}

function BurgerModel({ hovered = false }: { hovered?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const offsetGroup = useRef<THREE.Group>(null);
  const activeHoverRef = useRef(hovered);
  const haloHoveredRef = useRef(hovered);
  const meshHoveredRef = useRef(false);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const { scene, animations } = useGLTF(BURGER_MODEL, true);
  const syncedClips = useMemo(() => {
    const synced = createSyncedClip(animations);
    return synced ? [synced] : [];
  }, [animations]);
  const { actions } = useAnimations(syncedClips, group);

  useLayoutEffect(() => {
    const offset = offsetGroup.current;
    const root = group.current;
    if (!offset || !root) return;

    offset.position.set(0, 0, 0);
    offset.scale.set(1, 1, 1);
    scene.position.set(0, 0, 0);
    scene.scale.set(1, 1, 1);
    root.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const longest = Math.max(size.x, size.y, size.z) || 1;
    offset.scale.setScalar(BURGER_TARGET_SIZE / longest);
    root.updateMatrixWorld(true);

    // Center after scaling so the geometric center matches (0, 0, 0).
    const scaledBox = new THREE.Box3().setFromObject(scene);
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);
    root.worldToLocal(center);
    offset.position.set(-center.x, -center.y, -center.z);

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = true;
      }
    });
  }, [scene]);

  useEffect(() => {
    const action = actions[SYNCED_CLIP_NAME];
    if (!action) return;

    actionRef.current = action;
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.enabled = true;
    action.weight = 1;
    action.timeScale = 1;
    action.time = 0;
    action.paused = true;
    // Activate the action at bind pose without advancing.
    action.play();
    action.paused = true;

    const onFinished = (event: { action: THREE.AnimationAction }) => {
      if (event.action !== action) return;

      if (action.timeScale < 0) {
        action.time = 0;
        action.timeScale = 1;
        action.paused = true;
        return;
      }

      // Hovered: hold the final pose.
      if (activeHoverRef.current) {
        action.paused = true;
      }
    };

    const mixer = action.getMixer();
    mixer.addEventListener("finished", onFinished);

    if (activeHoverRef.current) {
      action.paused = false;
      action.timeScale = 1;
      action.play();
    }

    return () => {
      mixer.removeEventListener("finished", onFinished);
      action.stop();
      actionRef.current = null;
      document.body.style.cursor = "auto";
    };
  }, [actions]);

  useFrame(() => {
    const action = actionRef.current;
    if (!action || action.paused) return;

    const halfDuration = action.getClip().duration * ANIMATION_MAX_PROGRESS;
    if (action.timeScale > 0 && action.time >= halfDuration) {
      action.time = halfDuration;
      action.paused = true;
    } else if (action.timeScale < 0 && action.time <= 0) {
      action.time = 0;
      action.timeScale = 1;
      action.paused = true;
    }
  });

  const playForward = useCallback(() => {
    const action = actionRef.current;
    if (!action) return;
    const halfDuration = action.getClip().duration * ANIMATION_MAX_PROGRESS;
    if (action.time >= halfDuration) {
      action.time = halfDuration;
      action.paused = true;
      return;
    }
    action.paused = false;
    action.timeScale = 1;
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
  }, []);

  const playReverse = useCallback(() => {
    const action = actionRef.current;
    if (!action) return;
    action.paused = false;
    action.timeScale = -1;
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
  }, []);

  const syncHoverState = useCallback(
    (isHaloHovered: boolean, isMeshHovered: boolean) => {
      const nextActive = isHaloHovered || isMeshHovered;
      if (nextActive === activeHoverRef.current) return;
      activeHoverRef.current = nextActive;
      document.body.style.cursor = nextActive ? "pointer" : "auto";
      if (nextActive) {
        playForward();
      } else {
        playReverse();
      }
    },
    [playForward, playReverse],
  );

  useEffect(() => {
    haloHoveredRef.current = hovered;
    syncHoverState(hovered, meshHoveredRef.current);
  }, [hovered, syncHoverState]);

  return (
    <group
      ref={group}
      onPointerOver={(event) => {
        event.stopPropagation();
        meshHoveredRef.current = true;
        syncHoverState(haloHoveredRef.current, true);
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        meshHoveredRef.current = false;
        syncHoverState(haloHoveredRef.current, false);
      }}
    >
      <group ref={offsetGroup}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

useGLTF.preload(BURGER_MODEL, true);

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <hemisphereLight
        color="#fff8f0"
        groundColor="#c4a882"
        intensity={0.7}
      />
      <directionalLight
        castShadow
        position={[4, 7, 3]}
        intensity={1.5}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0002}
      />
      <directionalLight position={[-3, 4, -2]} intensity={0.35} color="#ffe8d2" />
    </>
  );
}

function SceneControls() {
  return (
    <OrbitControls
      makeDefault
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.7}
      autoRotate
      autoRotateSpeed={0.55}
      minPolarAngle={Math.PI / 3.2}
      maxPolarAngle={Math.PI / 1.75}
      minDistance={2.4}
      maxDistance={5.5}
      target={[0, 0, 0]}
    />
  );
}

type ParallaxStageProps = {
  hovered?: boolean;
  scrollProgress?: MotionValue<number>;
  pointerX?: MotionValue<number>;
  pointerY?: MotionValue<number>;
  reducedMotion?: boolean;
};

/** Drives smooth 3D scroll and pointer parallax without conflicting with OrbitControls. */
function ParallaxStage({
  hovered,
  scrollProgress,
  pointerX,
  pointerY,
  reducedMotion = false,
}: ParallaxStageProps) {
  const stageRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const stage = stageRef.current;
    if (!stage) return;

    const dt = Math.min(delta, 0.05);
    const scroll = reducedMotion ? 0 : (scrollProgress?.get() ?? 0);
    const px = reducedMotion ? 0 : (pointerX?.get() ?? 0);
    const py = reducedMotion ? 0 : (pointerY?.get() ?? 0);

    const targetX = px * 0.12;
    const targetY = scroll * 0.26 - py * 0.06;
    const targetZ = -scroll * 0.18;

    const targetRotX = py * 0.12 + scroll * 0.14;
    const targetRotY = px * 0.24 + scroll * 0.55;
    const targetRotZ = -px * 0.04;

    stage.position.x = THREE.MathUtils.damp(stage.position.x, targetX, 6, dt);
    stage.position.y = THREE.MathUtils.damp(stage.position.y, targetY, 6, dt);
    stage.position.z = THREE.MathUtils.damp(stage.position.z, targetZ, 6, dt);

    stage.rotation.x = THREE.MathUtils.damp(stage.rotation.x, targetRotX, 6, dt);
    stage.rotation.y = THREE.MathUtils.damp(stage.rotation.y, targetRotY, 6, dt);
    stage.rotation.z = THREE.MathUtils.damp(stage.rotation.z, targetRotZ, 6, dt);

    if (shadowRef.current) {
      shadowRef.current.position.x = stage.position.x;
      shadowRef.current.position.z = stage.position.z;
    }
  });

  return (
    <>
      <group ref={stageRef} position={[0, 0, 0]}>
        <Suspense fallback={null}>
          <BurgerModel hovered={hovered} />
        </Suspense>
      </group>

      <group ref={shadowRef}>
        <ContactShadows
          position={[0, -0.82, 0]}
          opacity={0.4}
          scale={8}
          blur={2.4}
          far={4}
          resolution={512}
          color="#1c1410"
          frames={1}
        />
      </group>
    </>
  );
}

export function FoodCanvasScene({
  className,
  hovered,
  scrollProgress,
  pointerX,
  pointerY,
  reducedMotion,
}: FoodCanvasSceneProps) {
  return (
    <div className={className}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.85, 3.75], fov: 38, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />
        <SceneLights />

        <ParallaxStage
          hovered={hovered}
          scrollProgress={scrollProgress}
          pointerX={pointerX}
          pointerY={pointerY}
          reducedMotion={reducedMotion}
        />

        <SceneControls />
      </Canvas>
    </div>
  );
}
