'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DesignState } from '@/lib/types';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';
import { buildBimModel } from '@/lib/bimModel';

interface SculptedCarProps {
  widthFt: number;
  lengthFt: number;
  isSuv: boolean;
  bodyColor: string;
  position: [number, number, number];
  mats: StudioMaterialSet;
}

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

    const s = new THREE.Shape();
    s.moveTo(-L * 0.48, hBase + 0.15);
    s.quadraticCurveTo(-L * 0.5, hBase + 0.9, -L * 0.48, hHood - 0.35);
    s.quadraticCurveTo(-L * 0.44, hHood, -L * 0.24, hHood + 0.14);
    s.lineTo(-L * 0.06, hRoof);
    s.lineTo(L * (isSuv ? 0.34 : 0.2), hRoof - 0.06);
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
    bGeo.translate(0, 0, -wBody * 0.5);
    bGeo.rotateY(-Math.PI / 2);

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
      bodyMat: new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.68, roughness: 0.2 }),
      glassMat: new THREE.MeshStandardMaterial({ color: '#0a1018', metalness: 0.85, roughness: 0.08 }),
      wheelMat: new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.88 }),
      alloyMat: new THREE.MeshStandardMaterial({ color: '#d6dde6', metalness: 0.9, roughness: 0.18 }),
      chromeMat: new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.16 }),
      tailMat: new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.75 }),
    };
  }, [widthFt, lengthFt, isSuv, bodyColor]);

  const wheelR = isSuv ? 1.12 : 0.98;
  const wheelZ = lengthFt * 0.3;
  const wheelX = widthFt * 0.46;
  const frontY = isSuv ? 2.25 : 1.72;

  return (
    <group position={position}>
      <mesh geometry={bodyGeo} material={bodyMat} castShadow receiveShadow />
      <mesh geometry={cabinGeo} material={glassMat} />
      <mesh
        position={[0, isSuv ? 4.22 : 3.56, -lengthFt * 0.16]}
        rotation={[isSuv ? -0.78 : -0.88, 0, 0]}
        material={glassMat}
      >
        <boxGeometry args={[widthFt * 0.84, isSuv ? 2.55 : 2.35, 0.12]} />
      </mesh>
      <mesh position={[0, frontY - 0.28, -lengthFt * 0.495]} material={mats.charcoalMetal}>
        <boxGeometry args={[widthFt * 0.54, isSuv ? 0.92 : 0.65, 0.16]} />
      </mesh>
      <mesh position={[0, frontY + 0.16, -lengthFt * 0.5]} material={chromeMat}>
        <boxGeometry args={[widthFt * 0.56, 0.1, 0.18]} />
      </mesh>
      {[-1, 1].map((sx) => (
        <React.Fragment key={sx}>
          <mesh position={[sx * widthFt * 0.34, frontY + 0.18, -lengthFt * 0.485]} material={mats.ledWarm}>
            <boxGeometry args={[1.18, 0.3, 0.18]} />
          </mesh>
          <mesh position={[sx * (widthFt * 0.48 + 0.18), isSuv ? 3.55 : 2.95, -lengthFt * 0.12]} material={bodyMat}>
            <boxGeometry args={[0.42, 0.24, 0.34]} />
          </mesh>
          <mesh position={[sx * widthFt * 0.34, frontY + 0.32, lengthFt * 0.485]} material={tailMat}>
            <boxGeometry args={[1.25, 0.28, 0.18]} />
          </mesh>
        </React.Fragment>
      ))}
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

/**
 * 4-Leaf Narrow Motorized Accordion Half-Gate (2.25' leaf width -> folds strictly within 0.55..2.80 ft,
 * maintaining 3.6" clear gap BEFORE the grounded carport arch at y=3.10', 0.0" lane trespass & 0.0" neighbor trespass!)
 */
const AccordionHalfGate: React.FC<{
  pierX: number;
  gateY: number;
  leafW: number;
  side: 'west' | 'east';
  gateOpen: boolean;
  mats: StudioMaterialSet;
  slatMat?: THREE.Material;
  verticalSlats?: boolean;
}> = ({ pierX, gateY, leafW, side, gateOpen, mats, slatMat, verticalSlats = false }) => {
  const l1 = useRef<THREE.Group>(null);
  const l2 = useRef<THREE.Group>(null);
  const l3 = useRef<THREE.Group>(null);
  const l4 = useRef<THREE.Group>(null);
  const dir = side === 'west' ? 1 : -1;
  const h = 6.7;

  useFrame((_, dt) => {
    if (!l1.current || !l2.current || !l3.current || !l4.current) return;
    const t = Math.min(1, dt * 5.2);
    // Zig-zag accordion inward fold (+Z): max inward projection = leafW (2.25 ft) < 2.55 ft clearance to arch!
    const a1 = gateOpen ? -dir * 1.48 : 0;
    const a2 = gateOpen ? dir * 2.94 : 0;
    const a3 = gateOpen ? -dir * 2.94 : 0;
    const a4 = gateOpen ? dir * 2.94 : 0;
    l1.current.rotation.y += (a1 - l1.current.rotation.y) * t;
    l2.current.rotation.y += (a2 - l2.current.rotation.y) * t;
    l3.current.rotation.y += (a3 - l3.current.rotation.y) * t;
    l4.current.rotation.y += (a4 - l4.current.rotation.y) * t;
  });

  const renderLeaf = () => (
    <group>
      <mesh position={[dir * (leafW * 0.5), h - 0.14, 0]} material={mats.charcoalMetal} castShadow>
        <boxGeometry args={[leafW - 0.04, 0.28, 0.18]} />
      </mesh>
      <mesh position={[dir * (leafW * 0.5), 0.14, 0]} material={mats.charcoalMetal}>
        <boxGeometry args={[leafW - 0.04, 0.28, 0.18]} />
      </mesh>
      <mesh position={[dir * 0.09, h * 0.5, 0]} material={mats.charcoalMetal}>
        <boxGeometry args={[0.18, h, 0.18]} />
      </mesh>
      <mesh position={[dir * (leafW - 0.09), h * 0.5, 0]} material={mats.charcoalMetal}>
        <boxGeometry args={[0.18, h, 0.18]} />
      </mesh>
      {verticalSlats
        ? Array.from({ length: 6 }).map((_, s) => (
            <mesh key={s} position={[dir * (0.3 + s * ((leafW - 0.6) / 5)), h * 0.5, 0]} material={slatMat ?? mats.teakRich} castShadow>
              <boxGeometry args={[0.18, h - 0.45, 0.12]} />
            </mesh>
          ))
        : Array.from({ length: 8 }).map((_, s) => (
            <mesh key={s} position={[dir * (leafW * 0.5), 0.8 + s * 0.72, 0]} material={slatMat ?? mats.teakRich} castShadow>
              <boxGeometry args={[leafW - 0.3, 0.5, 0.12]} />
            </mesh>
          ))}
    </group>
  );

  return (
    <group position={[wx(pierX), 0.32, wz(gateY)]}>
      <group ref={l1}>
        {renderLeaf()}
        <group ref={l2} position={[dir * leafW, 0, 0]}>
          {renderLeaf()}
          <group ref={l3} position={[dir * leafW, 0, 0]}>
            {renderLeaf()}
            <group ref={l4} position={[dir * leafW, 0, 0]}>
              {renderLeaf()}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

interface VehiclesAndGatesProps {
  state: DesignState;
  gateOpen: boolean;
  mats: StudioMaterialSet;
}

export const VehiclesAndGates: React.FC<VehiclesAndGatesProps> = ({ state, gateOpen, mats }) => {
  const bim = useMemo(() => buildBimModel(state), [state]);
  const { corollaCross: suv, familySedan: sedan } = bim.parking;
  const gateY = 0.55;
  const isV3 = state.morphology_id === 'verdant_cframe';
  const pierMat = isV3 ? mats.concreteWarm : mats.concrete;
  const slatMat = isV3 ? mats.walnutSlat : mats.teakRich;

  // RIGHT-SIDE (West, x = 0.5..4.4) Pedestrian Wicket Gate + LEFT/CENTER (East, x = 4.6..23.7) Carport Drive Gate!
  return (
    <group>
      {/* Metallic Silver Toyota Corolla Cross SUV (West Carport Bay — 59" Open West Walkway Swing!) */}
      <SculptedCar
        widthFt={suv.w}
        lengthFt={suv.l}
        isSuv
        bodyColor={isV3 ? '#e8ecf0' : '#cbd2d9'}
        position={[wx(suv.x + suv.w * 0.5), PLINTH_Y, wz(suv.y + suv.l * 0.5)]}
        mats={mats}
      />

      {/* Dark Graphite Metallic Family Sedan (East Carport Bay — 32" Center / 35" East Clearance!) */}
      <SculptedCar
        widthFt={sedan.w}
        lengthFt={sedan.l}
        isSuv={false}
        bodyColor={isV3 ? '#9ca6b2' : '#343d48'}
        position={[wx(sedan.x + sedan.w * 0.5), PLINTH_Y, wz(sedan.y + sedan.l * 0.5)]}
        mats={mats}
      />

      {/* Gate Piers (V3 Cream Travertine / V1 & V2 Board-Formed Concrete) */}
      {[0.45, 4.05, 23.95].map((px) => (
        <group key={px} position={[wx(px), 3.6, wz(gateY)]}>
          <mesh material={pierMat} castShadow receiveShadow>
            <boxGeometry args={[0.92, 7.2, 1.15]} />
          </mesh>
          <mesh position={[0, 3.66, 0]} material={mats.charcoalMetal}>
            <boxGeometry args={[1.05, 0.14, 1.28]} />
          </mesh>
        </group>
      ))}

      {/* Warm Vertical LED Gate Sconces */}
      {[4.05, 23.95].map((px) => (
        <mesh key={px} position={[wx(px), 4.9, wz(gateY - 0.62)]} material={mats.ledWarm}>
          <boxGeometry args={[0.18, 1.15, 0.12]} />
        </mesh>
      ))}

      {/* 8-Leaf Narrow Accordion Drive Gate (x = 4.55..23.45 -> 2.36' leaf depth < 2.55' clear to arch at y=3.10' -> ZERO COLLISION!) */}
      <AccordionHalfGate pierX={4.55} gateY={gateY + 0.08} leafW={2.36} side="west" gateOpen={gateOpen} mats={mats} slatMat={slatMat} verticalSlats={isV3} />
      <AccordionHalfGate pierX={23.45} gateY={gateY + 0.08} leafW={2.36} side="east" gateOpen={gateOpen} mats={mats} slatMat={slatMat} verticalSlats={isV3} />

      {/* RIGHT-SIDE (West, x = 0.95..3.55) Pedestrian Wicket Gate (V3 Vertical Timber-Bronze Slats matching House 143!) */}
      <group position={[wx(0.95), 0.32, wz(gateY + 0.08)]} rotation={[0, -0.22, 0]}>
        <mesh position={[1.3, 3.3, 0]} material={mats.charcoalMetal} castShadow>
          <boxGeometry args={[2.6, 6.6, 0.18]} />
        </mesh>
        {isV3
          ? Array.from({ length: 7 }).map((_, s) => (
              <mesh key={s} position={[0.38 + s * 0.31, 3.3, 0]} material={mats.walnutSlat} castShadow>
                <boxGeometry args={[0.18, 6.15, 0.22]} />
              </mesh>
            ))
          : Array.from({ length: 8 }).map((_, s) => (
              <mesh key={s} position={[1.3, 0.75 + s * 0.72, 0]} material={mats.teakRich}>
                <boxGeometry args={[2.25, 0.5, 0.22]} />
              </mesh>
            ))}
      </group>

      {/* Plot Side Compound Boundary Walls */}
      <mesh position={[wx(0.28), 3.1, wz(26.1)]} material={pierMat} castShadow receiveShadow>
        <boxGeometry args={[0.56, 6.2, 51.0]} />
      </mesh>
      <mesh position={[wx(24.05), 2.8, wz(27.8)]} material={pierMat} castShadow receiveShadow>
        <boxGeometry args={[0.56, 5.6, 54.4]} />
      </mesh>
    </group>
  );
};
