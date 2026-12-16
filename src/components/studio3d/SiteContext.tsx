'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { StudioMaterialSet } from '@/lib/textures';
import { wx, wz } from '@/lib/coords';

interface SiteContextProps {
  mats: StudioMaterialSet;
}

/** Realistic curved coconut palm using alpha-cutout pinnate palm-frond texture (feathered & lightweight!) */
const CoconutPalm: React.FC<{
  position: [number, number, number];
  height: number;
  leanX?: number;
  leanZ?: number;
  rotY?: number;
  mats: StudioMaterialSet;
}> = ({ position, height, leanX = 2.6, leanZ = 1.0, rotY = 0, mats }) => {
  const { trunkGeo, topPos, frondGeo } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.3, height * 0.35, leanZ * 0.25),
      new THREE.Vector3(leanX * 0.78, height * 0.72, leanZ * 0.72),
      new THREE.Vector3(leanX, height, leanZ),
    ]);
    const tGeo = new THREE.TubeGeometry(curve, 14, 0.4, 7, false);
    const pos = tGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const yFrac = Math.max(0, Math.min(1, pos.getY(i) / height));
      const cPt = curve.getPoint(yFrac);
      const scale = 1.15 - yFrac * 0.52;
      pos.setX(i, cPt.x + (pos.getX(i) - cPt.x) * scale);
      pos.setZ(i, cPt.z + (pos.getZ(i) - cPt.z) * scale);
    }
    tGeo.computeVertexNormals();

    // Gently arched frond plane with UVs aligned to feathered pinnate leaf texture
    const len = 10.5;
    const fGeo = new THREE.PlaneGeometry(len, 3.2, 8, 2);
    fGeo.rotateX(-Math.PI / 2);
    fGeo.translate(len * 0.5, 0, 0);
    const fp = fGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const fx = fp.getX(i);
      const fz = fp.getZ(i);
      const u = Math.max(0, Math.min(1, fx / len));
      fp.setY(i, 1.8 * Math.sin(u * Math.PI * 0.75) - 3.6 * u * u - Math.abs(fz) * 0.28);
    }
    fGeo.computeVertexNormals();
    return { trunkGeo: tGeo, topPos: new THREE.Vector3(leanX, height, leanZ), frondGeo: fGeo };
  }, [height, leanX, leanZ]);

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={trunkGeo} material={mats.bark} castShadow />
      <group position={topPos}>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.12;
          const pitch = i % 3 === 0 ? 0.25 : i % 3 === 1 ? -0.05 : -0.32;
          return (
            <mesh
              key={i}
              geometry={frondGeo}
              material={mats.palmFrond}
              rotation={[0, a, pitch]}
            />
          );
        })}
      </group>
    </group>
  );
};

/** Organic multi-plane leafy tropical tree (ZERO cartoon smooth spheres!) */
const OrganicFoliageTree: React.FC<{
  position: [number, number, number];
  height: number;
  mats: StudioMaterialSet;
}> = ({ position, height, mats }) => {
  const cards = useMemo(
    () => [
      { pos: [0, height * 0.78, 0] as [number, number, number], s: height * 0.65, ry: 0.2 },
      { pos: [0, height * 0.78, 0] as [number, number, number], s: height * 0.65, ry: 1.75 },
      { pos: [-height * 0.16, height * 0.66, height * 0.1] as [number, number, number], s: height * 0.52, ry: 0.9 },
      { pos: [height * 0.16, height * 0.7, -height * 0.12] as [number, number, number], s: height * 0.52, ry: 2.3 },
      { pos: [0, height * 0.9, 0] as [number, number, number], s: height * 0.44, ry: 0.5 },
    ],
    [height]
  );

  return (
    <group position={position}>
      <mesh position={[0, height * 0.34, 0]} material={mats.bark}>
        <cylinderGeometry args={[0.42, 0.72, height * 0.68, 7]} />
      </mesh>
      {cards.map((c, idx) => (
        <group key={idx} position={c.pos} rotation={[0, c.ry, 0]}>
          <mesh material={mats.canopyLeaf}>
            <planeGeometry args={[c.s, c.s]} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} material={mats.canopyLeaf}>
            <planeGeometry args={[c.s, c.s]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Lush low banana/palm tropical greenery cluster flanking the walkway & boundary piers */
const TropicalBorderCluster: React.FC<{
  position: [number, number, number];
  scale?: number;
  mats: StudioMaterialSet;
}> = ({ position, scale = 1, mats }) => (
  <group position={position} scale={scale}>
    {[0, 0.95, 1.9, 2.85, 3.8, 4.9].map((a, i) => (
      <mesh
        key={i}
        position={[Math.cos(a) * 0.5, 1.15, Math.sin(a) * 0.5]}
        rotation={[0.25, a, 0.1]}
        material={mats.canopyLeaf}
      >
        <planeGeometry args={[3.4, 3.4]} />
      </mesh>
    ))}
  </group>
);

export const SiteContext: React.FC<SiteContextProps> = ({ mats }) => {
  const plotGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(wx(0), wz(0));
    s.lineTo(wx(24.333), wz(0));
    s.lineTo(wx(24.333), wz(55.667));
    s.lineTo(wx(0), wz(52.0));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  const mainRoadX = -56.0;

  return (
    <group>
      {/* Seamless Ground Plane fading cleanly into golden horizon haze */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]} material={mats.soilGround} receiveShadow>
        <planeGeometry args={[860, 860]} />
      </mesh>

      {/* 16'-0" Connecting North-South Faridpur Main Road (54 ft West) with realistic muted earth verge */}
      <mesh position={[wx(mainRoadX), 0.0, wz(22)]} material={mats.asphalt} receiveShadow>
        <boxGeometry args={[16.0, 0.24, 380]} />
      </mesh>
      {[-9.8, 9.8].map((dx, i) => (
        <mesh key={i} position={[wx(mainRoadX + dx), -0.02, wz(22)]} receiveShadow>
          <boxGeometry args={[3.6, 0.18, 380]} />
          <meshStandardMaterial color="#6e5645" roughness={0.94} />
        </mesh>
      ))}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[wx(mainRoadX), 0.135, wz(-90 + i * 14)]}>
          <planeGeometry args={[0.38, 5.8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>
      ))}

      {/* 8'-0" Brick-Paved North Access Lane ONLY (NO fake East side road — East is Neighboring Land per original maps!) */}
      <mesh position={[wx(mainRoadX + 8.0 + 82), 0.02, wz(-4.0)]} material={mats.laneBrick} receiveShadow>
        <boxGeometry args={[164, 0.24, 8.4]} />
      </mesh>
      {/* Weathered concrete lane curb along plot front */}
      <mesh position={[wx(12.2), 0.2, wz(-0.1)]} material={mats.concreteDark} receiveShadow>
        <boxGeometry args={[140, 0.3, 0.55]} />
      </mesh>

      {/* Authentic Faridpur Neighboring Land Boundary Walls along the 8' North Lane (ZERO fake East side road!) */}
      <mesh position={[wx(-11.5), 2.8, wz(-0.1)]} material={mats.neighborWall} receiveShadow>
        <boxGeometry args={[23.0, 5.6, 0.6]} />
      </mesh>
      <mesh position={[wx(36.0), 2.8, wz(-0.1)]} material={mats.neighborWall} receiveShadow>
        <boxGeometry args={[23.0, 5.6, 0.6]} />
      </mesh>

      {/* Subtle Low Neighboring Residential Homestead on East Neighboring Land (Matching Real Google Street View!) */}
      <group position={[wx(38.0), 0, wz(24.0)]}>
        <mesh position={[0, 5.5, 0]} material={mats.neighborWall} receiveShadow>
          <boxGeometry args={[18.0, 11.0, 26.0]} />
        </mesh>
        <mesh position={[0, 11.3, 0]} material={mats.concreteDark}>
          <boxGeometry args={[19.2, 0.7, 27.2]} />
        </mesh>
      </group>

      {/* Exact 3.01-Decimal Trapezoidal Plot Pad */}
      <mesh geometry={plotGeo} position={[0, 0.32, 0]} material={mats.basaltStep} receiveShadow />

      {/* Feathered Curved Coconut Palms framing Left & Right of the Residence (Clear of Neighbor Roof & Lounge Camera!) */}
      <CoconutPalm position={[wx(39.0), 0, wz(11.0)]} height={34} leanX={-2.5} leanZ={-1.2} rotY={0.4} mats={mats} />
      <CoconutPalm position={[wx(52.0), 0, wz(38.0)]} height={29} leanX={2.2} leanZ={1.5} rotY={1.7} mats={mats} />
      <CoconutPalm position={[wx(-12.5), 0, wz(20.0)]} height={29} leanX={-2.6} leanZ={0.8} rotY={2.5} mats={mats} />
      <CoconutPalm position={[wx(-15.5), 0, wz(46.0)]} height={27} leanX={-1.8} leanZ={2.2} rotY={4.1} mats={mats} />
      <CoconutPalm position={[wx(28.5), 0, wz(60.0)]} height={26} leanX={2.0} leanZ={2.0} rotY={0.9} mats={mats} />

      {/* Organic Leafy Faridpur Tropical Backdrop Trees (Clear of Neighbor Roof!) */}
      <OrganicFoliageTree position={[wx(54.0), 0, wz(16.0)]} height={24} mats={mats} />
      <OrganicFoliageTree position={[wx(50.0), 0, wz(48.0)]} height={26} mats={mats} />
      <OrganicFoliageTree position={[wx(-22.0), 0, wz(16.0)]} height={22} mats={mats} />
      <OrganicFoliageTree position={[wx(-28.0), 0, wz(40.0)]} height={25} mats={mats} />
      <OrganicFoliageTree position={[wx(-72.0), 0, wz(16.0)]} height={24} mats={mats} />
      <OrganicFoliageTree position={[wx(-70.0), 0, wz(46.0)]} height={22} mats={mats} />
      <OrganicFoliageTree position={[wx(12.0), 0, wz(76.0)]} height={26} mats={mats} />

      {/* Lush Low Tropical Foliage cleanly flanking the RIGHT-SIDE (West) Granite Walkway (0 shrubs inside carport!) */}
      <TropicalBorderCluster position={[wx(0.95), 0.35, wz(5.8)]} scale={0.58} mats={mats} />
      <TropicalBorderCluster position={[wx(3.95), 0.35, wz(11.5)]} scale={0.54} mats={mats} />
      <TropicalBorderCluster position={[wx(-3.2), 0.2, wz(4.5)]} scale={1.15} mats={mats} />
    </group>
  );
};
