'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { StudioMaterialSet } from '@/lib/textures';
import { wx, wz } from '@/lib/coords';

interface SiteContextProps {
  mats: StudioMaterialSet;
}

/** Realistic curved coconut palm with graceful arching feather fronds (ZERO flat sticks!) */
const CoconutPalm: React.FC<{
  position: [number, number, number];
  height: number;
  leanX?: number;
  leanZ?: number;
  rotY?: number;
  mats: StudioMaterialSet;
}> = ({ position, height, leanX = 2.4, leanZ = 1.2, rotY = 0, mats }) => {
  const { trunkGeo, topPos, frondData } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.32, height * 0.35, leanZ * 0.28),
      new THREE.Vector3(leanX * 0.78, height * 0.72, leanZ * 0.72),
      new THREE.Vector3(leanX, height, leanZ),
    ]);
    const tGeo = new THREE.TubeGeometry(curve, 18, 0.44, 8, false);
    // Taper radius gently from base to crown
    const pos = tGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const yFrac = Math.max(0, Math.min(1, pos.getY(i) / height));
      const cPt = curve.getPoint(yFrac);
      const scale = 1.15 - yFrac * 0.52;
      pos.setX(i, cPt.x + (pos.getX(i) - cPt.x) * scale);
      pos.setZ(i, cPt.z + (pos.getZ(i) - cPt.z) * scale);
    }
    tGeo.computeVertexNormals();

    // Build 13 graceful curved arching palm fronds radiating around crown
    const fronds: { angle: number; lift: number; len: number; geo: THREE.BufferGeometry; matIdx: number }[] = [];
    for (let i = 0; i < 13; i++) {
      const angle = (i / 13) * Math.PI * 2 + (i % 2) * 0.14;
      const tier = i % 3;
      const len = 7.4 + (i % 3) * 1.1;
      const lift = tier === 0 ? 2.4 : tier === 1 ? 1.1 : -0.35;
      const drop = tier === 0 ? -1.4 : tier === 1 ? -3.1 : -4.4;

      // Arched feathered leaf ribbon
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.quadraticCurveTo(len * 0.4, 1.35, len, 0);
      shape.quadraticCurveTo(len * 0.4, -1.35, 0, 0);
      const flatGeo = new THREE.ShapeGeometry(shape, 10);
      flatGeo.rotateX(-Math.PI / 2);
      const fp = flatGeo.attributes.position;
      for (let v = 0; v < fp.count; v++) {
        const fx = fp.getX(v);
        const fz = fp.getZ(v);
        const u = Math.max(0, Math.min(1, fx / len));
        // Parabolic arch upward then drooping downward + slight V-fold cross section
        const archY = lift * Math.sin(u * Math.PI * 0.85) + drop * u * u - Math.abs(fz) * 0.34;
        fp.setY(v, archY);
      }
      flatGeo.computeVertexNormals();
      fronds.push({ angle, lift, len, geo: flatGeo, matIdx: i % 3 });
    }
    return { trunkGeo: tGeo, topPos: new THREE.Vector3(leanX, height, leanZ), frondData: fronds };
  }, [height, leanX, leanZ]);

  const fMats = [mats.foliageDark, mats.foliageMid, mats.foliageBright];

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={trunkGeo} material={mats.bark} castShadow receiveShadow />
      <group position={topPos}>
        {/* Coconut cluster under crown */}
        {[0, 2.1, 4.2].map((a, idx) => (
          <mesh key={idx} position={[Math.cos(a) * 0.42, -0.55, Math.sin(a) * 0.42]} material={mats.foliageDark}>
            <sphereGeometry args={[0.38, 8, 8]} />
          </mesh>
        ))}
        {frondData.map((f, idx) => (
          <mesh
            key={idx}
            geometry={f.geo}
            material={fMats[f.matIdx]}
            rotation={[0, f.angle, 0]}
            castShadow
          />
        ))}
      </group>
    </group>
  );
};

/** Lush tropical mango/rain tree built with organic multi-cluster foliage canopies */
const TropicalShadeTree: React.FC<{
  position: [number, number, number];
  height: number;
  mats: StudioMaterialSet;
}> = ({ position, height, mats }) => {
  const clusters = useMemo(
    () => [
      { pos: [0, height * 0.78, 0] as [number, number, number], r: height * 0.34, mat: 0 },
      { pos: [-height * 0.24, height * 0.68, height * 0.14] as [number, number, number], r: height * 0.26, mat: 1 },
      { pos: [height * 0.26, height * 0.72, -height * 0.12] as [number, number, number], r: height * 0.28, mat: 1 },
      { pos: [height * 0.1, height * 0.88, height * 0.2] as [number, number, number], r: height * 0.22, mat: 2 },
      { pos: [-height * 0.18, height * 0.84, -height * 0.18] as [number, number, number], r: height * 0.23, mat: 2 },
      { pos: [height * 0.28, height * 0.62, height * 0.18] as [number, number, number], r: height * 0.2, mat: 0 },
    ],
    [height]
  );
  const fMats = [mats.foliageDark, mats.foliageMid, mats.foliageBright];

  return (
    <group position={position}>
      <mesh position={[0, height * 0.34, 0]} material={mats.bark} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.96, height * 0.68, 10]} />
      </mesh>
      {/* Major diverging branches */}
      <mesh position={[-1.4, height * 0.56, 0.6]} rotation={[0.25, 0, 0.55]} material={mats.bark} castShadow>
        <cylinderGeometry args={[0.26, 0.42, height * 0.28, 7]} />
      </mesh>
      <mesh position={[1.5, height * 0.58, -0.5]} rotation={[-0.2, 0, -0.5]} material={mats.bark} castShadow>
        <cylinderGeometry args={[0.26, 0.42, height * 0.28, 7]} />
      </mesh>
      {clusters.map((c, idx) => (
        <mesh key={idx} position={c.pos} scale={[1.15, 0.78, 1.08]} material={fMats[c.mat]} castShadow receiveShadow>
          <dodecahedronGeometry args={[c.r, 1]} />
        </mesh>
      ))}
    </group>
  );
};

/** Low tropical foliage cluster (banana leaves / elephant ear / ferns along boundary & walkway) */
const TropicalShrubCluster: React.FC<{
  position: [number, number, number];
  scale?: number;
  mats: StudioMaterialSet;
}> = ({ position, scale = 1, mats }) => {
  return (
    <group position={position} scale={scale}>
      {[0, 0.9, 1.85, 2.7, 3.6, 4.5, 5.4].map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * 0.65, 0.85 + (idx % 3) * 0.32, Math.sin(a) * 0.65]}
          rotation={[0.42 + (idx % 2) * 0.22, a, 0.18]}
          material={idx % 3 === 0 ? mats.foliageDark : idx % 3 === 1 ? mats.foliageMid : mats.foliageBright}
          castShadow
        >
          <boxGeometry args={[0.95, 2.1, 0.08]} />
        </mesh>
      ))}
    </group>
  );
};

export const SiteContext: React.FC<SiteContextProps> = ({ mats }) => {
  // Exact trapezoidal 3.01-decimal plot geometry
  const plotGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(wx(0), wz(0));
    s.lineTo(wx(24.333), wz(0));
    s.lineTo(wx(24.333), wz(55.667));
    s.lineTo(wx(0), wz(52.0));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: false });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  const mainRoadX = -56.0;

  return (
    <group>
      {/* Seamless Extended Ground Plane fading smoothly into Golden-Hour Fog */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]} material={mats.soilGround} receiveShadow>
        <planeGeometry args={[820, 820]} />
      </mesh>

      {/* 16'-0" Connecting North-South Faridpur Main Road (54 ft West) */}
      <mesh position={[wx(mainRoadX), 0.0, wz(22)]} material={mats.asphalt} receiveShadow>
        <boxGeometry args={[16.0, 0.26, 360]} />
      </mesh>
      {/* Brick-paved Faridpur road verges */}
      {[-9.8, 9.8].map((dx, i) => (
        <mesh key={i} position={[wx(mainRoadX + dx), -0.02, wz(22)]} material={mats.brickDark} receiveShadow>
          <boxGeometry args={[3.6, 0.2, 360]} />
        </mesh>
      ))}
      {/* Center road dashes */}
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[wx(mainRoadX), 0.145, wz(-110 + i * 14)]}>
          <planeGeometry args={[0.42, 6.2]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
        </mesh>
      ))}

      {/* 8'-0" Brick-Paved North Access Lane branching East from Main Road (Just like P1!) */}
      <mesh position={[wx(mainRoadX + 8.0 + 78), 0.02, wz(-4.0)]} material={mats.laneBrick} receiveShadow>
        <boxGeometry args={[156, 0.24, 8.2]} />
      </mesh>
      {/* Raised weathered concrete curbs lining both edges of the 8' lane */}
      <mesh position={[wx(12.2), 0.22, wz(-0.15)]} material={mats.concreteDark} receiveShadow>
        <boxGeometry args={[128, 0.34, 0.65]} />
      </mesh>
      <mesh position={[wx(12.2), 0.22, wz(-8.15)]} material={mats.concreteDark} receiveShadow>
        <boxGeometry args={[128, 0.34, 0.65]} />
      </mesh>

      {/* Authentic Faridpur Neighborhood Boundary Walls (Keeping the 8'-0" lane completely open & unobstructed for P1 camera!) */}
      <mesh position={[wx(38.5), 3.0, wz(26)]} material={mats.neighborWall} castShadow receiveShadow>
        <boxGeometry args={[0.65, 6.0, 56]} />
      </mesh>
      <mesh position={[wx(31.4), 3.0, wz(-0.1)]} material={mats.neighborWall} castShadow receiveShadow>
        <boxGeometry args={[14.5, 6.0, 0.65]} />
      </mesh>
      <mesh position={[wx(-10.5), 2.8, wz(-0.1)]} material={mats.neighborWall} castShadow receiveShadow>
        <boxGeometry args={[21.0, 5.6, 0.65]} />
      </mesh>

      {/* Subtle Distant Contextual Neighbor Massing set cleanly back behind palms */}
      <mesh position={[wx(58), 12.0, wz(46)]} material={mats.neighborWall} receiveShadow>
        <boxGeometry args={[20, 24, 28]} />
      </mesh>
      <mesh position={[wx(14), 11.0, wz(90)]} material={mats.neighborWall} receiveShadow>
        <boxGeometry args={[24, 22, 24]} />
      </mesh>

      {/* Exact 3.01-Decimal Trapezoidal Plot Pad */}
      <mesh geometry={plotGeo} position={[0, 0.34, 0]} material={mats.basaltStep} receiveShadow />

      {/* Lush Faridpur Tropical Context: Graceful Curved Coconut Palms flanking the house (100% clear of ALL camera sightlines!) */}
      <CoconutPalm position={[wx(37.5), 0, wz(22.0)]} height={31} leanX={3.4} leanZ={-1.2} rotY={0.4} mats={mats} />
      <CoconutPalm position={[wx(40.5), 0, wz(42.0)]} height={27} leanX={2.1} leanZ={1.8} rotY={1.7} mats={mats} />
      <CoconutPalm position={[wx(-13.5), 0, wz(24.0)]} height={29} leanX={-3.0} leanZ={1.2} rotY={2.5} mats={mats} />
      <CoconutPalm position={[wx(-16.0), 0, wz(48.0)]} height={28} leanX={-1.9} leanZ={2.2} rotY={4.1} mats={mats} />
      <CoconutPalm position={[wx(29.0), 0, wz(60.0)]} height={26} leanX={2.4} leanZ={2.0} rotY={0.9} mats={mats} />

      {/* Distant Perimeter Shade Trees set cleanly back behind the property & far West road verge */}
      <TropicalShadeTree position={[wx(-32.0), 0, wz(56.0)]} height={21} mats={mats} />
      <TropicalShadeTree position={[wx(-74.0), 0, wz(18.0)]} height={24} mats={mats} />
      <TropicalShadeTree position={[wx(-72.0), 0, wz(48.0)]} height={22} mats={mats} />
      <TropicalShadeTree position={[wx(50.0), 0, wz(52.0)]} height={23} mats={mats} />
      <TropicalShadeTree position={[wx(-22.0), 0, wz(66.0)]} height={20} mats={mats} />

      {/* Low Tropical Banana / Palm Accent Foliage flanking the Plot Entrance Corners */}
      <TropicalShrubCluster position={[wx(26.2), 0.1, wz(4.5)]} scale={0.95} mats={mats} />
      <TropicalShrubCluster position={[wx(-4.0), 0.1, wz(4.2)]} scale={1.05} mats={mats} />
    </group>
  );
};
