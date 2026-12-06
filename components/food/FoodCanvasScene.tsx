"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  Center,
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

type FoodCanvasSceneProps = {
  className?: string;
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

function BurgerModel() {
  const group = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const { scene, animations } = useGLTF(BURGER_MODEL, true);
  const syncedClips = useMemo(() => {
    const synced = createSyncedClip(animations);
    return synced ? [synced] : [];
  }, [animations]);
  const { actions } = useAnimations(syncedClips, group);

  useLayoutEffect(() => {
    scene.scale.set(1, 1, 1);
    scene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const longest = Math.max(size.x, size.y, size.z) || 1;
    scene.scale.setScalar(BURGER_TARGET_SIZE / longest);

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
      if (hovered.current) {
        action.paused = true;
      }
    };

    const mixer = action.getMixer();
    mixer.addEventListener("finished", onFinished);

    return () => {
      mixer.removeEventListener("finished", onFinished);
      action.stop();
      actionRef.current = null;
    };
  }, [actions]);

  const playForward = () => {
    const action = actionRef.current;
    if (!action) return;
    action.paused = false;
    action.timeScale = 1;
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
  };

  const playReverse = () => {
    const action = actionRef.current;
    if (!action) return;
    action.paused = false;
    action.timeScale = -1;
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
  };

  return (
    <group
      ref={group}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (hovered.current) return;
        hovered.current = true;
        document.body.style.cursor = "pointer";
        playForward();
      }}
      onPointerOut={(event) => {
        event.stopPropagation();
        if (!hovered.current) return;
        hovered.current = false;
        document.body.style.cursor = "auto";
        playReverse();
      }}
    >
      <Center>
        <primitive object={scene} />
      </Center>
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
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.7}
      zoomSpeed={0.65}
      autoRotate
      autoRotateSpeed={0.55}
      minPolarAngle={Math.PI / 3.2}
      maxPolarAngle={Math.PI / 1.75}
      minDistance={2.2}
      maxDistance={5.5}
      target={[0, 0.2, 0]}
    />
  );
}

export function FoodCanvasScene({ className }: FoodCanvasSceneProps) {
  return (
    <div className={className}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.15, 3.5], fov: 38, near: 0.1, far: 50 }}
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
        <color attach="background" args={["#f7f1e8"]} />
        <fog attach="fog" args={["#f7f1e8", 8, 18]} />

        <AdaptiveDpr pixelated />
        <AdaptiveEvents />
        <SceneLights />

        <Suspense fallback={null}>
          <group position={[0, 0.15, 0]}>
            <BurgerModel />
          </group>
        </Suspense>

        <ContactShadows
          position={[0, -0.7, 0]}
          opacity={0.45}
          scale={8}
          blur={2.2}
          far={4}
          resolution={512}
          color="#1c1410"
          frames={1}
        />

        <SceneControls />
      </Canvas>
    </div>
  );
}
