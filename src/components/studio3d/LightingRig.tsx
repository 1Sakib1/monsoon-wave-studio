'use client';

import React, { useMemo } from 'react';
import { ContactShadows, Environment, Lightformer, Sky } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { SeasonId } from '@/lib/types';
import { computeFaridpurSun } from '@/lib/solar';

interface LightingRigProps {
  season: SeasonId;
  hour: number;
  nightMode: boolean;
}

export const LightingRig: React.FC<LightingRigProps> = ({ season, hour, nightMode }) => {
  const sun = useMemo(() => computeFaridpurSun(season, hour, 150), [season, hour]);
  const effectiveNight = nightMode || sun.isNight;

  // Golden-hour factor peaks nicely between 15:30 and 18:00 or early morning 06:00-08:00
  const goldenFactor = useMemo(() => {
    if (effectiveNight) return 0;
    return Math.max(0, Math.min(1, 1 - Math.max(0, sun.altitudeDeg - 8) / 38));
  }, [effectiveNight, sun.altitudeDeg]);

  const sunColor = effectiveNight
    ? '#8cb4ff'
    : goldenFactor > 0.35
    ? '#ffb668'
    : '#fff4e0';

  const sunIntensity = effectiveNight ? 0.55 : 2.45 - goldenFactor * 0.25;
  const fogColor = effectiveNight ? '#0c1322' : goldenFactor > 0.35 ? '#dcb594' : '#c8d6e4';

  return (
    <>
      <color attach="background" args={[effectiveNight ? '#090e1a' : fogColor]} />
      <fog attach="fog" args={[fogColor, 145, 360]} />

      {/* Physical Atmospheric Sky (Warm Peach-Gold Sunset / Midday / Deep Twilight) */}
      {!effectiveNight && (
        <Sky
          distance={4500}
          sunPosition={[sun.x, Math.max(3, sun.y), sun.z]}
          inclination={0}
          azimuth={0.25}
          turbidity={goldenFactor > 0.35 ? 10.0 : 4.2}
          rayleigh={goldenFactor > 0.35 ? 3.2 : 1.15}
          mieCoefficient={goldenFactor > 0.35 ? 0.011 : 0.004}
          mieDirectionalG={0.86}
        />
      )}

      {/* Procedural Architectural HDR IBL Environment (Real Sky & Warm Horizon Reflections on Glass/Water/Cars!) */}
      <Environment resolution={256} frames={1} environmentIntensity={effectiveNight ? 0.35 : 0.72}>
        {/* Zenith sky dome */}
        <Lightformer
          form="ring"
          intensity={effectiveNight ? 0.6 : 1.8}
          color={effectiveNight ? '#1e3a6e' : '#8cbce8'}
          position={[0, 28, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={45}
        />
        {/* Golden sunset western horizon strip */}
        <Lightformer
          form="rect"
          intensity={effectiveNight ? 0.4 : 3.2}
          color={effectiveNight ? '#334c78' : '#ffb870'}
          position={[-35, 8, -10]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[60, 14, 1]}
        />
        {/* Soft eastern bounce fill */}
        <Lightformer
          form="rect"
          intensity={effectiveNight ? 0.35 : 1.3}
          color={effectiveNight ? '#24344f' : '#e6d8c8'}
          position={[35, 10, 12]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[50, 16, 1]}
        />
        {/* Warm ground bounce */}
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#5c4d3e"
          position={[0, -10, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[60, 60, 1]}
        />
      </Environment>

      {/* Primary Key Sun / Moonlight with High-Res Architectural Soft Shadows */}
      <directionalLight
        position={effectiveNight ? [-45, 70, -55] : [sun.x, Math.max(16, sun.y), sun.z]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={15}
        shadow-camera-far={340}
        shadow-camera-left={-72}
        shadow-camera-right={72}
        shadow-camera-top={78}
        shadow-camera-bottom={-52}
        shadow-bias={-0.00035}
        shadow-normalBias={0.04}
      />

      {/* Soft Sky/Ground Hemisphere Fill */}
      <hemisphereLight
        args={[
          effectiveNight ? '#283d66' : '#c6dcf2',
          effectiveNight ? '#111622' : '#6b5b49',
          effectiveNight ? 0.48 : 0.68,
        ]}
      />

      {/* Subtle warm rim fill from North street so Front P1 Facade is richly modeled at golden hour */}
      <directionalLight
        position={[32, 26, -68]}
        intensity={effectiveNight ? 0.3 : 0.52}
        color="#ffe2bd"
      />

      {/* Soft Architectural Contact Shadows grounding building, cars & gates */}
      <ContactShadows
        position={[0, 0.06, 0]}
        opacity={effectiveNight ? 0.32 : 0.46}
        scale={110}
        blur={2.1}
        far={28}
        resolution={512}
        color="#12141a"
      />

      {/* Filmic Architectural Post-Processing: Warm LED Soffit Bloom + ACES Tone Mapping */}
      <EffectComposer multisampling={4}>
        <Bloom
          luminanceThreshold={1.18}
          mipmapBlur
          intensity={effectiveNight ? 0.65 : 0.36}
          radius={0.52}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
};
