'use client';

import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { DesignState, FloorSlice } from '@/lib/types';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';

interface FacadeP1Props {
  state: DesignState;
  mats: StudioMaterialSet;
  slice: FloorSlice;
  cutaway: boolean;
  xray: boolean;
}

/** Evaluates P1's exact S-curve terracotta brick ribbon horizontal bounds [rightFrac, leftFrac] in [0..1]
 *  Remember looking from North street: frac 0.0 = FAR RIGHT (West), frac 1.0 = FAR LEFT (East)! */
function evalP1RibbonFracs(elev: number, e1F: number, eRF: number): [number, number] {
  // 1. RIGHT/WEST EDGE: flat horizontal across full West carport arch (e1F -> e1F+3.6), then sweeps up-left!
  let rightFrac = 0.0;
  if (elev <= e1F + 3.55) {
    rightFrac = 0.0;
  } else if (elev < e1F + 7.2) {
    const t = (elev - (e1F + 3.55)) / 3.65;
    rightFrac = 0.34 * (1 - Math.pow(1 - t, 2.35));
  } else if (elev < eRF + 0.15) {
    const s = (elev - (e1F + 7.2)) / (eRF + 0.15 - (e1F + 7.2));
    const ss = s * s * (3 - 2 * s);
    rightFrac = 0.34 + 0.17 * ss;
  } else {
    rightFrac = 0.51;
  }

  // 2. LEFT/EAST EDGE: rises smoothly from carport left leg (~0.51), hugs the 1F & 2F concrete arches, flares smoothly to 1.0 at 3F crest!
  let leftFrac = 0.51;
  if (elev < eRF - 3.3) {
    const s2 = Math.max(0, (elev - e1F) / (eRF - 3.3 - e1F));
    const ss2 = s2 * s2 * (3 - 2 * s2);
    leftFrac = 0.51 + 0.19 * ss2;
  } else if (elev < eRF + 0.3) {
    const tt = (elev - (eRF - 3.3)) / 3.6;
    leftFrac = 0.70 + 0.30 * Math.pow(tt, 0.72);
  } else {
    leftFrac = 1.0;
  }

  return [rightFrac, leftFrac];
}

/** Organic extruded smooth curved concrete balcony bowl with clear glass rail & cascading ferns */
const OrganicCurvedBalcony: React.FC<{
  poly: [number, number][];
  outerLip: [number, number][];
  elev: number;
  mats: StudioMaterialSet;
  withFerns?: boolean;
}> = ({ poly, outerLip, elev, mats, withFerns = true }) => {
  const { slabGeo, glassGeo, railGeo, fernTransforms } = useMemo(() => {
    const shape = new THREE.Shape();
    poly.forEach(([x, y], i) => {
      if (i === 0) shape.moveTo(wx(x), -wz(y));
      else shape.lineTo(wx(x), -wz(y));
    });
    shape.closePath();

    const sGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.96,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 28,
    });
    sGeo.rotateX(-Math.PI / 2);

    // Smooth spline along outer lip for frameless glass balustrade & slim bronze handrail
    const rawPts = outerLip.map(([x, y]) => new THREE.Vector3(wx(x), 0, wz(y)));
    const curve = new THREE.CatmullRomCurve3(rawPts, false, 'catmullrom', 0.35);
    const sampled = curve.getPoints(36);

    // Build vertical glass ribbon mesh along the smooth curve
    const railH = 3.15;
    const positions: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i < sampled.length; i++) {
      const p = sampled[i];
      positions.push(p.x, 0.96, p.z);
      positions.push(p.x, 0.96 + railH, p.z);
      if (i < sampled.length - 1) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    gGeo.setIndex(indices);
    gGeo.computeVertexNormals();

    const topPts = sampled.map((p) => new THREE.Vector3(p.x, 0.96 + railH, p.z));
    const rGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topPts), 40, 0.065, 8, false);

    // Cascading trailing fern clusters along outer edge
    const ferns: { pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number]; shade: number }[] = [];
    if (withFerns) {
      for (let i = 1; i < sampled.length - 1; i += 2) {
        const p = sampled[i];
        const t = i / sampled.length;
        ferns.push({
          pos: [p.x, 1.02 + Math.sin(t * 24) * 0.22, p.z],
          rot: [0.35, t * 18, (i % 2 === 0 ? 1 : -1) * 0.28],
          scale: [0.85 + (i % 3) * 0.25, 0.9 + (i % 2) * 0.45, 0.78],
          shade: i % 3,
        });
        if (i % 4 === 1) {
          // Trailing hanging vine sprig below slab lip
          ferns.push({
            pos: [p.x, 0.35, p.z],
            rot: [0.15, t * 11, 0.1],
            scale: [0.55, 1.45, 0.45],
            shade: (i + 1) % 3,
          });
        }
      }
    }

    return { slabGeo: sGeo, glassGeo: gGeo, railGeo: rGeo, fernTransforms: ferns };
  }, [poly, outerLip, withFerns]);

  const fernMats = [mats.foliageDark, mats.foliageMid, mats.foliageBright];

  return (
    <group position={[0, elev, 0]}>
      <mesh geometry={slabGeo} material={mats.concreteWarm} castShadow receiveShadow />
      <mesh geometry={glassGeo} material={mats.railingGlass} />
      <mesh geometry={railGeo} material={mats.bronzeMetal} />
      {fernTransforms.map((f, idx) => (
        <group key={idx} position={f.pos} rotation={[0, f.rot[1], 0]}>
          <mesh rotation={[0.42, 0, 0.18]} scale={[0.55, 0.06, 1.35]} material={fernMats[f.shade]}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
          <mesh rotation={[0.22, 0.85, -0.22]} scale={[0.48, 0.06, 1.2]} material={fernMats[(f.shade + 1) % 3]}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
          <mesh position={[0, -0.32, 0]} rotation={[1.05, 0.3, 0]} scale={[0.38, 0.05, 1.25]} material={fernMats[(f.shade + 2) % 3]}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const FacadeP1: React.FC<FacadeP1Props> = ({ state, mats, slice, cutaway, xray }) => {
  const env = state.geometry.envelope;
  const cad = state.geometry.cad;
  const sh = env.story_heights_ft ?? { gf: 11.0, f1: 12.0, f2: 11.5, roof_pavilion: 11.0, oht_tower: 9.5 };
  const xW = env.x_west_ft;
  const xE = env.x_east_ft;
  const xSp = env.x_spine_ft;
  const walkX = env.walkway_x_ft ?? 19.67;
  const yA = env.y_north_grid_a_ft;
  const yC = env.y_grid_c_ft;
  const yD = env.y_grid_d_ft;
  const yE = env.y_south_grid_e_ft;
  const midX = (xW + xE) * 0.5;
  const coreW = env.width_ft;

  const eGF = PLINTH_Y;
  const e1F = eGF + sh.gf;       // +14'-0"
  const e2F = e1F + sh.f1;       // +26'-0"
  const eRF = e2F + sh.f2;       // +37'-6"
  const wallHRF = sh.roof_pavilion - 0.9;

  const yFront = yA - 3.6;
  const balcDepth = yA - yFront;
  const xWestEdge = (env.carport_west_inner_ft ?? 1.67) - 1.15;
  const xEastEdge = xE + 0.35;
  const fullW = xEastEdge - xWestEdge;

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // --- 1. TWIN-LEGGED MONOLITHIC CURVED CONCRETE CARPORT U-ARCH (Smooth 48-seg Extrude!) ---
  const { carportFrontGeo, carportRearGeo, carportW, carportX0, carportTotalDepth } = useMemo(() => {
    const x0 = xWestEdge;
    const x1 = Math.min(xE - 2.6, walkX + 0.15);
    const w = x1 - x0;
    const h = sh.gf + 0.12;
    const totalD = yC - yFront;
    const portalD = 4.65;
    const rearD = Math.max(4.0, totalD - portalD);
    const rOut = 4.25;
    const wallT = 1.25;
    const roofT = 1.28;
    const rIn = 3.15;

    const frontS = new THREE.Shape();
    frontS.moveTo(0, 0);
    frontS.lineTo(0, h - rOut);
    frontS.quadraticCurveTo(0, h, rOut, h);
    frontS.lineTo(w - rOut, h);
    frontS.quadraticCurveTo(w, h, w, h - rOut);
    frontS.lineTo(w, 0);
    frontS.lineTo(w - wallT - 0.55, 0);
    frontS.lineTo(w - wallT, h - roofT - rIn);
    frontS.quadraticCurveTo(w - wallT, h - roofT, w - wallT - rIn, h - roofT);
    frontS.lineTo(wallT + rIn, h - roofT);
    frontS.quadraticCurveTo(wallT, h - roofT, wallT, h - roofT - rIn);
    frontS.lineTo(wallT + 0.55, 0);
    frontS.closePath();

    const fGeo = new THREE.ExtrudeGeometry(frontS, {
      depth: portalD,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 48,
    });

    // Rear vault: 100% OPEN on East side behind y = yFront + 4.65 so RHD Sedan gets 64" free swing!
    const rearS = new THREE.Shape();
    rearS.moveTo(0, 0);
    rearS.lineTo(0, h - rOut);
    rearS.quadraticCurveTo(0, h, rOut, h);
    rearS.lineTo(w, h);
    rearS.lineTo(w, h - roofT);
    rearS.lineTo(wallT + rIn, h - roofT);
    rearS.quadraticCurveTo(wallT, h - roofT, wallT, h - roofT - rIn);
    rearS.lineTo(wallT + 0.55, 0);
    rearS.closePath();

    const rGeo = new THREE.ExtrudeGeometry(rearS, {
      depth: rearD,
      bevelEnabled: false,
      curveSegments: 48,
    });

    return { carportFrontGeo: fGeo, carportRearGeo: rGeo, carportW: w, carportX0: x0, carportTotalDepth: totalD };
  }, [xWestEdge, xE, walkX, sh.gf, yC, yFront]);

  // --- 2. CONTINUOUS PARAMETRIC S-CURVE TERRACOTTA BRICK JALI RIBBON (InstancedMesh + Smooth Border Spine!) ---
  const brickMeshRef = useRef<THREE.InstancedMesh>(null);
  const { brickMatrices, brickColors, borderTubeLeft, borderTubeRight } = useMemo(() => {
    const elevStart = e1F + 0.08;
    const elevEnd = eRF + 4.1;
    const courses = 84;
    const courseH = (elevEnd - elevStart) / courses;

    const matsList: THREE.Matrix4[] = [];
    const colsList: THREE.Color[] = [];
    const palette = [
      new THREE.Color('#e27a52'),
      new THREE.Color('#cf643c'),
      new THREE.Color('#be5430'),
      new THREE.Color('#ea885f'),
    ];
    const dummy = new THREE.Object3D();

    const ptsLeft: THREE.Vector3[] = [];
    const ptsRight: THREE.Vector3[] = [];

    for (let i = 0; i < courses; i++) {
      const cy = elevStart + (i + 0.5) * courseH;
      const [rf, lf] = evalP1RibbonFracs(cy, e1F, eRF);
      const x0 = xWestEdge + rf * fullW;
      const x1 = xWestEdge + lf * fullW;
      if (i % 2 === 0 || i === courses - 1) {
        ptsRight.push(new THREE.Vector3(wx(x0), cy, wz(yFront - 0.14)));
        ptsLeft.push(new THREE.Vector3(wx(x1), cy, wz(yFront - 0.14)));
      }
      const spanW = x1 - x0;
      if (spanW < 0.8) continue;

      const pitch = 0.86;
      const nBricks = Math.max(2, Math.floor(spanW / pitch));
      const actualPitch = spanW / nBricks;
      const stagger = (i % 2) * (actualPitch * 0.48);
      const solidW = actualPitch * 0.72; // 28% open perforated terracotta breathing voids!

      for (let b = 0; b < nBricks; b++) {
        const bx0 = x0 + b * actualPitch + (b === 0 ? 0 : stagger * 0.45);
        const bx1 = Math.min(x1, bx0 + solidW);
        const bw = bx1 - bx0;
        if (bw < 0.15) continue;
        dummy.position.set(wx((bx0 + bx1) * 0.5), cy, wz(yFront - 0.14));
        dummy.scale.set(bw, courseH * 0.82, 0.76);
        dummy.updateMatrix();
        matsList.push(dummy.matrix.clone());
        colsList.push(palette[(i * 7 + b * 3) % palette.length]);
      }
    }

    // Smooth continuous architectural trim coping tracing BOTH outer & inner S-curve borders (zero jagged stair-step silhouette!)
    const tubeL = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsLeft), 96, 0.24, 10, false);
    const tubeR = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsRight), 96, 0.24, 10, false);

    return { brickMatrices: matsList, brickColors: colsList, borderTubeLeft: tubeL, borderTubeRight: tubeR };
  }, [e1F, eRF, xWestEdge, fullW, yFront]);

  useLayoutEffect(() => {
    const mesh = brickMeshRef.current;
    if (!mesh) return;
    for (let i = 0; i < brickMatrices.length; i++) {
      mesh.setMatrixAt(i, brickMatrices[i]);
      mesh.setColorAt(i, brickColors[i]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [brickMatrices, brickColors, cutaway, slice, xray]);

  // --- 3. CONCAVE BOARD-FORMED CONCRETE ARCHED EAST PORTALS (1F & 2F — EXACT P1 SIGNATURE!) ---
  const eastPortals = useMemo(() => {
    const configs: [number, number, number][] = [
      [e1F, e2F, xWestEdge + fullW * 0.52],
      [e2F, eRF, xWestEdge + fullW * 0.61],
    ];
    return configs.map(([fBot, fTop, xStart]) => {
      const fH = fTop - fBot;
      const bayW = xEastEdge - xStart;
      const archR = Math.min(5.0, bayW * 0.58);

      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(0, fH);
      s.lineTo(bayW, fH);
      s.lineTo(bayW, fH - 1.1);
      s.lineTo(archR + 1.0, fH - 1.1);
      s.quadraticCurveTo(1.0, fH - 1.1, 1.0, fH - 1.1 - archR);
      s.lineTo(1.0, 0);
      s.closePath();

      const geo = new THREE.ExtrudeGeometry(s, {
        depth: balcDepth + 0.12,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 3,
        curveSegments: 36,
      });

      return { fBot, fTop, fH, xStart, bayW, geo };
    });
  }, [e1F, e2F, eRF, xWestEdge, xEastEdge, fullW, balcDepth]);

  // --- 4. 3F RIGHT (WEST) PROJECTING SMOOTH CURVED CONCRETE CRESCENT TERRACE ---
  const f3CrescentPoly: [number, number][] = useMemo(
    () => [
      [xW, yA + 0.4],
      [xW - 0.35, yA - 2.3],
      [xW + 1.4, yA - 4.35],
      [xW + 5.6, yA - 4.6],
      [xW + 9.4, yA - 4.15],
      [xW + 11.4, yA - 2.6],
      [xW + 11.8, yA],
      [xW, yA],
    ],
    [xW, yA]
  );

  const westWingW = fullW * 0.48;
  const canopyY = eRF + wallHRF + 1.05;
  const canopyW = coreW + 2.8;
  const canopyD = yD - yA + 5.4;
  const canopyZ = (yA - 3.7 + yD + 1.7) * 0.5;

  const seBalcPts: [number, number][] = cad?.curved_balconies.se_rear.poly ?? [
    [xW + 0.8, yE],
    [xE - 0.4, yE],
    [xE + 0.4, yE + 3.2],
    [midX, yE + 4.2],
    [xW + 0.8, yE + 2.4],
  ];
  const seOuterLip: [number, number][] = cad?.curved_balconies.se_rear.outer_arc ?? [
    [xE - 0.4, yE],
    [midX, yE + 4.2],
    [xW + 0.8, yE],
  ];

  // Low-profile 2-row 20° True-South solar array geometry parameters
  const wingW = canopyW - 2.2;
  const pvW = (wingW - 1.6) / 6 - 0.24;

  // Concealed rear-core 4,500L OHT parameters
  const ohtW = xE - xSp - 0.6;
  const ohtL = 8.2;
  const ohtH = 3.8;
  const ohtX = xSp + ohtW * 0.5 + 0.2;
  const ohtY = yC + 3.2;

  if (xray) return null;

  return (
    <group>
      {/* 1. GROUND FLOOR: P1 TWIN-LEGGED MONOLITHIC CURVED CONCRETE CARPORT U-ARCH! */}
      <group>
        <mesh
          geometry={carportFrontGeo}
          material={mats.concrete}
          position={[wx(carportX0), eGF, wz(yFront)]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={carportRearGeo}
          material={mats.concrete}
          position={[wx(carportX0), eGF, wz(yFront + 4.65)]}
          castShadow
          receiveShadow
        />
        {/* Recessed Warm Slatted Burma-Teak Carport Ceiling Soffit + 6 Glowing Recessed LED Downlights! */}
        <mesh
          position={[wx(carportX0 + carportW * 0.5), eGF + sh.gf - 1.22, wz((yFront + yC) * 0.5)]}
          material={mats.teakSoffit}
        >
          <boxGeometry args={[carportW - 5.2, 0.16, carportTotalDepth - 1.2]} />
        </mesh>
        {[-0.26, 0.26].map((fx) =>
          [0.24, 0.52, 0.8].map((fz) => (
            <mesh
              key={`${fx}-${fz}`}
              position={[wx(carportX0 + carportW * (0.5 + fx)), eGF + sh.gf - 1.32, wz(yFront + carportTotalDepth * fz)]}
              material={mats.ledWarm}
            >
              <cylinderGeometry args={[0.28, 0.28, 0.08, 16]} />
            </mesh>
          ))
        )}
        {/* Warm golden interior carport illumination grazing both vehicles */}
        <pointLight
          position={[wx(carportX0 + carportW * 0.5), eGF + sh.gf - 2.2, wz(yFront + carportTotalDepth * 0.45)]}
          color="#ffdca8"
          intensity={38}
          distance={28}
          decay={1.5}
        />
      </group>

      {/* 2. P1 SCULPTURAL FRONT FACADE (Hidden smoothly during interior Cutaway mode!) */}
      {!cutaway && showF2 && (
        <group>
          {/* 1,200+ Instanced Perforated Terracotta Bricks following exact S-Curve + Smooth Coping Borders */}
          <instancedMesh
            ref={brickMeshRef}
            args={[undefined, undefined, brickMatrices.length]}
            material={mats.brickInstanced}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1, 1, 1]} />
          </instancedMesh>
          <mesh geometry={borderTubeLeft} material={mats.brickLight} castShadow />
          <mesh geometry={borderTubeRight} material={mats.brickLight} castShadow />

          {/* 1F & 2F East Concave Board-Formed Concrete Arched Portal Eyebrows + Teak Soffits + LED Coves + Cascading Ferns */}
          {eastPortals.map((p, idx) => {
            const railW = p.bayW - 2.0;
            const cx = (p.xStart + xEastEdge) * 0.5;
            return (
              <group key={idx}>
                {/* Balcony Deck Slab */}
                <mesh
                  position={[wx(cx), p.fBot + 0.48, wz(yFront + balcDepth * 0.5)]}
                  material={mats.concreteWarm}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[p.bayW + 0.4, 0.96, balcDepth + 0.3]} />
                </mesh>
                {/* Crisp East Outer Concrete Frame Pier */}
                <mesh
                  position={[wx(xEastEdge - 0.48), p.fBot + p.fH * 0.5, wz(yFront + balcDepth * 0.5)]}
                  material={mats.concrete}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.96, p.fH, balcDepth + 0.3]} />
                </mesh>
                {/* Smooth Sculpted Concave Quarter-Arch Concrete Eyebrow */}
                <mesh
                  geometry={p.geo}
                  material={mats.concrete}
                  position={[wx(p.xStart), p.fBot, wz(yFront - 0.02)]}
                  castShadow
                  receiveShadow
                />
                {/* Recessed Slatted Burma-Teak Soffit + Glowing Linear Warm LED Cove Strip */}
                <mesh
                  position={[wx(cx + 0.3), p.fTop - 1.12, wz(yFront + balcDepth * 0.5)]}
                  material={mats.teakSoffit}
                >
                  <boxGeometry args={[p.bayW - 1.9, 0.14, balcDepth - 0.4]} />
                </mesh>
                <mesh
                  position={[wx(cx + 0.3), p.fTop - 1.22, wz(yFront + 0.55)]}
                  material={mats.ledWarm}
                >
                  <boxGeometry args={[p.bayW - 2.4, 0.08, 0.16]} />
                </mesh>
                {/* Warm interior balcony glow */}
                <pointLight
                  position={[wx(cx + 0.2), p.fTop - 2.2, wz(yFront + 1.8)]}
                  color="#ffd9a0"
                  intensity={24}
                  distance={18}
                  decay={1.6}
                />
                {/* Frameless Clear Glass Balustrade + Slim Bronze Top Cap */}
                <mesh
                  position={[wx(cx + 0.15), p.fBot + 0.96 + 1.55, wz(yFront + 0.28)]}
                  material={mats.railingGlass}
                >
                  <boxGeometry args={[railW, 3.1, 0.08]} />
                </mesh>
                <mesh
                  position={[wx(cx + 0.15), p.fBot + 0.96 + 3.12, wz(yFront + 0.28)]}
                  material={mats.bronzeMetal}
                >
                  <boxGeometry args={[railW, 0.09, 0.13]} />
                </mesh>
                {/* Lush Botanical Hanging Ferns (Layered Arched Leaf Blades spilling softly over Slab Lip!) */}
                {Array.from({ length: 14 }).map((_, f) => {
                  const fx = p.xStart + 1.0 + (f / 13) * (railW - 0.25);
                  return (
                    <group key={f} position={[wx(fx), p.fBot + 1.05, wz(yFront - 0.04)]}>
                      <mesh rotation={[0.48, f * 0.9, 0.15]} scale={[0.52, 0.06, 1.45]} material={f % 2 === 0 ? mats.foliageDark : mats.foliageMid}>
                        <boxGeometry args={[1, 1, 1]} />
                      </mesh>
                      <mesh rotation={[0.25, f * 1.4 + 0.6, -0.22]} scale={[0.45, 0.06, 1.3]} material={mats.foliageBright}>
                        <boxGeometry args={[1, 1, 1]} />
                      </mesh>
                      <mesh position={[0, -0.45, -0.25]} rotation={[1.18, f * 0.7, 0.1]} scale={[0.38, 0.05, 1.4]} material={f % 3 === 0 ? mats.foliageMid : mats.foliageBright}>
                        <boxGeometry args={[1, 1, 1]} />
                      </mesh>
                    </group>
                  );
                })}
              </group>
            );
          })}

          {/* Right (West) 1F Recessed Carport-Top Deck + 2F Nested Curved-Cove Balcony */}
          <mesh
            position={[wx(xWestEdge + westWingW * 0.5), e1F + 0.44, wz(yFront + balcDepth * 0.5)]}
            material={mats.concreteWarm}
            receiveShadow
          >
            <boxGeometry args={[westWingW, 0.88, balcDepth + 0.3]} />
          </mesh>
          <mesh
            position={[wx(xWestEdge + westWingW * 0.5), e2F + 0.45, wz(yFront + balcDepth * 0.5 + 0.1)]}
            material={mats.concreteWarm}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[westWingW, 0.9, balcDepth + 0.2]} />
          </mesh>
          <mesh
            position={[wx(xWestEdge + westWingW * 0.5), e2F + 0.9 + 1.55, wz(yFront + 0.32)]}
            material={mats.railingGlass}
          >
            <boxGeometry args={[westWingW - 1.1, 3.1, 0.08]} />
          </mesh>
          <mesh
            position={[wx(xWestEdge + westWingW * 0.5), e2F + 0.9 + 3.12, wz(yFront + 0.32)]}
            material={mats.bronzeMetal}
          >
            <boxGeometry args={[westWingW - 1.1, 0.09, 0.13]} />
          </mesh>
          <mesh
            position={[wx(xWestEdge + westWingW * 0.5), eRF - 0.12, wz(yFront + balcDepth * 0.5 + 0.1)]}
            material={mats.teakSoffit}
          >
            <boxGeometry args={[westWingW - 0.6, 0.14, balcDepth - 0.3]} />
          </mesh>
          <mesh
            position={[wx(xWestEdge + westWingW * 0.5), eRF - 0.22, wz(yFront + 0.65)]}
            material={mats.ledWarm}
          >
            <boxGeometry args={[westWingW - 1.2, 0.08, 0.16]} />
          </mesh>
          {/* Crisp West Vertical Concrete Frame Pier tying 1F -> 2F -> 3F */}
          <mesh
            position={[wx(xWestEdge + 0.48), (e1F + eRF) * 0.5, wz(yFront + 0.72)]}
            material={mats.concrete}
            castShadow
          >
            <boxGeometry args={[0.96, eRF - e1F, 1.44]} />
          </mesh>
        </group>
      )}

      {/* 3. WEST MAIN-ROAD LANDMARK CURVED SUNSET BALCONIES + RHYTHMIC PERFORATED JALI SUN-SCREENS */}
      {showF1 && cad?.curved_balconies.west_1f && (
        <OrganicCurvedBalcony poly={cad.curved_balconies.west_1f.poly} outerLip={cad.curved_balconies.west_1f.outer_arc} elev={e1F} mats={mats} />
      )}
      {showF2 && cad?.curved_balconies.west_2f && (
        <OrganicCurvedBalcony poly={cad.curved_balconies.west_2f.poly} outerLip={cad.curved_balconies.west_2f.outer_arc} elev={e2F} mats={mats} />
      )}
      {showRoof && cad?.curved_balconies.west_3f && (
        <OrganicCurvedBalcony poly={cad.curved_balconies.west_3f.poly} outerLip={cad.curved_balconies.west_3f.outer_arc} elev={eRF} mats={mats} />
      )}

      {/* South Rear Monsoon Terraces */}
      {showF1 && <OrganicCurvedBalcony poly={seBalcPts} outerLip={seOuterLip} elev={e1F} mats={mats} />}
      {showF2 && <OrganicCurvedBalcony poly={seBalcPts} outerLip={seOuterLip} elev={e2F} mats={mats} />}
      {showRoof && <OrganicCurvedBalcony poly={seBalcPts} outerLip={seOuterLip} elev={eRF} mats={mats} />}

      {/* Rhythmic Full-Height West Main-Road Perforated Terracotta Jali Sun-Screen Panels */}
      {showF2 && (
        <group>
          {[
            [yA + 1.0, yA + 4.8],
            [yC - 1.5, yC + 2.2],
            [yD - 2.0, yD + 2.2],
            [yE - 3.6, yE - 0.4],
          ].map(([jy0, jy1], idx) => (
            <mesh
              key={idx}
              position={[wx(xW - 1.38), (e1F + eRF + wallHRF) * 0.5, wz((jy0 + jy1) * 0.5)]}
              material={mats.jaliScreen}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.48, eRF + wallHRF - e1F, jy1 - jy0]} />
            </mesh>
          ))}
          {[yA + 0.8, yC - 1.6, yD - 2.2, yE - 0.2].map((fy, idx) => (
            <mesh
              key={idx}
              position={[wx(xW - 0.78), (e1F + eRF + wallHRF) * 0.5, wz(fy)]}
              material={mats.concrete}
              castShadow
            >
              <boxGeometry args={[1.85, eRF + wallHRF - e1F, 0.42]} />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. 3F ROOF CROWN: PROJECTING WEST CURVED CRESCENT + FLOATING CANTILEVERED TEAK/CHARCOAL CANOPY + 2-ROW 20°S SOLAR! */}
      {showRoof && (
        <group>
          {!cutaway && (
            <>
              <OrganicCurvedBalcony poly={f3CrescentPoly} outerLip={f3CrescentPoly.slice(0, 7)} elev={eRF} mats={mats} />
              {/* P1 signature short terracotta brick return cap at top-right (3F West corner) */}
              <mesh position={[wx(xWestEdge + 0.52), eRF + 2.45, wz(yFront - 0.08)]} material={mats.brickMid} castShadow>
                <boxGeometry args={[1.04, 3.25, 0.72]} />
              </mesh>
            </>
          )}

          {/* Sleek Cantilevered Floating Dark-Charcoal Fascia & Backlit Slatted Burma-Teak Roof Canopy */}
          <mesh position={[wx(midX - 0.2), canopyY + 0.38, wz(canopyZ)]} material={mats.charcoalMetal} castShadow receiveShadow>
            <boxGeometry args={[canopyW, 0.76, canopyD]} />
          </mesh>
          <mesh position={[wx(midX - 0.2), canopyY - 0.04, wz(canopyZ)]} material={mats.teakSoffit}>
            <boxGeometry args={[canopyW - 0.85, 0.16, canopyD - 0.85]} />
          </mesh>
          {/* Glowing Golden Architectural Perimeter LED Strip tucked under Floating Canopy */}
          <mesh position={[wx(midX - 0.2), canopyY - 0.14, wz(yA - 2.7)]} material={mats.ledWarm}>
            <boxGeometry args={[canopyW - 1.8, 0.11, 0.22]} />
          </mesh>
          <mesh position={[wx(xW - 0.85), canopyY - 0.14, wz(canopyZ)]} material={mats.ledWarm}>
            <boxGeometry args={[0.22, 0.11, canopyD - 3.0]} />
          </mesh>

          {/* Discreet Rear-Core 4,500L Overhead Water Tank (Zero front silhouette clutter & zero PV shade!) */}
          <mesh position={[wx(ohtX), eRF + wallHRF + 0.8 + ohtH * 0.5, wz(ohtY)]} material={mats.concrete} castShadow receiveShadow>
            <boxGeometry args={[ohtW, ohtH, ohtL]} />
          </mesh>

          {/* Cyclone-Rated 2-Row Low-Profile 20° True-South 11x580W Bifacial Solar Array (9,826 kWh/yr!) */}
          {[0, 1].map((row) => {
            const nCols = row === 0 ? 6 : 5;
            const rowW = nCols * (pvW + 0.24) - 0.24;
            return (
              <group
                key={row}
                position={[wx(midX - 0.2), canopyY + 1.52, wz(yA + 5.2 + row * 8.6)]}
                rotation={[THREE.MathUtils.degToRad(20.0), 0, 0]}
              >
                <mesh material={mats.solarFrame} castShadow>
                  <boxGeometry args={[rowW + 0.55, 0.16, 6.1]} />
                </mesh>
                {Array.from({ length: nCols }).map((_, c) => (
                  <group key={c} position={[-rowW * 0.5 + (c + 0.5) * pvW + c * 0.24, 0.16, 0]}>
                    <mesh material={mats.solarFrame}>
                      <boxGeometry args={[pvW, 0.12, 5.9]} />
                    </mesh>
                    <mesh position={[0, 0.04, 0]} material={mats.solarCell}>
                      <boxGeometry args={[pvW - 0.2, 0.12, 5.65]} />
                    </mesh>
                  </group>
                ))}
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};
