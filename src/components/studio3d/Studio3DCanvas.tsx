'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CameraPreset, DesignState, FloorSlice, SeasonId } from '@/lib/types';
import { createStudioMaterials } from '@/lib/textures';
import { LightingRig } from './LightingRig';
import { SiteContext } from './SiteContext';
import { FacadeP1 } from './FacadeP1';
import { VehiclesAndGates } from './VehiclesAndGates';
import { InteriorAndStructure } from './InteriorAndStructure';

import { CAMERA_PRESETS } from '@/lib/cameras';

interface CameraRigProps {
  preset: CameraPreset;
  instant?: boolean;
}

const CameraRig: React.FC<CameraRigProps> = ({ preset, instant = false }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].pos));
  const targetLook = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].target));
  const animating = useRef(false);

  const firstMount = useRef(true);

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    targetPos.current.set(...cfg.pos);
    targetLook.current.set(...cfg.target);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = cfg.fov;
      camera.updateProjectionMatrix();
    }
    if (instant || firstMount.current) {
      firstMount.current = false;
      camera.position.copy(targetPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(targetLook.current);
        controlsRef.current.update();
      }
      animating.current = false;
    } else {
      animating.current = true;
    }
  }, [preset, camera, instant]);

  useFrame((_, dt) => {
    if (!animating.current || !controlsRef.current) return;
    const t = Math.min(1, dt * 4.5);
    camera.position.lerp(targetPos.current, t);
    controlsRef.current.target.lerp(targetLook.current, t);
    controlsRef.current.update();
    if (camera.position.distanceTo(targetPos.current) < 0.08) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI * 0.492}
      minDistance={12}
      maxDistance={210}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
};

export interface Studio3DCanvasProps {
  state: DesignState;
  preset: CameraPreset;
  season: SeasonId;
  hour: number;
  nightMode: boolean;
  slice: FloorSlice;
  cutaway: boolean;
  xray: boolean;
  showWind: boolean;
  gateOpen: boolean;
  instantCamera?: boolean;
}

const SceneContent: React.FC<Studio3DCanvasProps> = ({
  state,
  preset,
  season,
  hour,
  nightMode,
  slice,
  cutaway,
  xray,
  showWind,
  gateOpen,
  instantCamera,
}) => {
  const mats = useMemo(() => createStudioMaterials(), []);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  return (
    <>
      <CameraRig preset={preset} instant={instantCamera} />
      <LightingRig season={season} hour={hour} nightMode={nightMode} />
      <SiteContext mats={mats} />
      <FacadeP1 state={state} mats={mats} slice={slice} cutaway={cutaway} xray={xray} />
      <VehiclesAndGates
        parkingLayout={state.physics.vehicles.parking_layout}
        gateOpen={gateOpen}
        mats={mats}
      />
      <InteriorAndStructure
        state={state}
        mats={mats}
        slice={slice}
        cutaway={cutaway}
        xray={xray}
        showWind={showWind}
      />
    </>
  );
};

export const Studio3DCanvas: React.FC<Studio3DCanvasProps> = (props) => {
  const initCam = CAMERA_PRESETS[props.preset];
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: initCam.pos, fov: initCam.fov, near: 0.4, far: 900 }}
      gl={{
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      className="h-full w-full"
    >
      <SceneContent {...props} />
    </Canvas>
  );
};
