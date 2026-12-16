'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DesignState, FloorSlice } from '@/lib/types';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';

interface InteriorAndStructureProps {
  state: DesignState;
  mats: StudioMaterialSet;
  slice: FloorSlice;
  cutaway: boolean;
  xray: boolean;
  showWind: boolean;
}

/** Floor slab with exact rectangular cutouts (aligned staircase + 102 sf 23'-6" open-ceiling lounge atrium) */
function makeCutoutSlabGeo(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  thick: number,
  holes: { hx0: number; hx1: number; hy0: number; hy1: number }[] = []
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(wx(x0), -wz(y0));
  s.lineTo(wx(x1), -wz(y0));
  s.lineTo(wx(x1), -wz(y1));
  s.lineTo(wx(x0), -wz(y1));
  s.closePath();

  for (const h of holes) {
    const p = new THREE.Path();
    p.moveTo(wx(h.hx0), -wz(h.hy0));
    p.lineTo(wx(h.hx0), -wz(h.hy1));
    p.lineTo(wx(h.hx1), -wz(h.hy1));
    p.lineTo(wx(h.hx1), -wz(h.hy0));
    p.closePath();
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Reusable crisp architectural multi-panel dark-aluminum sliding glazing unit */
const SlidingGlazing: React.FC<{
  x: number;
  y: number;
  elevBottom: number;
  w: number;
  h: number;
  facing: 'north' | 'south' | 'east' | 'west';
  panels?: number;
  mats: StudioMaterialSet;
  warmTint?: boolean;
}> = ({ x, y, elevBottom, w, h, facing, panels = 3, mats, warmTint = false }) => {
  const isZ = facing === 'east' || facing === 'west';
  const cx = wx(x);
  const cz = wz(y);
  const cy = elevBottom + h * 0.5;

  return (
    <group>
      <mesh position={[cx, cy, cz]} material={warmTint ? mats.interiorGlowGlass : mats.archGlass}>
        <boxGeometry args={[isZ ? 0.1 : w - 0.24, h - 0.24, isZ ? w - 0.24 : 0.1]} />
      </mesh>
      {[elevBottom + 0.11, elevBottom + h - 0.11].map((ty, i) => (
        <mesh key={i} position={[cx, ty, cz]} material={mats.charcoalMetal}>
          <boxGeometry args={[isZ ? 0.38 : w, 0.22, isZ ? w : 0.38]} />
        </mesh>
      ))}
      {Array.from({ length: panels + 1 }).map((_, i) => {
        const off = (i / panels - 0.5) * w;
        return (
          <mesh
            key={i}
            position={[isZ ? cx : cx + off, cy, isZ ? cz + off : cz]}
            material={mats.charcoalMetal}
          >
            <boxGeometry args={[isZ ? 0.26 : 0.16, h, isZ ? 0.16 : 0.26]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Aligned 4'-0" East Sculptural Folded-Steel Crimson "Ribbon / Harp" Staircase Flight */
const RibbonHarpStairFlight: React.FC<{
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  elevBottom: number;
  storyH: number;
  mats: StudioMaterialSet;
}> = ({ x0, x1, y0, y1, elevBottom, storyH, mats }) => {
  const steps = 19;
  const cx = (x0 + x1) * 0.5;
  const treadW = Math.min(3.55, x1 - x0 - 0.3);
  const runLen = y1 - y0 - 0.6;
  const riserH = storyH / steps;
  const treadD = runLen / steps;
  const harpX = cx + treadW * 0.5 + 0.06;
  const topY = elevBottom + storyH + 0.32;

  return (
    <group>
      {Array.from({ length: steps }).map((_, s) => {
        const ty = elevBottom + (s + 0.85) * riserH;
        const tz = y1 - 0.3 - (s + 0.5) * treadD;
        const rodH = Math.max(0.8, topY - ty);
        return (
          <group key={s}>
            <mesh position={[wx(cx), ty, wz(tz)]} material={mats.crimsonSteel} castShadow receiveShadow>
              <boxGeometry args={[treadW, 0.15, treadD + 0.12]} />
            </mesh>
            <mesh position={[wx(cx), ty + 0.1, wz(tz)]} material={mats.teakRich}>
              <boxGeometry args={[treadW - 0.28, 0.07, treadD - 0.06]} />
            </mesh>
            <mesh position={[wx(cx), ty - 0.09, wz(tz + treadD * 0.32)]} material={mats.ledWarm}>
              <boxGeometry args={[treadW - 0.48, 0.04, 0.09]} />
            </mesh>
            <mesh position={[wx(harpX), ty + rodH * 0.5, wz(tz)]} material={mats.crimsonSteel} castShadow>
              <boxGeometry args={[0.08, rodH, 0.2]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Architectural bedroom furniture suite (King bed, headboard, pillows, warm bedside lamps) */
const BedroomSuite: React.FC<{
  cx: number;
  cy: number;
  elev: number;
  rotY?: number;
  accent: THREE.Material;
  mats: StudioMaterialSet;
}> = ({ cx, cy, elev, rotY = 0, accent, mats }) => (
  <group position={[wx(cx), elev, wz(cy)]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.48, 0]} material={mats.teakRich} castShadow>
      <boxGeometry args={[6.4, 0.96, 6.8]} />
    </mesh>
    <mesh position={[0, 1.3, 0]} material={mats.linen}>
      <boxGeometry args={[6.1, 0.78, 6.5]} />
    </mesh>
    <mesh position={[0, 1.34, 1.5]} material={accent}>
      <boxGeometry args={[6.16, 0.8, 2.8]} />
    </mesh>
    <mesh position={[0, 1.9, -3.55]} material={mats.teakRich}>
      <boxGeometry args={[8.4, 3.8, 0.32]} />
    </mesh>
    {[-1.55, 1.55].map((px) => (
      <mesh key={px} position={[px, 1.88, -2.35]} material={mats.linen}>
        <boxGeometry args={[2.3, 0.42, 1.25]} />
      </mesh>
    ))}
    {[-4.1, 4.1].map((sx) => (
      <mesh key={sx} position={[sx, 0.75, -2.6]} material={mats.teakRich}>
        <boxGeometry args={[1.35, 1.5, 1.3]} />
      </mesh>
    ))}
  </group>
);

export const InteriorAndStructure: React.FC<InteriorAndStructureProps> = ({
  state,
  mats,
  slice,
  cutaway,
  xray,
  showWind,
}) => {
  const poolWaterRef = useRef<THREE.Mesh>(null);
  const env = state.geometry.envelope;
  const mep = state.geometry.mep;
  const sh = env.story_heights_ft ?? { gf: 11.0, f1: 12.0, f2: 11.5, roof_pavilion: 11.0, oht_tower: 9.5 };
  const xW = env.x_west_ft;
  const xE = env.x_east_ft;
  const xSp = env.x_spine_ft;
  const xStW = env.x_stair_west_ft ?? xE - 4.0;
  const xVoidStart = env.x_void_start_ft ?? xW + 11.0;
  const yVoidEnd = env.y_void_end_ft ?? env.y_north_grid_a_ft + 10.5;
  const yBed3End = env.y_bed3_end_ft ?? env.y_north_grid_a_ft + 13.5;
  const yBath3End = env.y_bath3_end_ft ?? yBed3End + 5.5;
  const walkX = env.walkway_x_ft ?? 19.67;
  const walkW = env.walkway_w_ft ?? 4.16;
  const yA = env.y_north_grid_a_ft;
  const yC = env.y_grid_c_ft;
  const yD = env.y_grid_d_ft;
  const yE = env.y_south_grid_e_ft;
  const midX = (xW + xE) * 0.5;
  const coreW = env.width_ft;
  const bathYSplit = Number((yD + (yE - yD) * 0.5).toFixed(2));
  const laundryW = Number(Math.min(7.6, (xSp - xW) * 0.62).toFixed(2));
  const laundryH = 5.5;

  const eGF = PLINTH_Y;
  const e1F = eGF + sh.gf;
  const e2F = e1F + sh.f1;
  const eRF = e2F + sh.f2;
  const wallHGF = sh.gf; // Full 11.0' flush to 1F soffit — zero air-slit!
  const wallHF1 = sh.f1 - 0.9;
  const wallHF2 = sh.f2 - 0.9;
  const wallHRF = sh.roof_pavilion - 0.9;

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // Gentle water surface shimmer animation on rooftop infinity pool
  useFrame(({ clock }) => {
    if (poolWaterRef.current && mats.poolWater.map) {
      mats.poolWater.map.offset.x = Math.sin(clock.getElapsedTime() * 0.35) * 0.04;
      mats.poolWater.map.offset.y = clock.getElapsedTime() * 0.025;
    }
  });

  // Precomputed cutout floor slabs
  const { plinthGeo, f1SlabGeo, f2SlabGeo, rfSlabGeo, windGeos } = useMemo(() => {
    const stairHole = { hx0: xStW - 0.08, hx1: xE - 0.55, hy0: yC + 0.2, hy1: yD - 0.2 };
    const atriumHole = { hx0: xVoidStart, hx1: xE - 0.4, hy0: yA + 0.35, hy1: yVoidEnd };
    const atrCx = (xVoidStart + xE - 0.5) * 0.5;
    const atrCz = (yA + yVoidEnd) * 0.5;

    const wCurves = [
      {
        pts: [
          new THREE.Vector3(wx(14), 12, wz(64)),
          new THREE.Vector3(wx(13), 16, wz(42)),
          new THREE.Vector3(wx(12), 19, wz(20)),
          new THREE.Vector3(wx(11), 20, wz(-10)),
        ],
        color: '#22d3ee',
      },
      {
        pts: [
          new THREE.Vector3(wx(16), 25, wz(64)),
          new THREE.Vector3(wx(15), 27, wz(40)),
          new THREE.Vector3(wx(14), 29, wz(16)),
          new THREE.Vector3(wx(13), 30, wz(-12)),
        ],
        color: '#38bdf8',
      },
      {
        pts: [
          new THREE.Vector3(wx(16), 18, wz(18)),
          new THREE.Vector3(wx(atrCx), 30, wz(atrCz)),
          new THREE.Vector3(wx(xStW + 2.0), 40, wz((yC + yD) * 0.5)),
          new THREE.Vector3(wx(xStW + 2.0), 55, wz((yC + yD) * 0.5)),
        ],
        color: '#fbbf24',
      },
    ].map((c) => {
      const crv = new THREE.CatmullRomCurve3(c.pts);
      return { geo: new THREE.TubeGeometry(crv, 40, 0.24, 8, false), end: crv.getPoint(1), color: c.color };
    });

    return {
      plinthGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA - 0.5, yE + 3.6, PLINTH_Y),
      f1SlabGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA, yE, 0.9, [stairHole]),
      f2SlabGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA, yE, 0.9, [stairHole, atriumHole]),
      rfSlabGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA, yE + 0.6, 0.95, [stairHole]),
      windGeos: wCurves,
    };
  }, [xW, xE, xStW, xVoidStart, yA, yC, yD, yE, yVoidEnd]);

  const rampLen = yA - 0.5;
  const rampW = walkX - xW;
  const walkCenter = walkX + walkW * 0.5;
  const atrCx = (xVoidStart + xE - 0.5) * 0.5;
  const atrCz = (yA + yVoidEnd) * 0.5;
  const pSpec = state.geometry.pool_ft;
  const pCx = wx(xW + 1.2 + pSpec.w * 0.5);
  const pCz = wz(yE - pSpec.l * 0.5 - 0.3);
  const pDepth = 4.0;

  // Helper to place a crisp architectural wall segment
  const wall = (
    key: string,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    elev: number,
    h: number,
    thick: number,
    mat: THREE.Material
  ) => {
    const dx = wx(x1) - wx(x0);
    const dz = wz(y1) - wz(y0);
    const len = Math.hypot(dx, dz);
    return (
      <mesh
        key={key}
        position={[(wx(x0) + wx(x1)) * 0.5, elev + h * 0.5, (wz(y0) + wz(y1)) * 0.5]}
        rotation={[0, -Math.atan2(dz, dx), 0]}
        material={mat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[len, h, thick]} />
      </mesh>
    );
  };

  return (
    <group>
      {/* ===================== SOLID ARCHITECTURAL SHELL & INTERIORS ===================== */}
      {!xray && (
        <group>
          {/* ---------- GROUND FLOOR (+3'-0" FLOOD PLINTH) ---------- */}
          <group>
            <mesh geometry={plinthGeo} material={mats.concreteDark} position={[0, 0, 0]} receiveShadow />
            <mesh position={[wx(midX), eGF + 0.08, wz((yC + yE) * 0.5)]} material={mats.floorTile} receiveShadow>
              <boxGeometry args={[coreW - 0.5, 0.14, yE - yC]} />
            </mesh>

            {/* Correctly Sloped 1:8 Basalt Driveway Ramp (Slopes smoothly UP from -Z lane to +3' plinth!) */}
            <mesh
              position={[wx(xW + rampW * 0.5), (PLINTH_Y + 0.15) * 0.5 - 0.16, wz(0.5 + rampLen * 0.5)]}
              rotation={[-Math.atan2(PLINTH_Y - 0.15, rampLen), 0, 0]}
              material={mats.basaltStep}
              receiveShadow
            >
              <boxGeometry args={[rampW, 0.34, Math.hypot(rampLen, PLINTH_Y)]} />
            </mesh>

            {/* Open Flush East Granite Stepping-Stone Promenade (ZERO blocking wooden slats -> 64" RHD Sedan Swing!) */}
            <mesh position={[wx(walkCenter), 0.34, wz((0.8 + yC) * 0.5)]} material={mats.foliageDark} receiveShadow>
              <boxGeometry args={[walkW, 0.34, yC - 0.8]} />
            </mesh>
            {Array.from({ length: 10 }).map((_, s) => {
              const sy = 1.6 + s * 2.0;
              const stepElev = Math.min(eGF, 0.52 + s * 0.32);
              return (
                <group key={s}>
                  <mesh position={[wx(walkCenter - 0.1), stepElev, wz(sy)]} material={mats.basaltStep} castShadow receiveShadow>
                    <boxGeometry args={[3.1, 0.24, 1.38]} />
                  </mesh>
                  {s % 2 === 0 && (
                    <mesh
                      position={[wx(walkCenter + 1.5), stepElev + 0.85, wz(sy + 0.2)]}
                      rotation={[0.32, s * 1.1, -0.35]}
                      material={s % 4 === 0 ? mats.foliageDark : mats.foliageBright}
                      castShadow
                    >
                      <dodecahedronGeometry args={[0.72, 0]} />
                    </mesh>
                  )}
                  {s % 3 === 1 && (
                    <group position={[wx(walkCenter + 1.35), stepElev, wz(sy)]}>
                      <mesh position={[0, 0.65, 0]} material={mats.charcoalMetal}>
                        <cylinderGeometry args={[0.09, 0.09, 1.3, 10]} />
                      </mesh>
                      <mesh position={[0, 1.32, 0]} material={mats.ledWarm}>
                        <sphereGeometry args={[0.14, 10, 10]} />
                      </mesh>
                    </group>
                  )}
                </group>
              );
            })}

            {/* Flush Cast-Iron Septic & UGR Inspection Hatches */}
            {mep &&
              [
                [mep.septic_tank.x + 2.0, mep.septic_tank.y + 2.2],
                [mep.septic_tank.x + 6.5, mep.septic_tank.y + 2.2],
                [mep.ugr.x + 3.2, mep.ugr.y + 4.2],
              ].map(([hx, hy], idx) => (
                <mesh key={idx} position={[wx(hx), eGF + 0.03, wz(hy)]} material={mats.charcoalMetal}>
                  <boxGeometry args={[2.0, 0.06, 2.0]} />
                </mesh>
              ))}

            {/* GF Exterior Board-Formed Concrete Walls (Full 11.0' height — zero top gap!) */}
            {wall('gf-w1', xW + 0.3, yC, xW + 0.3, yC + 2.0, eGF, wallHGF, 0.72, mats.concrete)}
            <SlidingGlazing x={xW + 0.25} y={yC + 5.25} elevBottom={eGF + 0.6} w={6.5} h={8.6} facing="west" panels={2} mats={mats} />
            {wall('gf-w2', xW + 0.3, yC + 8.5, xW + 0.3, yD + 2.6, eGF, wallHGF, 0.72, mats.concrete)}
            <SlidingGlazing x={xW + 0.25} y={yD + 5.8} elevBottom={eGF + 0.6} w={6.2} h={8.4} facing="west" panels={2} mats={mats} />
            {wall('gf-w3', xW + 0.3, yD + 9.0, xW + 0.3, yE, eGF, wallHGF, 0.72, mats.concrete)}
            {wall('gf-s1', xW + 0.3, yE, xW + 2.0, yE, eGF, wallHGF, 0.72, mats.concrete)}
            {wall('gf-s2', xSp - 2.0, yE, xE - 0.3, yE, eGF, wallHGF, 0.72, mats.concrete)}
            <SlidingGlazing x={(xW + xSp) * 0.5} y={yE} elevBottom={eGF + 0.1} w={Math.max(6.4, xSp - xW - 4.0)} h={8.8} facing="south" panels={3} mats={mats} />

            {/* GF East Wall + Modest 4'-6"x7'-6" Stair Landing Window (Hidden in Cutaway!) */}
            {!cutaway && (
              <group>
                {wall('gf-e1', xE - 0.3, yC, xE - 0.3, yC + 5.5, eGF, wallHGF, 0.72, mats.concrete)}
                {wall('gf-e2', xE - 0.3, yC + 10.0, xE - 0.3, yE, eGF, wallHGF, 0.72, mats.concrete)}
                {wall('gf-e3', xE - 0.3, yC + 5.5, xE - 0.3, yC + 10.0, eGF, 2.0, 0.72, mats.concrete)}
                {wall('gf-e4', xE - 0.3, yC + 5.5, xE - 0.3, yC + 10.0, eGF + 9.5, wallHGF - 9.5, 0.72, mats.concrete)}
                <SlidingGlazing x={xE - 0.28} y={yC + 7.75} elevBottom={eGF + 2.0} w={4.5} h={7.5} facing="east" panels={2} mats={mats} />
              </group>
            )}

            {/* Warm Backlit Glazed Teak Reception Foyer Entry Portal (Matches P1 bottom-left warm glow!) */}
            {wall('gf-n1', xW + 0.4, yC, xStW - 6.3, yC, eGF, wallHGF, 0.5, mats.interiorWall)}
            <SlidingGlazing x={xStW - 3.4} y={yC} elevBottom={eGF + 0.1} w={5.6} h={9.4} facing="north" panels={2} mats={mats} warmTint />
            <pointLight position={[wx(xStW - 3.4), eGF + 8.5, wz(yC + 3.5)]} color="#ffcf8c" intensity={45} distance={26} decay={1.5} />

            {/* GF Interior Rooms: Dedicated Laundry + Guest Powder + Bed 1 + Accurate 3-Zone Bath 1 */}
            {wall('gf-i1', xW + 0.4, yD - laundryH, xW + laundryW, yD - laundryH, eGF, wallHGF, 0.45, mats.interiorWall)}
            {wall('gf-i2', xW + laundryW, yD - laundryH, xW + laundryW, yD, eGF, wallHGF, 0.45, mats.interiorWall)}
            {wall('gf-i3', xW + 0.4, yD, xSp - 3.8, yD, eGF, wallHGF, 0.45, mats.interiorWall)}
            {wall('gf-i4', xSp, yD, xSp, yE - 0.4, eGF, wallHGF, 0.45, mats.interiorWall)}
            {wall('gf-i5', xSp, bathYSplit, xE - 0.4, bathYSplit, eGF, wallHGF, 0.45, mats.interiorWall)}
            {/* Dedicated GF Laundry Appliances */}
            <mesh position={[wx(xW + 1.8), eGF + 1.45, wz(yD - laundryH + 1.8)]} material={mats.quartz}>
              <boxGeometry args={[2.2, 2.9, 2.2]} />
            </mesh>
            <mesh position={[wx(xW + 1.8), eGF + 1.45, wz(yD - 1.5)]} material={mats.quartz}>
              <boxGeometry args={[2.2, 2.9, 2.2]} />
            </mesh>
            <BedroomSuite cx={(xW + xSp) * 0.5} cy={(yD + yE) * 0.5} elev={eGF + 0.12} accent={mats.sageCloth} mats={mats} />
            <RibbonHarpStairFlight x0={xStW + 0.05} x1={xE - 0.68} y0={yC} y1={yD} elevBottom={eGF + 0.1} storyH={sh.gf} mats={mats} />
          </group>

          {/* ---------- FIRST FLOOR (+14'-0" · GRAND 12'-0" CEILING!) ---------- */}
          {showF1 && (
            <group>
              <mesh geometry={f1SlabGeo} material={mats.concrete} position={[0, e1F, 0]} castShadow receiveShadow />
              {wall('f1-w1', xW + 0.3, yA, xW + 0.3, yA + 5.2, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
              <SlidingGlazing x={xW + 0.25} y={yA + 9.6} elevBottom={e1F + 1.0} w={8.6} h={9.6} facing="west" panels={3} mats={mats} />
              {wall('f1-w2', xW + 0.3, yA + 14.0, xW + 0.3, yC + 2.2, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
              <SlidingGlazing x={xW + 0.25} y={yC + 7.0} elevBottom={e1F + 1.0} w={9.4} h={9.6} facing="west" panels={3} mats={mats} />
              {wall('f1-w3', xW + 0.3, yC + 11.8, xW + 0.3, yE, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
              {wall('f1-s1', xW + 0.3, yE, xW + 2.0, yE, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
              {wall('f1-s2', xSp - 2.0, yE, xE - 0.3, yE, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
              <SlidingGlazing x={(xW + xSp) * 0.5} y={yE} elevBottom={e1F + 0.95} w={Math.max(6.4, xSp - xW - 4.0)} h={9.0} facing="south" panels={3} mats={mats} />

              {!cutaway && (
                <group>
                  {wall('f1-n1', xW + 0.3, yA, xW + 2.6, yA, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
                  {wall('f1-n2', xE - 2.2, yA, xE - 0.3, yA, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
                  <SlidingGlazing x={midX + 0.1} y={yA} elevBottom={e1F + 0.95} w={coreW - 4.8} h={10.2} facing="north" panels={4} mats={mats} warmTint />
                  {wall('f1-e1', xE - 0.3, yA, xE - 0.3, yA + 2.8, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
                  <SlidingGlazing x={xE - 0.25} y={yA + 7.2} elevBottom={e1F + 1.0} w={8.6} h={10.0} facing="east" panels={3} mats={mats} />
                  {wall('f1-e2', xE - 0.3, yA + 11.6, xE - 0.3, yC + 5.5, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
                  {wall('f1-e3', xE - 0.3, yC + 5.5, xE - 0.3, yC + 10.0, e1F + 0.9, 1.7, 0.72, mats.concrete)}
                  {wall('f1-e4', xE - 0.3, yC + 5.5, xE - 0.3, yC + 10.0, e1F + 10.1, wallHF1 - 9.2, 0.72, mats.concrete)}
                  {wall('f1-e5', xE - 0.3, yC + 10.0, xE - 0.3, yE, e1F + 0.9, wallHF1, 0.72, mats.concrete)}
                  <SlidingGlazing x={xE - 0.28} y={yC + 7.75} elevBottom={e1F + 2.6} w={4.5} h={7.5} facing="east" panels={2} mats={mats} />
                  {/* P1-matching East horizontal rain-hood visors & vertical terracotta accent band */}
                  {[eGF + 9.6, e1F + 10.2, e2F + 10.0].map((vy, i) => (
                    <mesh key={i} position={[wx(xE + 0.35), vy, wz(yC + 7.75)]} material={mats.concrete} castShadow>
                      <boxGeometry args={[1.05, 0.34, 5.6]} />
                    </mesh>
                  ))}
                </group>
              )}

              {/* 1F Grand 12' Living & 75" TV Lounge beneath 23'-6" Open-Ceiling Atrium */}
              <group position={[0, e1F + 0.96, 0]}>
                {/* Fluted Burma-Teak 75" TV Feature Wall + Backlight */}
                <mesh position={[wx(xW + 1.0), 5.3, wz(yA + 8.0)]} material={mats.teakSoffit}>
                  <boxGeometry args={[0.55, 10.6, 10.4]} />
                </mesh>
                <mesh position={[wx(xW + 1.38), 5.2, wz(yA + 8.0)]} material={mats.ledWarm}>
                  <boxGeometry args={[0.08, 4.1, 7.1]} />
                </mesh>
                <mesh position={[wx(xW + 1.46), 5.2, wz(yA + 8.0)]} material={mats.charcoalMetal}>
                  <boxGeometry args={[0.16, 3.8, 6.8]} />
                </mesh>
                <mesh position={[wx(xW + 2.2), 0.85, wz(yA + 8.0)]} material={mats.basaltStep}>
                  <boxGeometry args={[1.9, 1.65, 9.8]} />
                </mesh>
                {/* Sculpted L-Sectional Sofa + Accent Pillows + Travertine Oval Coffee Table */}
                <mesh position={[wx(xE - 3.0), 1.2, wz(yA + 8.2)]} material={mats.sofa} castShadow>
                  <boxGeometry args={[3.4, 2.4, 11.0]} />
                </mesh>
                <mesh position={[wx(xE - 6.0), 1.2, wz(yA + 12.6)]} material={mats.sofa} castShadow>
                  <boxGeometry args={[9.0, 2.4, 3.2]} />
                </mesh>
                <mesh position={[wx(xE - 4.1), 2.0, wz(yA + 5.6)]} material={mats.terracottaCloth}>
                  <boxGeometry args={[1.1, 1.15, 1.35]} />
                </mesh>
                <mesh position={[wx(xE - 4.1), 2.0, wz(yA + 10.4)]} material={mats.sageCloth}>
                  <boxGeometry args={[1.1, 1.15, 1.35]} />
                </mesh>
                <mesh position={[wx(midX + 1.0), 0.56, wz(yA + 7.8)]} scale={[0.85, 1.0, 1.45]} material={mats.quartz}>
                  <cylinderGeometry args={[2.3, 2.1, 1.1, 24]} />
                </mesh>

                {/* Open-Concept 11'-0" Quartz Waterfall Island Kitchen + 6-Seat Dining */}
                <mesh position={[wx(xW + 1.8), 1.5, wz(yC + 5.8)]} material={mats.teakRich}>
                  <boxGeometry args={[2.1, 3.0, 9.2]} />
                </mesh>
                <mesh position={[wx(xW + 6.4), 1.5, wz(yC + 6.0)]} material={mats.quartz} castShadow>
                  <boxGeometry args={[3.1, 3.0, 9.8]} />
                </mesh>
                <mesh position={[wx(xW + 12.6), 1.25, wz(yC + 5.8)]} material={mats.teakRich} castShadow>
                  <boxGeometry args={[4.2, 2.5, 8.2]} />
                </mesh>
              </group>

              {/* Soaring 23'-6" Sculptural Multi-Globe Brass Chandelier */}
              <group>
                {[
                  [0, 0, 11.2, 0.72],
                  [2.1, -1.5, 9.4, 0.52],
                  [-1.9, 1.7, 12.2, 0.56],
                  [1.5, 1.4, 10.3, 0.45],
                  [-1.7, -1.3, 11.6, 0.48],
                ].map(([dx, dz, dropH, rG], i) => (
                  <group key={i}>
                    <mesh position={[wx(atrCx + dx), eRF - dropH * 0.5, wz(atrCz + dz)]} material={mats.bronzeMetal}>
                      <cylinderGeometry args={[0.03, 0.03, dropH, 6]} />
                    </mesh>
                    <mesh position={[wx(atrCx + dx), eRF - dropH, wz(atrCz + dz)]} material={mats.ledWarm}>
                      <sphereGeometry args={[rG, 14, 14]} />
                    </mesh>
                  </group>
                ))}
                <pointLight position={[wx(atrCx), e2F + 1.0, wz(atrCz)]} color="#ffdfa8" intensity={50} distance={36} decay={1.4} />
              </group>

              {/* 1F Bed 2 & Partitions */}
              {wall('f1-i1', xW + 0.4, yD, xSp - 3.8, yD, e1F + 0.9, wallHF1, 0.45, mats.interiorWall)}
              {wall('f1-i2', xSp, yD, xSp, yE - 0.4, e1F + 0.9, wallHF1, 0.45, mats.interiorWall)}
              <BedroomSuite cx={(xW + xSp) * 0.5} cy={(yD + yE) * 0.5} elev={e1F + 0.98} accent={mats.terracottaCloth} mats={mats} />
              <RibbonHarpStairFlight x0={xStW + 0.05} x1={xE - 0.68} y0={yC} y1={yD} elevBottom={e1F + 0.9} storyH={sh.f1} mats={mats} />
            </group>
          )}

          {/* ---------- SECOND FLOOR (+26'-0" · 11'-6" CEILING · 23'-6" ATRIUM SKY-BRIDGE!) ---------- */}
          {showF2 && (
            <group>
              <mesh geometry={f2SlabGeo} material={mats.concrete} position={[0, e2F, 0]} castShadow receiveShadow />
              {/* Frameless Glass Mezzanine Overlook Bridge guarding the 102 sf 23'-6" Open Atrium */}
              <mesh position={[wx((xVoidStart + xE - 0.4) * 0.5), e2F + 0.9 + 1.75, wz(yVoidEnd)]} material={mats.railingGlass}>
                <boxGeometry args={[xE - xVoidStart - 0.5, 3.5, 0.1]} />
              </mesh>
              <mesh position={[wx((xVoidStart + xE - 0.4) * 0.5), e2F + 0.9 + 3.52, wz(yVoidEnd)]} material={mats.bronzeMetal}>
                <boxGeometry args={[xE - xVoidStart - 0.4, 0.1, 0.2]} />
              </mesh>

              {wall('f2-w1', xW + 0.3, yA, xW + 0.3, yA + 3.2, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
              <SlidingGlazing x={xW + 0.25} y={yA + 7.2} elevBottom={e2F + 1.0} w={7.6} h={9.0} facing="west" panels={3} mats={mats} />
              {wall('f2-w2', xW + 0.3, yA + 11.2, xW + 0.3, yBath3End + 2.0, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
              <SlidingGlazing x={xW + 0.25} y={yBath3End + 6.2} elevBottom={e2F + 1.0} w={8.2} h={9.0} facing="west" panels={3} mats={mats} />
              {wall('f2-w3', xW + 0.3, yBath3End + 10.4, xW + 0.3, yE, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
              {wall('f2-s1', xW + 0.3, yE, xW + 2.0, yE, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
              {wall('f2-s2', xSp - 2.0, yE, xE - 0.3, yE, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
              <SlidingGlazing x={(xW + xSp) * 0.5} y={yE} elevBottom={e2F + 0.95} w={Math.max(6.4, xSp - xW - 4.0)} h={9.0} facing="south" panels={3} mats={mats} />

              {!cutaway && (
                <group>
                  {wall('f2-n1', xW + 0.3, yA, xW + 2.0, yA, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
                  {wall('f2-n2', xE - 1.2, yA, xE - 0.3, yA, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
                  <SlidingGlazing x={midX + 0.3} y={yA} elevBottom={e2F + 0.95} w={coreW - 3.6} h={9.6} facing="north" panels={4} mats={mats} warmTint />
                  {wall('f2-e1', xE - 0.3, yA, xE - 0.3, yA + 2.2, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
                  <SlidingGlazing x={xE - 0.25} y={yA + 6.2} elevBottom={e2F + 1.0} w={7.6} h={9.4} facing="east" panels={3} mats={mats} />
                  {wall('f2-e2', xE - 0.3, yA + 10.2, xE - 0.3, yC + 5.5, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
                  {wall('f2-e3', xE - 0.3, yC + 5.5, xE - 0.3, yC + 10.0, e2F + 0.9, 1.5, 0.72, mats.concrete)}
                  {wall('f2-e4', xE - 0.3, yC + 5.5, xE - 0.3, yC + 10.0, e2F + 9.9, wallHF2 - 9.0, 0.72, mats.concrete)}
                  {wall('f2-e5', xE - 0.3, yC + 10.0, xE - 0.3, yE, e2F + 0.9, wallHF2, 0.72, mats.concrete)}
                  <SlidingGlazing x={xE - 0.28} y={yC + 7.75} elevBottom={e2F + 2.4} w={4.5} h={7.5} facing="east" panels={2} mats={mats} />
                </group>
              )}

              {/* 2F Interior Partitions & 3 Bedroom Suites (Beds 3, 4, 5) */}
              {wall('f2-i1', xVoidStart, yA, xVoidStart, yBed3End - 3.8, e2F + 0.9, wallHF2, 0.45, mats.interiorWall)}
              {wall('f2-i2', xW + 0.4, yBed3End, xVoidStart, yBed3End, e2F + 0.9, wallHF2, 0.45, mats.interiorWall)}
              {wall('f2-i3', xW + 0.4, yBath3End, xSp, yBath3End, e2F + 0.9, wallHF2, 0.45, mats.interiorWall)}
              {wall('f2-i4', xSp, yBath3End + 4.4, xSp, yE - 0.4, e2F + 0.9, wallHF2, 0.45, mats.interiorWall)}
              {wall('f2-i5', xW + 0.4, yD, xSp - 3.8, yD, e2F + 0.9, wallHF2, 0.45, mats.interiorWall)}
              <BedroomSuite cx={(xW + xVoidStart) * 0.5} cy={(yA + yBed3End) * 0.5} elev={e2F + 0.98} rotY={-Math.PI / 2} accent={mats.terracottaCloth} mats={mats} />
              <BedroomSuite cx={(xW + xSp) * 0.5} cy={(yBath3End + yD) * 0.5} elev={e2F + 0.98} rotY={-Math.PI / 2} accent={mats.sageCloth} mats={mats} />
              <BedroomSuite cx={(xW + xSp) * 0.5} cy={(yD + yE) * 0.5} elev={e2F + 0.98} accent={mats.terracottaCloth} mats={mats} />
              <RibbonHarpStairFlight x0={xStW + 0.05} x1={xE - 0.68} y0={yC} y1={yD} elevBottom={e2F + 0.9} storyH={sh.f2} mats={mats} />
            </group>
          )}

          {/* ---------- THIRD FLOOR / SKY-RESORT (+37'-6" · 11'-0" CEILING · GLASS INFINITY POOL!) ---------- */}
          {showRoof && (
            <group>
              <mesh geometry={rfSlabGeo} material={mats.concrete} position={[0, eRF, 0]} castShadow receiveShadow />
              {/* Warm Slatted Teak Soffit crowning the 23'-6" Open Lounge Atrium */}
              <mesh position={[wx(atrCx), eRF - 0.12, wz(atrCz)]} material={mats.teakSoffit}>
                <boxGeometry args={[xE - xVoidStart - 0.6, 0.16, yVoidEnd - yA - 0.6]} />
              </mesh>

              {wall('rf-e1', xE - 0.3, yA, xE - 0.3, yD, eRF + 0.95, wallHRF, 0.72, mats.concrete)}
              {wall('rf-s1', xStW - 0.4, yD, xE - 0.3, yD, eRF + 0.95, wallHRF, 0.72, mats.concrete)}
              {wall('rf-i1', xW + 0.4, yC, xSp - 3.8, yC, eRF + 0.95, wallHRF, 0.45, mats.interiorWall)}
              {wall('rf-i2', xSp, yC, xE - 0.3, yC, eRF + 0.95, wallHRF, 0.45, mats.interiorWall)}
              {wall('rf-i3', xSp, yA, xSp, yC, eRF + 0.95, wallHRF, 0.45, mats.interiorWall)}

              {/* Full-Width 3F Dark-Framed Architectural Glazing glowing warmly beneath floating teak roof canopy! */}
              {!cutaway && (
                <>
                  <SlidingGlazing x={midX} y={yA} elevBottom={eRF + 1.0} w={coreW - 2.2} h={9.4} facing="north" panels={5} mats={mats} warmTint />
                  <SlidingGlazing x={xW + 0.25} y={(yA + yD) * 0.5} elevBottom={eRF + 1.0} w={yD - yA - 3.0} h={9.2} facing="west" panels={5} mats={mats} />
                  <SlidingGlazing x={(xW + xStW) * 0.5 - 1.0} y={yD} elevBottom={eRF + 1.0} w={xStW - xW - 6.0} h={9.2} facing="south" panels={3} mats={mats} />
                </>
              )}
              <pointLight position={[wx(midX), eRF + 7.5, wz(yA + 6.0)]} color="#ffdfa8" intensity={42} distance={34} decay={1.4} />
              <BedroomSuite cx={(xW + xSp) * 0.5} cy={yA + 8.0} elev={eRF + 1.05} rotY={-Math.PI / 2} accent={mats.terracottaCloth} mats={mats} />

              {/* 6-Column Glass-Edge Rooftop Infinity Lap Pool + Teak Sun Deck */}
              <mesh position={[wx(midX), eRF + 1.15, wz((yD + yE) * 0.5)]} material={mats.teakSoffit} receiveShadow>
                <boxGeometry args={[coreW + 1.0, 0.42, yE - yD + 1.6]} />
              </mesh>
              <mesh position={[pCx, eRF + 1.1 + (pDepth - 0.5) * 0.5, pCz]} material={mats.poolFloor}>
                <boxGeometry args={[pSpec.w, pDepth - 0.5, pSpec.l]} />
              </mesh>
              <mesh position={[pCx + pSpec.w * 0.5 + 0.3, eRF + 1.1 + pDepth * 0.5, pCz]} material={mats.concrete}>
                <boxGeometry args={[0.8, pDepth, pSpec.l + 0.8]} />
              </mesh>
              <mesh position={[pCx, eRF + 1.1 + pDepth * 0.5, pCz - pSpec.l * 0.5 - 0.3]} material={mats.concrete}>
                <boxGeometry args={[pSpec.w + 0.8, pDepth, 0.8]} />
              </mesh>
              {/* Crystal Acrylic West & South Infinity Pool Walls */}
              <mesh position={[pCx - pSpec.w * 0.5 - 0.1, eRF + 1.1 + pDepth * 0.5, pCz]} material={mats.acrylicPool}>
                <boxGeometry args={[0.24, pDepth - 0.28, pSpec.l + 0.1]} />
              </mesh>
              <mesh position={[pCx, eRF + 1.1 + pDepth * 0.5, pCz + pSpec.l * 0.5 + 0.1]} material={mats.acrylicPool}>
                <boxGeometry args={[pSpec.w + 0.1, pDepth - 0.28, 0.24]} />
              </mesh>
              <mesh ref={poolWaterRef} position={[pCx, eRF + 1.1 + pDepth - 0.22, pCz]} material={mats.poolWater}>
                <boxGeometry args={[pSpec.w - 0.1, 0.26, pSpec.l - 0.1]} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ===================== X-RAY STRUCTURAL FRAME & SUB-PLINTH FARIDPUR MEP ===================== */}
      {xray && (
        <group>
          {/* 11 Cost-Optimized BNBC Zone 2 Seismic Columns */}
          {state.geometry.columns.map((col) => {
            const isPool = col.grid === 'D' || col.grid === 'E';
            const isSpine = col.line.includes('Spine');
            const color = isPool ? '#f59e0b' : isSpine ? '#10b981' : '#f97316';
            const hFt = col.grid === 'A' ? eRF + wallHRF + 2.0 : eRF + 1.2;
            return (
              <mesh key={col.id} position={[wx(col.x_ft), hFt * 0.5, wz(col.y_ft)]}>
                <boxGeometry args={[col.size_in[0] / 12, hFt, col.size_in[1] / 12]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} />
              </mesh>
            );
          })}
          {/* Primary Transfer & Grade Beams */}
          {[e1F, e2F, eRF].map((elev) =>
            [yA, yC, yD, yE].map((gy) => {
              const isPoolRoof = elev >= eRF - 0.5 && (gy === yD || gy === yE);
              return (
                <mesh key={`${elev}-${gy}`} position={[wx(midX), elev - (isPoolRoof ? 0.9 : 0.65), wz(gy)]}>
                  <boxGeometry args={[coreW - 0.6, isPoolRoof ? 1.8 : 1.3, 1.0]} />
                  <meshStandardMaterial
                    color={isPoolRoof ? '#ef4444' : '#38bdf8'}
                    emissive={isPoolRoof ? '#b91c1c' : '#0284c7'}
                    emissiveIntensity={0.45}
                  />
                </mesh>
              );
            })
          )}
          {/* Sub-Plinth Faridpur Sanitation & Water MEP Chambers (Septic + Soak Pit + UGR) */}
          {mep && (
            <group>
              <mesh position={[wx(mep.septic_tank.x + mep.septic_tank.w * 0.5), -1.2, wz(mep.septic_tank.y + mep.septic_tank.h * 0.5)]}>
                <boxGeometry args={[mep.septic_tank.w, 5.5, mep.septic_tank.h]} />
                <meshStandardMaterial color="#f59e0b" emissive="#b45309" emissiveIntensity={0.6} transparent opacity={0.85} />
              </mesh>
              <mesh position={[wx(mep.soak_pit.cx), -2.2, wz(mep.soak_pit.cy)]}>
                <cylinderGeometry args={[mep.soak_pit.r, mep.soak_pit.r, 7.5, 20]} />
                <meshStandardMaterial color="#ea580c" emissive="#9a3412" emissiveIntensity={0.6} transparent opacity={0.85} />
              </mesh>
              <mesh position={[wx(mep.ugr.x + mep.ugr.w * 0.5), -1.3, wz(mep.ugr.y + mep.ugr.h * 0.5)]}>
                <boxGeometry args={[mep.ugr.w, 5.8, mep.ugr.h]} />
                <meshStandardMaterial color="#0ea5e9" emissive="#0369a1" emissiveIntensity={0.65} transparent opacity={0.88} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ===================== BMD FARIDPUR SSE 170° MONSOON BREEZE & STACK FLOW ===================== */}
      {showWind && (
        <group>
          {windGeos.map((w, idx) => (
            <group key={idx}>
              <mesh geometry={w.geo}>
                <meshBasicMaterial color={w.color} transparent opacity={0.82} />
              </mesh>
              <mesh position={w.end}>
                <sphereGeometry args={[0.65, 12, 12]} />
                <meshBasicMaterial color={w.color} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
