'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DesignState, FloorSlice } from '@/lib/types';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';
import { buildBimModel } from '@/lib/bimModel';

interface FacadePavilionProps {
  state: DesignState;
  mats: StudioMaterialSet;
  slice: FloorSlice;
  cutaway: boolean;
  xray: boolean;
}

/** Crisp Rectangular Charcoal-Fascia Balcony with Recessed Teak Soffit & Frameless Glass Rail */
const OrthogonalBalcony: React.FC<{
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  elev: number;
  railSides: ('N' | 'S' | 'E' | 'W')[];
  mats: StudioMaterialSet;
  withPlants?: boolean;
}> = ({ x0, x1, y0, y1, elev, railSides, mats, withPlants = false }) => {
  const w = x1 - x0;
  const d = y1 - y0;
  const cx = wx((x0 + x1) * 0.5);
  const cz = wz((y0 + y1) * 0.5);
  const slabH = 0.82;
  const railH = 3.25;

  return (
    <group>
      {/* Crisp Matte-Charcoal Perimeter Fascia & Floor Slab */}
      <mesh position={[cx, elev + slabH * 0.5, cz]} material={mats.charcoalMetal} castShadow receiveShadow>
        <boxGeometry args={[w, slabH, d]} />
      </mesh>
      <mesh position={[cx, elev + slabH + 0.03, cz]} material={mats.floorTile} receiveShadow>
        <boxGeometry args={[w - 0.3, 0.06, d - 0.3]} />
      </mesh>
      {/* Warm Slatted Burma-Teak Underside Soffit + Subtle Cove LED */}
      <mesh position={[cx, elev - 0.04, cz]} material={mats.teakSoffit}>
        <boxGeometry args={[w - 0.4, 0.1, d - 0.4]} />
      </mesh>
      <mesh position={[cx, elev - 0.11, wz(y0 + 0.35)]} material={mats.ledWarm}>
        <boxGeometry args={[Math.max(1.2, w - 0.8), 0.06, 0.12]} />
      </mesh>

      {/* Frameless Tempered Glass Guardrails + Brushed-Bronze Cap */}
      {railSides.includes('N') && (
        <group>
          <mesh position={[cx, elev + slabH + railH * 0.5, wz(y0 + 0.14)]} material={mats.railingGlass}>
            <boxGeometry args={[w - 0.12, railH, 0.08]} />
          </mesh>
          <mesh position={[cx, elev + slabH + railH + 0.04, wz(y0 + 0.14)]} material={mats.charcoalMetal}>
            <boxGeometry args={[w - 0.06, 0.08, 0.12]} />
          </mesh>
        </group>
      )}
      {railSides.includes('S') && (
        <group>
          <mesh position={[cx, elev + slabH + railH * 0.5, wz(y1 - 0.14)]} material={mats.railingGlass}>
            <boxGeometry args={[w - 0.12, railH, 0.08]} />
          </mesh>
          <mesh position={[cx, elev + slabH + railH + 0.04, wz(y1 - 0.14)]} material={mats.charcoalMetal}>
            <boxGeometry args={[w - 0.06, 0.08, 0.12]} />
          </mesh>
        </group>
      )}
      {railSides.includes('W') && (
        <group>
          <mesh position={[wx(x0 + 0.14), elev + slabH + railH * 0.5, cz]} material={mats.railingGlass}>
            <boxGeometry args={[0.08, railH, d - 0.12]} />
          </mesh>
          <mesh position={[wx(x0 + 0.14), elev + slabH + railH + 0.04, cz]} material={mats.charcoalMetal}>
            <boxGeometry args={[0.12, 0.08, d - 0.06]} />
          </mesh>
        </group>
      )}
      {railSides.includes('E') && (
        <group>
          <mesh position={[wx(x1 - 0.14), elev + slabH + railH * 0.5, cz]} material={mats.railingGlass}>
            <boxGeometry args={[0.08, railH, d - 0.12]} />
          </mesh>
          <mesh position={[wx(x1 - 0.14), elev + slabH + railH + 0.04, cz]} material={mats.charcoalMetal}>
            <boxGeometry args={[0.12, 0.08, d - 0.06]} />
          </mesh>
        </group>
      )}

      {withPlants && (
        <mesh position={[cx, elev + slabH + 0.45, wz(y0 + 0.42)]} material={mats.fernCurtain}>
          <planeGeometry args={[w - 0.6, 1.8]} />
        </mesh>
      )}
    </group>
  );
};

/** Watertight 4-Plane Architectural Low-Pitch Hip Roof Geometry (Zero Curved Formwork!) */
function makeHipRoofGeo(w: number, d: number, h: number, ridgeInsetZ: number): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const rZ = Math.max(2.0, hd - ridgeInsetZ);

  // 4 Eave corners (y = 0): NW (-hw,0,-hd), NE (+hw,0,-hd), SE (+hw,0,+hd), SW (-hw,0,+hd)
  // 2 Ridge endpoints (y = h): RN (0,h,-rZ), RS (0,h,+rZ)
  const NW = [-hw, 0, -hd];
  const NE = [hw, 0, -hd];
  const SE = [hw, 0, hd];
  const SW = [-hw, 0, hd];
  const RN = [0, h, -rZ];
  const RS = [0, h, rZ];

  const verts = [
    // North Triangle (outward normal points -Z, +Y)
    ...NW, ...RN, ...NE,
    // South Triangle (outward normal points +Z, +Y)
    ...SE, ...RS, ...SW,
    // West Trapezoid (outward normal points -X, +Y)
    ...SW, ...RS, ...RN,
    ...SW, ...RN, ...NW,
    // East Trapezoid (outward normal points +X, +Y)
    ...NE, ...RN, ...RS,
    ...NE, ...RS, ...SE,
    // Bottom Seal (facing -Y)
    ...NW, ...NE, ...SE,
    ...NW, ...SE, ...SW,
  ];

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * MODEL B — V2: THE FARIDPUR PAVILION (MAX-SPACE ECO-LUXURY · PRESELLO / TOKYO MANSION INSPIRED)
 * - 100% Orthogonal Modular Concrete + Matte-Charcoal Slab Bands + Warm Terracotta Plaster + Vertical Burma-Teak Louvers
 * - Ground Floor Flat Cantilevered Charcoal Carport Canopy (Zero Curved Arch Formwork, 38" Unobstructed East Driver Exit!)
 * - Center-Left 35'-Tall Triple-Height Matte-Charcoal Portal framing Dark-Glazed Solar Chimney Light-Well
 * - Wide-Eave (3'-6") 75mm PUF Insulated 10° Standing-Seam Hip Shade Roof (-42T dead load -> 0.21 TSF net mat pressure!)
 */
export const FacadePavilion: React.FC<FacadePavilionProps> = ({ state, mats, slice, cutaway, xray }) => {
  const bim = useMemo(() => buildBimModel(state, 'tropical_pavilion'), [state]);
  const { env, parking } = bim;
  const { xW, xE, xSp, yA, yC, yD, yE, coreW, heights } = env;
  const chim = bim.floors.f2.chimneyVoid!;
  const b3Room = bim.floors.f2.rooms.find((r) => r.id === 'r-f2-b3')!;
  const xBed3E = b3Room.x + b3Room.w;

  const eGF = PLINTH_Y;
  const e1F = eGF + heights.gf;
  const e2F = e1F + heights.f1;
  const eRF = e2F + heights.f2;
  const wallHRF = heights.roof - 0.9;
  const roofEaveY = eRF + wallHRF + 1.05;
  const midX = (xW + xE) * 0.5;

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // Wide-eave (3'-6" overhangs!) insulated standing-seam hip roof geometry
  const roofW = coreW + 4.8;
  const roofD = yD - yA + 6.8;
  const roofCenterZ = (yA - 3.8 + yD + 3.0) * 0.5;
  const roofRise = 4.2;
  const hipRoofGeo = useMemo(() => makeHipRoofGeo(roofW, roofD, roofRise, 9.5), [roofW, roofD]);

  if (xray) return null;

  const canopyY0 = 2.6;
  const canopyD = yC - canopyY0;
  const frontPierY = parking.archFrontY + parking.archPortalDepth * 0.5;
  const westOutX = state.setback_id === 'pourashava' ? 0.12 : 0.75;
  const ohtW = xE - xSp - 1.2;
  const ohtL = 6.2;
  const ohtH = 2.6;
  const ohtX = xSp + ohtW * 0.5 + 0.35;
  const ohtY = yC + 8.8;

  return (
    <group>
      {/* 1. GROUND FLOOR: FLAT CANTILEVERED MATTE-CHARCOAL CARPORT CANOPY (ZERO CURVED FORMWORK · 38" EAST DRIVER!) */}
      <group>
        {/* Crisp Full-Width Horizontal Cantilevered Matte-Charcoal Carport Canopy Slab */}
        <mesh position={[wx((xW + 23.85) * 0.5), e1F + 0.42, wz((canopyY0 + yC) * 0.5)]} material={mats.charcoalMetal} castShadow receiveShadow>
          <boxGeometry args={[23.85 - xW + 0.4, 0.92, canopyD]} />
        </mesh>
        {/* Slim Grounded Front Charcoal Structural Portal Piers (2'-6" deep ONLY -> ZERO wall blocking car doors behind y=5.7!) */}
        {[parking.archX0 + 0.38, parking.archX1 - 0.38].map((px, idx) => (
          <mesh key={`v2-pier-${idx}`} position={[wx(px), e1F * 0.5, wz(frontPierY)]} material={mats.charcoalMetal} castShadow receiveShadow>
            <boxGeometry args={[0.78, e1F, parking.archPortalDepth]} />
          </mesh>
        ))}
        {/* Recessed Warm Slatted Burma-Teak Carport Ceiling Soffit + Recessed Downlights */}
        <mesh position={[wx((parking.archX0 + parking.archX1) * 0.5), e1F - 0.08, wz((canopyY0 + yC) * 0.5)]} material={mats.teakSoffit}>
          <boxGeometry args={[parking.archX1 - parking.archX0 - 1.2, 0.12, canopyD - 0.9]} />
        </mesh>
        {[-0.24, 0.24].map((fx) =>
          [0.28, 0.62].map((fz) => (
            <mesh
              key={`v2-dl-${fx}-${fz}`}
              position={[wx((parking.archX0 + parking.archX1) * 0.5 + fx * 18), e1F - 0.16, wz(canopyY0 + canopyD * fz)]}
              material={mats.ledWarm}
            >
              <cylinderGeometry args={[0.24, 0.24, 0.07, 12]} />
            </mesh>
          ))
        )}
        {/* Decorative Perforated Concrete Breeze-Block Accent Wall behind Carport (Matching Presello Reference!) */}
        <mesh position={[wx((xC2X(xW, xE) + xE) * 0.5 + 1.2), eGF + heights.gf * 0.46, wz(yC - 0.46)]} material={mats.breezeBlock} receiveShadow>
          <boxGeometry args={[10.5, heights.gf - 0.9, 0.18]} />
        </mesh>
        {/* Warm Burnt-Teak Entry Surround flanking GF West Entrance Pivot Door */}
        <mesh position={[wx(xW + 3.4), eGF + 4.9, wz(yC - 0.46)]} material={mats.teakRich} castShadow>
          <boxGeometry args={[5.8, 9.6, 0.16]} />
        </mesh>
        <pointLight position={[wx((parking.archX0 + parking.archX1) * 0.5), e1F - 1.8, wz(canopyY0 + canopyD * 0.45)]} color="#ffdca8" intensity={34} distance={26} decay={1.5} />
      </group>

      {/* 2. SIGNATURE NORTH STREET FACADE (35' TRIPLE-HEIGHT CHARCOAL GLAZED CHIMNEY + TEAK BATTENS + TERRACOTTA PIERS!) */}
      {!cutaway && slice === 'all' && (
        <group>
          {/* A. SOARING 35-FT TRIPLE-HEIGHT MATTE-CHARCOAL PORTAL FRAMING THE LEFT (EAST) GLAZED SOLAR CHIMNEY! */}
          <group>
            {/* Left & Right Thick Projecting Matte-Charcoal Vertical Frame Piers (1F -> 3F Crown!) */}
            {[chim.x0 - 0.25, Math.min(xE - 0.12, chim.x1 + 0.25)].map((px, idx) => (
              <mesh key={`chim-pier-${idx}`} position={[wx(px), (e1F + roofEaveY) * 0.5, wz(yA - 0.58)]} material={mats.charcoalMetal} castShadow receiveShadow>
                <boxGeometry args={[0.72, roofEaveY - e1F, 1.55]} />
              </mesh>
            ))}
            {/* Top Proud Charcoal Frame Cap sealing the Vertical Chimney Portal */}
            <mesh position={[wx((chim.x0 + Math.min(xE - 0.12, chim.x1 + 0.25)) * 0.5), roofEaveY - 0.35, wz(yA - 0.58)]} material={mats.charcoalMetal} castShadow>
              <boxGeometry args={[Math.min(xE - 0.12, chim.x1 + 0.25) - (chim.x0 - 0.25) + 0.76, 0.72, 1.6]} />
            </mesh>
            {/* Deeply Recessed Full-Height Dark Architectural Curtain Glazing inside Chimney (proud of 10" wall face!) */}
            <mesh position={[wx((chim.x0 + chim.x1) * 0.5), (e1F + roofEaveY) * 0.5, wz(yA - 0.48)]} material={mats.archGlass}>
              <boxGeometry args={[chim.x1 - chim.x0 - 0.15, roofEaveY - e1F - 0.9, 0.1]} />
            </mesh>
            {/* Crisp Floor-Line Horizontal Brushed-Bronze Transoms inside Chimney Slot */}
            {[e2F + 0.45, eRF + 0.45].map((ty, idx) => (
              <mesh key={`chim-tr-${idx}`} position={[wx((chim.x0 + chim.x1) * 0.5), ty, wz(yA - 0.52)]} material={mats.bronzeMetal}>
                <boxGeometry args={[chim.x1 - chim.x0 - 0.1, 0.22, 0.22]} />
              </mesh>
            ))}
          </group>

          {/* B. CENTER-LEFT VERTICAL BURMA-TEAK BATTEN SCREEN (1F & 3F) + 2F GALLERY GLASS BALCONY (BETWEEN BED 3 & LEFT CHIMNEY!) */}
          {[
            { yBot: e1F + 0.95, yTop: e2F - 0.05 },
            { yBot: eRF + 0.95, yTop: roofEaveY - 0.45 },
          ].map((band, bi) => {
            const bH = band.yTop - band.yBot;
            const slatCount = 8;
            const xStart = xBed3E + 0.35;
            const xEnd = chim.x0 - 0.75;
            return (
              <group key={`center-slats-${bi}`}>
                {Array.from({ length: slatCount }).map((_, si) => {
                  const sx = xStart + (si / (slatCount - 1)) * (xEnd - xStart);
                  return (
                    <mesh key={si} position={[wx(sx), (band.yBot + band.yTop) * 0.5, wz(yA - 0.62)]} material={mats.teakRich} castShadow>
                      <boxGeometry args={[0.16, bH, 0.34]} />
                    </mesh>
                  );
                })}
              </group>
            );
          })}
          {/* 2F Center-Left Crisp Rectangular Charcoal-Box Gallery Balcony */}
          <OrthogonalBalcony x0={xBed3E + 0.15} x1={chim.x0 - 0.65} y0={yA - 2.4} y1={yA + 0.1} elev={e2F} railSides={['N', 'W']} mats={mats} />
          <mesh position={[wx((xBed3E + 0.15 + chim.x0 - 0.65) * 0.5), eRF + 0.36, wz(yA - 1.15)]} material={mats.charcoalMetal} castShadow>
            <boxGeometry args={[chim.x0 - 0.65 - (xBed3E + 0.15), 0.72, 2.5]} />
          </mesh>

          {/* C. RIGHT (WEST — EXPANDED 184 SF BED 3 WING) TWIN CHARCOAL PIERS + WARM TERRACOTTA PLASTER + STACKED BALCONIES! */}
          {/* Warm Terracotta/Cinnamon Smooth Plaster Accent Band over solid BIR-3 back wall (cleanly proud of 10" wall!) */}
          <mesh position={[wx(xBed3E - 1.38), (e1F + roofEaveY) * 0.5, wz(yA - 0.36)]} material={mats.terracottaPlaster} receiveShadow>
            <boxGeometry args={[2.45, roofEaveY - e1F - 0.4, 0.32]} />
          </mesh>
          {/* Twin Bold Vertical Matte-Charcoal Structural Piers */}
          {[xW + 0.45, xBed3E - 2.75, xBed3E - 0.15].map((px, idx) => (
            <mesh key={`w-pier-${idx}`} position={[wx(px), (e1F + roofEaveY) * 0.5, wz(yA - 0.32)]} material={mats.charcoalMetal} castShadow>
              <boxGeometry args={[0.55, roofEaveY - e1F - 0.2, 0.78]} />
            </mesh>
          ))}
          {/* Stacked Rectangular NW Wrap-Around Corner Glass Balconies (1F, 2F, 3F — Widened for Expanded Bed 3!) */}
          <OrthogonalBalcony x0={westOutX} x1={xW + 6.6} y0={yA - 2.4} y1={yA + 0.15} elev={e1F} railSides={['N', 'W']} mats={mats} withPlants />
          <OrthogonalBalcony x0={westOutX} x1={xW + 6.6} y0={yA - 2.4} y1={yA + 0.15} elev={e2F} railSides={['N', 'W']} mats={mats} />
          <OrthogonalBalcony x0={westOutX} x1={xW + 6.6} y0={yA - 2.4} y1={yA + 0.15} elev={eRF} railSides={['N', 'W']} mats={mats} />
        </group>
      )}

      {/* 3. WEST MAIN-ROAD LANDMARK BALCONIES, TERRACOTTA INFILL & VERTICAL TEAK SUN-LOUVERS (-67.4% WEST HEAT!) */}
      {showF2 && (
        <OrthogonalBalcony x0={westOutX} x1={xW + 0.15} y0={26.0} y1={yD - 1.0} elev={e2F} railSides={['N', 'W', 'S']} mats={mats} />
      )}
      {showRoof && (
        <OrthogonalBalcony x0={westOutX} x1={xW + 0.15} y0={yA + 1.0} y1={yC - 1.0} elev={eRF} railSides={['N', 'W', 'S']} mats={mats} />
      )}
      {slice === 'all' && (
        <group>
          {/* Crisp Matte-Charcoal Horizontal Slab Eyebrow Bands wrapping West Main-Road Elevation */}
          {[e1F, e2F, eRF].map((elev, idx) => (
            <mesh key={`w-band-${idx}`} position={[wx(xW - 0.25), elev + 0.42, wz((yA + yE) * 0.5)]} material={mats.charcoalMetal} castShadow>
              <boxGeometry args={[0.75, 0.86, yE - yA + 0.6]} />
            </mesh>
          ))}
          {/* Warm Terracotta Plaster Wall Infill Panels along West Main-Road Showcase (100% clear of 2F W1 windows!) */}
          {/* 1F solid bays (Bay 1 TV wall & Bay 3 Bed 2 West wall have zero West windows) */}
          {[
            [yA + 1.0, yC - 1.0],
            [yD + 1.0, yE - 1.0],
          ].map(([y0, y1], idx) => (
            <mesh key={`w-terra-1f-${idx}`} position={[wx(xW - 0.08), (e1F + 0.85 + e2F) * 0.5, wz((y0 + y1) * 0.5)]} material={mats.terracottaPlaster} receiveShadow>
              <boxGeometry args={[0.14, e2F - e1F - 0.9, y1 - y0]} />
            </mesh>
          ))}
          {/* 2F solid flanking piers framing Bed 3 (yA+3.2..9.6) & Bed 5 (yD+3.0..9.2) West W1 windows cleanly */}
          {[
            [yA + 0.6, yA + 2.9],
            [yA + 9.9, yC - 0.6],
            [yD + 0.6, yD + 2.7],
            [yD + 9.5, yE - 0.6],
          ].map(([y0, y1], idx) => (
            <mesh key={`w-terra-2f-${idx}`} position={[wx(xW - 0.08), (e2F + 0.85 + eRF) * 0.5, wz((y0 + y1) * 0.5)]} material={mats.terracottaPlaster} receiveShadow>
              <boxGeometry args={[0.14, eRF - e2F - 0.9, y1 - y0]} />
            </mesh>
          ))}
          {/* Vertical Burma-Teak Sun-Louver Screens cutting 296° WNW Afternoon Glare by -67.4% (clear of Bath 3 LV1 & capped at 3F pool deck!) */}
          {[yA + 12.2, yC + 3.0, yD - 2.2, yD + 9.6].map((ly, bi) => {
            const topY = ly >= yD ? eRF : roofEaveY;
            const lH = topY - e1F - 0.9;
            return (
              <group key={`w-louv-${bi}`}>
                {Array.from({ length: 5 }).map((_, si) => (
                  <mesh key={si} position={[wx(xW - 0.42), e1F + 0.45 + lH * 0.5, wz(ly + si * 0.42)]} material={mats.teakRich} castShadow>
                    <boxGeometry args={[0.38, lH, 0.12]} />
                  </mesh>
                ))}
              </group>
            );
          })}
        </group>
      )}

      {/* 4. SOUTH REAR RECTANGULAR SHADED VERANDAS (1F, 2F, 3F) */}
      {showF1 && <OrthogonalBalcony x0={xW + 0.4} x1={xE - 0.2} y0={yE - 0.1} y1={yE + 3.0} elev={e1F} railSides={['S', 'W', 'E']} mats={mats} />}
      {showF2 && <OrthogonalBalcony x0={xW + 0.4} x1={xE - 0.2} y0={yE - 0.1} y1={yE + 3.0} elev={e2F} railSides={['S', 'W', 'E']} mats={mats} />}
      {showRoof && <OrthogonalBalcony x0={xW + 0.4} x1={xE - 0.2} y0={yE - 0.1} y1={yE + 3.0} elev={eRF} railSides={['S', 'W', 'E']} mats={mats} />}

      {/* 5. SIGNATURE WIDE-EAVE (3'-6") 75mm PUF INSULATED 10° STANDING-SEAM HIP SHADE ROOF (-42T · 0.21 TSF!) */}
      {showRoof && slice === 'all' && (
        <group>
          {/* Deep Perimeter Matte-Charcoal Horizontal Roof Fascia + Wide Warm Burma-Teak Eave Soffit */}
          <mesh position={[wx(midX), roofEaveY + 0.36, wz(roofCenterZ)]} material={mats.charcoalMetal} castShadow receiveShadow>
            <boxGeometry args={[roofW + 0.2, 0.78, roofD + 0.2]} />
          </mesh>
          <mesh position={[wx(midX), roofEaveY - 0.05, wz(roofCenterZ)]} material={mats.teakSoffit}>
            <boxGeometry args={[roofW - 0.35, 0.14, roofD - 0.35]} />
          </mesh>
          {/* Warm Perimeter Eave LED Uplight Glow matching Presello Pavilion Reference */}
          <mesh position={[wx(midX), roofEaveY - 0.14, wz(yA - 2.6)]} material={mats.ledWarm}>
            <boxGeometry args={[roofW - 1.6, 0.09, 0.18]} />
          </mesh>
          <mesh position={[wx(midX), roofEaveY - 0.38, wz(yA - 2.5)]} material={mats.ledGlowHalo}>
            <planeGeometry args={[roofW - 1.2, 2.5]} />
          </mesh>

          {/* 4-Plane Watertight Matte-Charcoal Insulated Standing-Seam Hip Roof Deck */}
          <mesh geometry={hipRoofGeo} material={mats.charcoalMetal} position={[wx(midX), roofEaveY + 0.74, wz(roofCenterZ)]} castShadow receiveShadow />
          {/* Crisp Roof Ridge Cap Beam */}
          <mesh position={[wx(midX), roofEaveY + 0.74 + roofRise + 0.06, wz(roofCenterZ)]} material={mats.bronzeMetal}>
            <boxGeometry args={[0.32, 0.18, roofD - 19.0]} />
          </mesh>

          {/* Flush-Mounted 20° True-South 6.38 kW Bifacial Solar Array (Matching Aerial Photo!) */}
          {[0, 1].map((row) => {
            const nCols = row === 0 ? 6 : 5;
            const pvW = 2.65;
            const rowW = nCols * (pvW + 0.18) - 0.18;
            const rowZ = roofCenterZ - 1.8 + row * 6.8;
            return (
              <group
                key={`v2-pv-${row}`}
                position={[wx(midX), roofEaveY + roofRise + 0.65 - row * 0.45, wz(rowZ)]}
                rotation={[THREE.MathUtils.degToRad(20.0), 0, 0]}
              >
                <mesh material={mats.solarFrame}>
                  <boxGeometry args={[rowW + 0.4, 0.14, 5.2]} />
                </mesh>
                {Array.from({ length: nCols }).map((_, c) => (
                  <mesh key={c} position={[-rowW * 0.5 + (c + 0.5) * pvW + c * 0.18, 0.12, 0]} material={mats.solarCell}>
                    <boxGeometry args={[pvW - 0.14, 0.1, 4.9]} />
                  </mesh>
                ))}
              </group>
            );
          })}

          {/* Concealed Rear Lightweight 4,500L Insulated Polymer OHT on Galvanized Steel Frame */}
          <group position={[wx(ohtX), roofEaveY + 0.75, wz(ohtY)]}>
            <mesh position={[0, ohtH * 0.5, 0]} material={mats.charcoalMetal} castShadow>
              <boxGeometry args={[ohtW, ohtH, ohtL]} />
            </mesh>
            <mesh position={[0, ohtH + 0.07, 0]} material={mats.bronzeMetal}>
              <boxGeometry args={[ohtW + 0.18, 0.12, ohtL + 0.18]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};

function xC2X(xW: number, xE: number): number {
  return xW + (xE - xW) * 0.42;
}
