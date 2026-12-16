'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { SeasonId } from '@/lib/types';
import { computeFaridpurSun } from '@/lib/solar';

interface LightingRigProps {
  season: SeasonId;
  hour: number;
  nightMode: boolean;
  showSunArc?: boolean;
}

/**
 * Lightweight 60 FPS Atmospheric Golden-Hour Sky Dome Shader calibrated 1:1 to P1:
 * Smoothly shifts across Dawn -> Clear Faridpur Day -> Warm Peach-Gold Sunset (P1!) -> Starlit Twilight Night.
 */
const AtmosphericSkyDome: React.FC<{
  sunPos: [number, number, number];
  altDeg: number;
  nightMode: boolean;
}> = ({ sunPos, altDeg, nightMode }) => {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(...sunPos).normalize() },
        uZenith: { value: new THREE.Color('#6b7a8e') },
        uMid: { value: new THREE.Color('#cfa98d') },
        uHorizon: { value: new THREE.Color('#f0c898') },
        uSunGlow: { value: new THREE.Color('#ffdca4') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uSunGlow;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
          col = mix(col, uZenith, smoothstep(0.24, 0.85, h));
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          col += uSunGlow * pow(sunDot, 10.0) * 0.32;
          col += vec3(1.0, 0.96, 0.86) * pow(sunDot, 180.0) * 0.85;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Dynamically update uniforms without reallocating shader
  useMemo(() => {
    const isNight = nightMode || altDeg < 1.0;
    const golden = isNight ? 0 : Math.max(0, Math.min(1, 1 - Math.max(0, altDeg - 6) / 36));
    mat.uniforms.uSunDir.value.set(...sunPos).normalize();
    if (isNight) {
      mat.uniforms.uZenith.value.set('#070c18');
      mat.uniforms.uMid.value.set('#121d33');
      mat.uniforms.uHorizon.value.set('#1f2c42');
      mat.uniforms.uSunGlow.value.set('#334c78');
    } else if (golden > 0.32) {
      // Exact P1 warm peach-gold architectural dusk sky!
      mat.uniforms.uZenith.value.set('#68798e');
      mat.uniforms.uMid.value.set('#d5ad8d');
      mat.uniforms.uHorizon.value.set('#f2cb9b');
      mat.uniforms.uSunGlow.value.set('#ffcf86');
    } else {
      mat.uniforms.uZenith.value.set('#3b73b5');
      mat.uniforms.uMid.value.set('#89b8e0');
      mat.uniforms.uHorizon.value.set('#d9e7f0');
      mat.uniforms.uSunGlow.value.set('#fff3d1');
    }
  }, [mat, sunPos, altDeg, nightMode]);

  return (
    <mesh material={mat} frustumCulled={false}>
      <sphereGeometry args={[420, 24, 16]} />
    </mesh>
  );
};

export const LightingRig: React.FC<LightingRigProps> = ({
  season,
  hour,
  nightMode,
  showSunArc = true,
}) => {
  const sun = useMemo(() => computeFaridpurSun(season, hour, 130), [season, hour]);
  const effectiveNight = nightMode || sun.isNight;

  const goldenFactor = useMemo(() => {
    if (effectiveNight) return 0;
    return Math.max(0, Math.min(1, 1 - Math.max(0, sun.altitudeDeg - 6) / 36));
  }, [effectiveNight, sun.altitudeDeg]);

  // Visible Faridpur Solar Path Arc across sky (6:00 AM -> 6:00 PM)
  const arcGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let h = 6.0; h <= 18.0; h += 0.4) {
      const s = computeFaridpurSun(season, h, 96);
      if (s.altitudeDeg > 0.5) pts.push(new THREE.Vector3(s.x, s.y, s.z));
    }
    if (pts.length < 3) return null;
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.22, 6, false);
  }, [season]);

  const orbPos = useMemo(() => {
    const s = computeFaridpurSun(season, hour, 96);
    return [s.x, Math.max(2, s.y), s.z] as [number, number, number];
  }, [season, hour]);

  const sunColor = effectiveNight
    ? '#7ba4e8'
    : goldenFactor > 0.35
    ? '#ffb970'
    : '#fff4e2';

  const fogColor = effectiveNight ? '#121b2c' : goldenFactor > 0.35 ? '#dfc0a0' : '#cddde8';

  return (
    <>
      <AtmosphericSkyDome sunPos={[sun.x, sun.y, sun.z]} altDeg={sun.altitudeDeg} nightMode={nightMode} />
      <fog attach="fog" args={[fogColor, 130, 340]} />

      {/* Baked-Once Lightweight HDRI Reflections (frames={1} = ZERO per-frame GPU cost!) */}
      <Environment resolution={128} frames={1} environmentIntensity={effectiveNight ? 0.32 : 0.68}>
        <Lightformer form="ring" intensity={1.6} color="#9bc2e6" position={[0, 26, 0]} rotation={[Math.PI / 2, 0, 0]} scale={40} />
        <Lightformer form="rect" intensity={3.0} color="#ffc078" position={[-34, 8, -8]} rotation={[0, Math.PI / 2, 0]} scale={[56, 14, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#e6d9ca" position={[34, 10, 12]} rotation={[0, -Math.PI / 2, 0]} scale={[48, 16, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#584b3e" position={[0, -10, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[50, 50, 1]} />
      </Environment>

      {/* Primary Key Sun / Moon Directional Shadow Light (Crisp 1024 shadow map -> 60 FPS!) */}
      <directionalLight
        position={effectiveNight ? [-45, 70, -55] : [sun.x, Math.max(18, sun.y), sun.z]}
        intensity={effectiveNight ? 0.48 : 2.35}
        color={sunColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={15}
        shadow-camera-far={300}
        shadow-camera-left={-65}
        shadow-camera-right={65}
        shadow-camera-top={72}
        shadow-camera-bottom={-48}
        shadow-bias={-0.0005}
      />

      {/* Soft Sky/Ground Fill + Warm North Street Bounce */}
      <hemisphereLight
        args={[
          effectiveNight ? '#263a62' : '#d6e3f0',
          effectiveNight ? '#111622' : '#6e5c4a',
          effectiveNight ? 0.45 : 0.72,
        ]}
      />
      <directionalLight position={[26, 20, -64]} intensity={effectiveNight ? 0.25 : 0.58} color="#ffe3c2" />

      {/* Baked-Once Contact Shadows (frames={1} = 0ms/frame forever!) */}
      <ContactShadows
        frames={1}
        position={[0, 0.08, 0]}
        opacity={effectiveNight ? 0.28 : 0.44}
        scale={96}
        blur={2.0}
        far={24}
        resolution={256}
        color="#14161c"
      />

      {/* Live Faridpur Solar Path Arc & Glowing Sun Orb */}
      {showSunArc && !effectiveNight && arcGeo && (
        <group>
          <mesh geometry={arcGeo}>
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.34} />
          </mesh>
          <mesh position={orbPos}>
            <sphereGeometry args={[2.6, 16, 16]} />
            <meshBasicMaterial color="#ffe7a6" />
          </mesh>
        </group>
      )}
    </>
  );
};
