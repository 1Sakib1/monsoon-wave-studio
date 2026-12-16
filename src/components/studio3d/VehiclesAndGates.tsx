'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';

interface SculptedCarProps {
  widthFt: number;
  lengthFt: number;
  isSuv: boolean;
  bodyColor: string;
  position: [number, number, number];
  mats: StudioMaterialSet;
}

/**
 * Contoured Architectural 3D Vehicle (Toyota Corolla Cross SUV / Family Sedan)
 * Extruded real curved side profile + raked windshield + metallic clearcoat paint + LED DRLs + alloy wheels.
 */
const SculptedCar: React.FC<SculptedCarProps> = ({
  widthFt,
  lengthFt,
  isSuv,
  bodyColor,
  position,
  mats,
}) => {
  const { bodyGeo, cabinGeo, bodyMat, glassMat, wheelMat, alloyMat, chromeMat, tailMat } = useMemo(() => {
    const L = lengthFt;
    const hBase = isSuv ? 0.72 : 0.48;
    const hHood = isSuv ? 3.15 : 2.52;
    const hRoof = isSuv ? 5.25 : 4.48;
    const hRear = isSuv ? 3.45 : 2.78;

    // Side profile in 2D: X runs from front bumper (-L/2) to rear bumper (+L/2), Y is height
    const s = new THREE.Shape();
    s.moveTo(-L * 0.48, hBase + 0.15);
    s.quadraticCurveTo(-L * 0.5, hBase + 0.9, -L * 0.48, hHood - 0.35);
    s.quadraticCurveTo(-L * 0.44, hHood, -L * 0.24, hHood + 0.14);
    // Raked A-pillar to sleek roofline
    s.lineTo(-L * 0.06, hRoof);
    s.lineTo(L * (isSuv ? 0.34 : 0.2), hRoof - 0.06);
    // Rear hatch (SUV) or curved trunk deck (Sedan)
    if (isSuv) {
      s.quadraticCurveTo(L * 0.45, hRoof - 0.3, L * 0.48, hRear);
      s.lineTo(L * 0.49, hBase + 0.3);
    } else {
      s.lineTo(L * 0.35, hRear + 0.15);
      s.quadraticCurveTo(L * 0.47, hRear, L * 0.49, hRear - 0.55);
      s.lineTo(L * 0.49, hBase + 0.2);
    }
    s.lineTo(-L * 0.48, hBase + 0.15);
    s.closePath();

    const wBody = widthFt * 0.88;
    const bGeo = new THREE.ExtrudeGeometry(s, {
      depth: wBody,
      bevelEnabled: true,
      bevelThickness: widthFt * 0.06,
      bevelSize: 0.14,
      bevelSegments: 3,
      curveSegments: 16,
    });
    // Center width along Z then rotate so car front faces -Z (North lane!)
    bGeo.translate(0, 0, -wBody * 0.5);
    bGeo.rotateY(-Math.PI / 2);

    // Tinted greenhouse cabin band protruding cleanly past body chamfer so dark windshield & side glass gleam!
    const cg = new THREE.Shape();
    cg.moveTo(-L * 0.275, hHood + 0.08);
    cg.lineTo(-L * 0.085, hRoof - 0.14);
    cg.lineTo(L * (isSuv ? 0.35 : 0.22), hRoof - 0.16);
    cg.lineTo(L * (isSuv ? 0.48 : 0.37), hRear + 0.08);
    cg.closePath();
    const wCab = widthFt * 0.94;
    const cGeo = new THREE.ExtrudeGeometry(cg, {
      depth: wCab,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    cGeo.translate(0, 0, -wCab * 0.5);
    cGeo.rotateY(-Math.PI / 2);

    return {
      bodyGeo: bGeo,
      cabinGeo: cGeo,
      bodyMat: new THREE.MeshStandardMaterial({
        color: bodyColor,
        metalness: 0.68,
        roughness: 0.2,
      }),
      glassMat: new THREE.MeshStandardMaterial({
        color: '#0a1018',
        metalness: 0.85,
        roughness: 0.08,
      }),
      wheelMat: new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.88 }),
      alloyMat: new THREE.MeshStandardMaterial({ color: '#d6dde6', metalness: 0.9, roughness: 0.18 }),
      chromeMat: new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.16 }),
      tailMat: new THREE.MeshStandardMaterial({
        color: '#dc2626',
        emissive: '#991b1b',
        emissiveIntensity: 0.75,
      }),
    };
  }, [widthFt, lengthFt, isSuv, bodyColor]);

  const wheelR = isSuv ? 1.12 : 0.98;
  const wheelZ = lengthFt * 0.3;
  const wheelX = widthFt * 0.46;
  const frontY = isSuv ? 2.25 : 1.72;

  return (
    <group position={position}>
      {/* Sculpted Main Chassis */}
      <mesh geometry={bodyGeo} material={bodyMat} castShadow receiveShadow />
      {/* Dark Tinted Greenhouse Glass + Explicit Raked Front Windshield Panel (Facing -Z North Street!) */}
      <mesh geometry={cabinGeo} material={glassMat} />
      <mesh
        position={[0, isSuv ? 4.22 : 3.56, -lengthFt * 0.16]}
        rotation={[isSuv ? -0.78 : -0.88, 0, 0]}
        material={glassMat}
      >
        <boxGeometry args={[widthFt * 0.84, isSuv ? 2.55 : 2.35, 0.12]} />
      </mesh>

      {/* Front Grille + Chrome Accent + Glowing LED DRL Headlights (Facing -Z North Street!) */}
      <mesh position={[0, frontY - 0.28, -lengthFt * 0.495]} material={mats.charcoalMetal}>
        <boxGeometry args={[widthFt * 0.54, isSuv ? 0.92 : 0.65, 0.16]} />
      </mesh>
      <mesh position={[0, frontY + 0.16, -lengthFt * 0.5]} material={chromeMat}>
        <boxGeometry args={[widthFt * 0.56, 0.1, 0.18]} />
      </mesh>
      {[-1, 1].map((sx) => (
        <React.Fragment key={sx}>
          {/* Sculpted Front Headlight + LED DRL */}
          <mesh position={[sx * widthFt * 0.34, frontY + 0.18, -lengthFt * 0.485]} material={mats.ledWarm}>
            <boxGeometry args={[1.18, 0.3, 0.18]} />
          </mesh>
          {/* Side Wing Mirror */}
          <mesh position={[sx * (widthFt * 0.48 + 0.18), isSuv ? 3.55 : 2.95, -lengthFt * 0.12]} material={bodyMat}>
            <boxGeometry args={[0.42, 0.24, 0.34]} />
          </mesh>
          {/* Rear Tail Light */}
          <mesh position={[sx * widthFt * 0.34, frontY + 0.32, lengthFt * 0.485]} material={tailMat}>
            <boxGeometry args={[1.25, 0.28, 0.18]} />
          </mesh>
        </React.Fragment>
      ))}

      {/* 4 Alloy Wheels with Tire Profiles */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <group key={`${sx}-${sz}`} position={[sx * wheelX, wheelR, sz * wheelZ]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={wheelMat} castShadow>
              <cylinderGeometry args={[wheelR, wheelR, 0.72, 24]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={alloyMat}>
              <cylinderGeometry args={[wheelR * 0.62, wheelR * 0.62, 0.76, 14]} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
};

interface VehiclesAndGatesProps {
  parkingLayout: {
    corolla_cross: { x: number; y: number; w: number; l: number };
    family_sedan: { x: number; y: number; w: number; l: number };
  };
  gateOpen: boolean;
  mats: StudioMaterialSet;
}

/** Animated 2-leaf inward-folding bi-fold half-gate (0.0 ft trespass into 8' lane!) */
const BiFoldHalfGate: React.FC<{
  pierX: number;
  gateY: number;
  leafW: number;
  side: 'west' | 'east';
  gateOpen: boolean;
  mats: StudioMaterialSet;
}> = ({ pierX, gateY, leafW, side, gateOpen, mats }) => {
  const leaf1Ref = useRef<THREE.Group>(null);
  const leaf2Ref = useRef<THREE.Group>(null);
  const dir = side === 'west' ? 1 : -1;
  const h = 6.7;

  useFrame((_, dt) => {
    if (!leaf1Ref.current || !leaf2Ref.current) return;
    const t = Math.min(1, dt * 5.2);
    const target1 = gateOpen ? -dir * 1.46 : 0;
    const target2 = gateOpen ? dir * 2.86 : 0;
    leaf1Ref.current.rotation.y += (target1 - leaf1Ref.current.rotation.y) * t;
    leaf2Ref.current.rotation.y += (target2 - leaf2Ref.current.rotation.y) * t;
  });

  const renderLeaf = () => (
    <group>
      <mesh position={[dir * (leafW * 0.5), h - 0.16, 0]} material={mats.charcoalMetal} castShadow>
        <boxGeometry args={[leafW - 0.06, 0.32, 0.22]} />
      </mesh>
      <mesh position={[dir * (leafW * 0.5), 0.16, 0]} material={mats.charcoalMetal}>
        <boxGeometry args={[leafW - 0.06, 0.32, 0.22]} />
      </mesh>
      <mesh position={[dir * 0.11, h * 0.5, 0]} material={mats.charcoalMetal}>
        <boxGeometry args={[0.22, h, 0.22]} />
      </mesh>
      <mesh position={[dir * (leafW - 0.11), h * 0.5, 0]} material={mats.charcoalMetal}>
        <boxGeometry args={[0.22, h, 0.22]} />
      </mesh>
      {Array.from({ length: 8 }).map((_, s) => (
        <mesh key={s} position={[dir * (leafW * 0.5), 0.8 + s * 0.72, 0]} material={mats.teakRich} castShadow>
          <boxGeometry args={[leafW - 0.42, 0.52, 0.14]} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group position={[wx(pierX), 0.35, wz(gateY)]}>
      <group ref={leaf1Ref}>
        {renderLeaf()}
        <group ref={leaf2Ref} position={[dir * leafW, 0, 0]}>
          {renderLeaf()}
        </group>
      </group>
    </group>
  );
};

export const VehiclesAndGates: React.FC<VehiclesAndGatesProps> = ({ parkingLayout, gateOpen, mats }) => {
  const { corolla_cross: suv, family_sedan: sedan } = parkingLayout;
  const gateY = 0.55;

  return (
    <group>
      {/* Metallic Silver Toyota Corolla Cross SUV (West/Right Carport Bay) */}
      <SculptedCar
        widthFt={suv.w}
        lengthFt={suv.l}
        isSuv
        bodyColor="#cbd2d9"
        position={[wx(suv.x + suv.w * 0.5), PLINTH_Y, wz(suv.y + suv.l * 0.5)]}
        mats={mats}
      />

      {/* Dark Graphite Metallic Family Sedan (East/Left Carport Bay — 64" Open East Door Swing!) */}
      <SculptedCar
        widthFt={sedan.w}
        lengthFt={sedan.l}
        isSuv={false}
        bodyColor="#343d48"
        position={[wx(sedan.x + sedan.w * 0.5), PLINTH_Y, wz(sedan.y + sedan.l * 0.5)]}
        mats={mats}
      />

      {/* Board-Formed Concrete Boundary Piers + Clean Open 4-Leaf Inward Bi-Fold Gates (Zero Overhead Bar!) */}
      {[0.65, 19.65, 23.75].map((px) => (
        <group key={px} position={[wx(px), 3.6, wz(gateY)]}>
          <mesh material={mats.concrete} castShadow receiveShadow>
            <boxGeometry args={[1.15, 7.2, 1.35]} />
          </mesh>
          <mesh position={[0, 3.66, 0]} material={mats.charcoalMetal}>
            <boxGeometry args={[1.28, 0.14, 1.48]} />
          </mesh>
        </group>
      ))}

      {/* Warm Architectural Vertical LED Sconce on Main Gate Pier */}
      <mesh position={[wx(19.65), 4.9, wz(gateY - 0.72)]} material={mats.ledWarm}>
        <boxGeometry args={[0.18, 1.15, 0.12]} />
      </mesh>
      <mesh position={[wx(0.65), 4.9, wz(gateY - 0.72)]} material={mats.ledWarm}>
        <boxGeometry args={[0.18, 1.15, 0.12]} />
      </mesh>

      {/* Inward-Folding Burma-Teak Bi-Fold Drive Gates */}
      <BiFoldHalfGate pierX={1.24} gateY={gateY + 0.12} leafW={4.42} side="west" gateOpen={gateOpen} mats={mats} />
      <BiFoldHalfGate pierX={19.06} gateY={gateY + 0.12} leafW={4.42} side="east" gateOpen={gateOpen} mats={mats} />

      {/* East Pedestrian Wicket Gate (Folded slightly ajar onto stepping-stone garden) */}
      <group position={[wx(23.18), 0.35, wz(gateY + 0.1)]} rotation={[0, 0.18, 0]}>
        <mesh position={[-1.45, 3.3, 0]} material={mats.charcoalMetal} castShadow>
          <boxGeometry args={[2.9, 6.6, 0.2]} />
        </mesh>
        {Array.from({ length: 8 }).map((_, s) => (
          <mesh key={s} position={[-1.45, 0.75 + s * 0.72, 0]} material={mats.teakRich}>
            <boxGeometry args={[2.55, 0.5, 0.24]} />
          </mesh>
        ))}
      </group>

      {/* Plot Side Compound Boundary Walls */}
      <mesh position={[wx(0.28), 3.1, wz(26.1)]} material={mats.concrete} castShadow receiveShadow>
        <boxGeometry args={[0.56, 6.2, 51.0]} />
      </mesh>
      <mesh position={[wx(24.05), 2.8, wz(27.8)]} material={mats.concrete} castShadow receiveShadow>
        <boxGeometry args={[0.56, 5.6, 54.4]} />
      </mesh>
    </group>
  );
};
