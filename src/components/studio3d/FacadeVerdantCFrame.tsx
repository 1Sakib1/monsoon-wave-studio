'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DesignState, FloorSlice } from '@/lib/types';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';
import { buildBimModel } from '@/lib/bimModel';

interface FacadeVerdantCFrameProps {
  state: DesignState;
  mats: StudioMaterialSet;
  slice: FloorSlice;
  cutaway: boolean;
  xray: boolean;
}

/** Lush Waterproofed Outdoor Cascading Tropical Planter (Monstera, Ferns & Trailing Vines) */
const CascadingPlanter: React.FC<{
  x0: number;
  x1: number;
  yFront: number;
  elevTop: number;
  mats: StudioMaterialSet;
  dense?: boolean;
}> = ({ x0, x1, yFront, elevTop, mats, dense = true }) => {
  const len = Math.abs(x1 - x0);
  const cx = wx((x0 + x1) * 0.5);
  const cz = wz(yFront + 0.55);
  const clusterCount = Math.max(4, Math.round(len / (dense ? 1.85 : 2.5)));

  return (
    <group>
      {/* Rich Dark Soil Bed inside Waterproofed EPDM Planter Trough */}
      <mesh position={[cx, elevTop - 0.12, cz]} material={mats.soilGround}>
        <boxGeometry args={[len - 0.3, 0.24, 1.1]} />
      </mesh>
      {/* Trailing Hanging Tropical Fern Curtain spilling gracefully over the stone fascia lip */}
      <mesh position={[cx, elevTop - 0.85, wz(yFront - 0.06)]} material={mats.fernCurtain}>
        <planeGeometry args={[len - 0.2, 2.35]} />
      </mesh>
      {/* Layered Upright Broadleaf Tropical Foliage Clusters (Boston Fern, Philodendron, Dwarf Kamini) */}
      {Array.from({ length: clusterCount }).map((_, i) => {
        const px = x0 + 0.65 + (i / Math.max(1, clusterCount - 1)) * Math.max(0.5, len - 1.3);
        const h = 1.65 + (i % 3) * 0.42;
        const rotY = (i * 1.17) % Math.PI;
        return (
          <group key={i} position={[wx(px), elevTop + h * 0.42, cz]}>
            <mesh rotation={[0.12, rotY, 0]} material={mats.canopyLeaf}>
              <planeGeometry args={[2.1, h]} />
            </mesh>
            <mesh rotation={[-0.1, rotY + Math.PI * 0.5, 0]} material={mats.canopyLeaf}>
              <planeGeometry args={[2.0, h * 0.92]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Sculptural Multi-Stemmed Plumeria / Courtyard Terrace Tree (2F Sky-Garden & 3F Roof Oculus Tree!) */
const SculpturalTerraceTree: React.FC<{
  x: number;
  y: number;
  elevBase: number;
  heightFt: number;
  canopyScale?: number;
  mats: StudioMaterialSet;
}> = ({ x, y, elevBase, heightFt, canopyScale = 1.0, mats }) => {
  const { trunkGeo, br1Geo, br2Geo, crownPts } = useMemo(() => {
    const h = heightFt;
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.28, h * 0.32, 0.14),
      new THREE.Vector3(-0.18, h * 0.66, -0.1),
      new THREE.Vector3(0.1, h * 0.88, 0.05),
    ]);
    const b1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.18, h * 0.42, 0.08),
      new THREE.Vector3(1.15 * canopyScale, h * 0.68, -0.55 * canopyScale),
      new THREE.Vector3(1.85 * canopyScale, h * 0.84, -0.75 * canopyScale),
    ]);
    const b2Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, h * 0.54, -0.06),
      new THREE.Vector3(-1.2 * canopyScale, h * 0.74, 0.5 * canopyScale),
      new THREE.Vector3(-1.75 * canopyScale, h * 0.9, 0.68 * canopyScale),
    ]);

    const crowns: [number, number, number, number][] = [
      [0.1, h * 0.92, 0.05, 4.4 * canopyScale],
      [1.75 * canopyScale, h * 0.86, -0.65 * canopyScale, 3.6 * canopyScale],
      [-1.65 * canopyScale, h * 0.9, 0.6 * canopyScale, 3.5 * canopyScale],
      [0.85 * canopyScale, h * 0.98, 0.85 * canopyScale, 3.3 * canopyScale],
      [-0.75 * canopyScale, h * 0.82, -0.85 * canopyScale, 3.1 * canopyScale],
    ];

    return {
      trunkGeo: new THREE.TubeGeometry(tCurve, 16, 0.24, 8, false),
      br1Geo: new THREE.TubeGeometry(b1Curve, 12, 0.14, 7, false),
      br2Geo: new THREE.TubeGeometry(b2Curve, 12, 0.13, 7, false),
      crownPts: crowns,
    };
  }, [heightFt, canopyScale]);

  return (
    <group position={[wx(x), elevBase, wz(y)]}>
      <mesh geometry={trunkGeo} material={mats.bark} castShadow />
      <mesh geometry={br1Geo} material={mats.bark} castShadow />
      <mesh geometry={br2Geo} material={mats.bark} castShadow />
      {crownPts.map(([cx, cy, cz, sz], idx) => (
        <group key={idx} position={[cx, cy, cz]}>
          {[0, 0.65, 1.35].map((ry, k) => (
            <mesh key={k} rotation={[0.18 * (k - 1), ry + idx * 0.5, 0.14 * (k - 1)]} material={mats.canopyLeaf} castShadow>
              <planeGeometry args={[sz, sz * 0.82]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** Helper: Horizontal slab in (wx(x), -wz(y)) with smooth rounded outer-left (+X, North) corner */
function makeRoundedLeftSlabGeo(
  xWest: number,
  xEast: number,
  yFront: number,
  yBack: number,
  radius: number,
  thickY: number
): THREE.BufferGeometry {
  const uW = wx(xWest);
  const uE = wx(xEast);
  const vF = -wz(yFront);
  const vB = -wz(yBack);
  const s = new THREE.Shape();
  s.moveTo(uW, vB);
  s.lineTo(uE, vB);
  s.lineTo(uE, vF - radius);
  s.quadraticCurveTo(uE, vF, uE - radius, vF);
  s.lineTo(uW, vF);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: thickY, bevelEnabled: false, curveSegments: 18 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** 1F Sculptural Curved-Outer / Splayed-Inner Cream-Travertine Left Funnel Cheek Wall */
function makeSplayedCurvedCheekGeo(
  xEastOuter: number,
  yFront: number,
  yBack: number,
  radius: number,
  noseWidth: number,
  splayReach: number,
  heightY: number
): THREE.BufferGeometry {
  const uE = wx(xEastOuter);
  const uNose = wx(xEastOuter - noseWidth);
  const uInnerBack = wx(xEastOuter - splayReach);
  const vF = -wz(yFront);
  const vB = -wz(yBack);
  const s = new THREE.Shape();
  s.moveTo(uE, vB);
  s.lineTo(uE, vF - radius);
  s.quadraticCurveTo(uE, vF, uE - radius, vF);
  s.lineTo(uNose, vF);
  s.lineTo(uInnerBack, vB);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: heightY, bevelEnabled: false, curveSegments: 18 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** 2F Splayed Diagonal Inner Grey-Stone Cheek Wall framing Plumeria Sky-Garden Terrace */
function makeSplayedStoneCheekGeo(
  xFrontEdge: number,
  xBackInner: number,
  yFront: number,
  yBack: number,
  heightY: number
): THREE.BufferGeometry {
  const uF = wx(xFrontEdge);
  const uB = wx(xBackInner);
  const vF = -wz(yFront);
  const vB = -wz(yBack);
  const s = new THREE.Shape();
  s.moveTo(uF, vB);
  s.lineTo(uF, vF);
  s.lineTo(uF - 0.55, vF);
  s.lineTo(uB, vB);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: heightY, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** 2F Left Vertical-Fluted Matte-Charcoal Front Box pierced cleanly by ONE tall vertical slot window (SL1) */
function makeFlutedWindowPanelGeo(
  widthFt: number,
  heightFt: number,
  winRelX0: number,
  winW: number,
  winBot: number,
  winTop: number,
  depthFt: number
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(widthFt, 0);
  s.lineTo(widthFt, heightFt);
  s.lineTo(0, heightFt);
  s.closePath();

  const h = new THREE.Path();
  h.moveTo(winRelX0, winBot);
  h.lineTo(winRelX0, winTop);
  h.lineTo(winRelX0 + winW, winTop);
  h.lineTo(winRelX0 + winW, winBot);
  h.closePath();
  s.holes.push(h);

  return new THREE.ExtrudeGeometry(s, { depth: depthFt, bevelEnabled: false });
}

/** Signature Flying Canopy Roof Deck & Wood Soffit with Authentic Organic Curved Cloud/Kidney Tree-Oculus Hole! */
function makeOculusCanopyGeos(
  xWest: number,
  xEast: number,
  yFront: number,
  yBack: number,
  pivotYFt: number,
  ocX: number,
  ocY: number
): { roofDeckGeo: THREE.BufferGeometry; woodSoffitGeo: THREE.BufferGeometry; rimTubeGeo: THREE.BufferGeometry } {
  const uW = wx(xWest);
  const uE = wx(xEast);
  // Local Z relative to pivot (so v = -(wz(y) - wz(pivotYFt)))
  const pivZ = wz(pivotYFt);
  const vF = -(wz(yFront) - pivZ);
  const vB = -(wz(yBack) - pivZ);

  // Smooth organic cloud / kidney oculus contour around the 3F right (West) rooftop tree!
  const cx = wx(ocX);
  const cv = -(wz(ocY) - pivZ);
  const ocPts2D = [
    new THREE.Vector2(cx - 3.0, cv - 0.5),
    new THREE.Vector2(cx - 2.6, cv + 1.5),
    new THREE.Vector2(cx - 0.6, cv + 2.2),
    new THREE.Vector2(cx + 1.4, cv + 1.55),
    new THREE.Vector2(cx + 3.2, cv + 1.85),
    new THREE.Vector2(cx + 3.55, cv + 0.15),
    new THREE.Vector2(cx + 2.35, cv - 1.55),
    new THREE.Vector2(cx + 0.35, cv - 1.75),
    new THREE.Vector2(cx - 1.75, cv - 2.0),
  ];
  const ocSpline = new THREE.SplineCurve([...ocPts2D, ocPts2D[0]]);
  const sampled = ocSpline.getPoints(48);

  const buildLayer = (thick: number) => {
    const s = new THREE.Shape();
    s.moveTo(uW, vB);
    s.lineTo(uE, vB);
    s.lineTo(uE, vF);
    s.lineTo(uW, vF);
    s.closePath();

    const hole = new THREE.Path();
    sampled.forEach((p, idx) => {
      if (idx === 0) hole.moveTo(p.x, p.y);
      else hole.lineTo(p.x, p.y);
    });
    hole.closePath();
    s.holes.push(hole);

    const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  };

  // Sculptural dark-charcoal inner rim collar tracing the organic oculus opening!
  const rimPts3D = sampled.map((p) => new THREE.Vector3(p.x, 0.24, -p.y));
  const rimCurve = new THREE.CatmullRomCurve3(rimPts3D, true);
  const rimTubeGeo = new THREE.TubeGeometry(rimCurve, 56, 0.14, 10, true);

  return {
    roofDeckGeo: buildLayer(0.38),
    woodSoffitGeo: buildLayer(0.14),
    rimTubeGeo,
  };
}

/**
 * MODEL C — V3: THE VERDANT C-FRAME VILLA (KTS SANG / S1.DESIGN "THE HOUSE 143" INSPIRED)
 * - GF: Slim bronze-charcoal cantilevered entry canopy w/ warm wood soffit & pin downlights + open 2-car RHD carport
 * - 1F: Iconic Rounded-Corner Cream-Travertine C-Frame Funnel Box w/ diagonal splayed inner wall, folding wood shutters & cascading planter
 * - 2F: Left Vertical-Fluted Matte-Charcoal Fin Box (w/ single tall slot window SL1) + Right Carved Grey-Stone Plumeria Sky-Garden Terrace
 * - 3F: Full-Width Cascading Planter Terrace + Frameless Glass Rail + Flying Wood-Soffit 75mm PUF Canopy Roof w/ Organic Curved Tree Oculus!
 */
export const FacadeVerdantCFrame: React.FC<FacadeVerdantCFrameProps> = ({
  state,
  mats,
  slice,
  cutaway,
  xray,
}) => {
  const bim = useMemo(() => buildBimModel(state, 'verdant_cframe'), [state]);
  const { env, parking } = bim;
  const { xW, xE, xSp, yA, yC, yD, yE, coreW, heights } = env;

  const eGF = PLINTH_Y;
  const e1F = eGF + heights.gf;
  const e2F = e1F + heights.f1;
  const eRF = e2F + heights.f2;
  const wallHRF = heights.roof - 0.9;
  const roofBaseY = eRF + wallHRF + 1.05;
  const midX = (xW + xE) * 0.5;
  const isPour = state.setback_id === 'pourashava';
  const westOutX = isPour ? 0.18 : 0.85;

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // Aligned East Wet-Wall boundary (2F NE Master Spa Bath 3 & 3F Spa Bath 5!)
  const xBath3W = isPour ? 16.0 : 15.2;

  // 1F Curved-Corner Cream-Travertine C-Frame geometry bounds
  const cBoxEastX = xE - (isPour ? 3.3 : 2.7);
  const cBoxWestX = xW - 0.3;
  const cBoxFrontY = yA - 3.0;
  const cBoxR = 1.85;

  // 2F Left Vertical-Fluted Matte-Charcoal Box bounds (wraps NE Master Spa Bath 3 xBath3W..xE!)
  const f2BoxX0 = xBath3W - 0.35;
  const f2BoxX1 = xE + 0.12;
  const f2BoxW = f2BoxX1 - f2BoxX0;
  const f2BoxH = heights.f2 + 0.65;
  const f2BoxYBot = e2F - 0.45;
  const f2BoxFrontY = yA - 3.15;
  const sl1X = xE - (isPour ? 3.2 : 2.8);
  const sl1RelX = sl1X - f2BoxX0;

  // 3F Oculus & Flying Canopy Roof parameters
  const ocX = xW + 4.35;
  const ocY = yA - 1.05;
  const roofPivotY = yA + 6.0;

  const {
    cBottomGeo,
    cTopGeo,
    cCheekGeo,
    splay2FGeo,
    flutedPanelGeo,
    roofDeckGeo,
    woodSoffitGeo,
    rimTubeGeo,
  } = useMemo(() => {
    const cBot = makeRoundedLeftSlabGeo(cBoxWestX, cBoxEastX, cBoxFrontY, yA + 0.15, cBoxR, 2.15);
    const cTop = makeRoundedLeftSlabGeo(cBoxWestX, cBoxEastX, cBoxFrontY, yA + 0.15, cBoxR, 1.45);
    const cChk = makeSplayedCurvedCheekGeo(cBoxEastX, cBoxFrontY, yA + 0.15, cBoxR, 2.15, 3.9, heights.f1 + 0.15);
    const sp2 = makeSplayedStoneCheekGeo(f2BoxX0, xBath3W - 2.55, yA - 2.65, yA + 0.15, heights.f2 + 0.1);
    const flP = makeFlutedWindowPanelGeo(f2BoxW, f2BoxH, sl1RelX, 1.5, 1.75, 9.65, 3.25);
    const oc = makeOculusCanopyGeos(xW - 1.25, xE + 1.1, yA - 4.15, yD + 1.1, roofPivotY, ocX, ocY);
    return {
      cBottomGeo: cBot,
      cTopGeo: cTop,
      cCheekGeo: cChk,
      splay2FGeo: sp2,
      flutedPanelGeo: flP,
      ...oc,
    };
  }, [cBoxWestX, cBoxEastX, cBoxFrontY, yA, heights.f1, heights.f2, f2BoxX0, xBath3W, f2BoxW, f2BoxH, sl1RelX, xW, xE, yD, roofPivotY, ocX, ocY]);

  if (xray) return null;

  const canopyFrontY = 2.25;
  const canopyDepth = yC - canopyFrontY;
  const frontPierY = parking.archFrontY + parking.archPortalDepth * 0.5;
  const ohtW = xE - xBath3W - 1.2;
  const ohtL = 6.2;
  const ohtH = 2.4;
  const ohtX = xBath3W + ohtW * 0.5 + 0.35;
  const ohtY = yC + 8.8;

  return (
    <group>
      {/* 1. GROUND FLOOR: SLIM BRONZE-CHARCOAL CANTILEVERED ENTRY CANOPY + WARM WOOD SOFFIT + PIN DOWNLIGHTS! */}
      <group>
        {/* Slim Matte-Charcoal / Dark-Bronze Cantilevered Entry Canopy Fascia */}
        <mesh position={[wx(midX), e1F - 0.08, wz((canopyFrontY + yC) * 0.5)]} material={mats.charcoalMetal} castShadow receiveShadow>
          <boxGeometry args={[coreW + 1.6, 0.54, canopyDepth]} />
        </mesh>
        {/* Warm Natural Slatted Wood-Plank Carport Canopy Underside Soffit */}
        <mesh position={[wx(midX), e1F - 0.38, wz((canopyFrontY + yC) * 0.5)]} material={mats.teakSoffit}>
          <boxGeometry args={[coreW + 0.9, 0.1, canopyDepth - 0.5]} />
        </mesh>
        {/* Two Neat Rows of Warm Recessed Pin Downlights matching House 143 Reference */}
        {[-0.36, -0.18, 0, 0.18, 0.36].map((fx) =>
          [0.24, 0.56].map((fz) => (
            <mesh
              key={`v3-gf-dl-${fx}-${fz}`}
              position={[wx(midX + fx * 20), e1F - 0.45, wz(canopyFrontY + canopyDepth * fz)]}
              material={mats.ledWarm}
            >
              <cylinderGeometry args={[0.17, 0.17, 0.05, 10]} />
            </mesh>
          ))
        )}
        {/* Grounded Light-Stone Front Carport Piers (2'-8" deep ONLY -> ZERO wall blocking car doors behind!) */}
        {[parking.archX0 + 0.36, parking.archX1 - 0.36].map((px, idx) => (
          <mesh key={`v3-gf-pier-${idx}`} position={[wx(px), e1F * 0.5, wz(frontPierY)]} material={mats.concreteWarm} castShadow receiveShadow>
            <boxGeometry args={[0.78, e1F, parking.archPortalDepth]} />
          </mesh>
        ))}
        {/* Warm Wood Entry Accent Frame behind Carport aligned with East Reception Foyer Double Door D4 */}
        <mesh position={[wx(xSp + 3.8), eGF + 4.9, wz(yC - 0.45)]} material={mats.teakRich} castShadow>
          <boxGeometry args={[5.8, 9.6, 0.16]} />
        </mesh>
        <pointLight position={[wx((parking.archX0 + parking.archX1) * 0.5), e1F - 1.8, wz(canopyFrontY + canopyDepth * 0.45)]} color="#ffe0ad" intensity={38} distance={28} decay={1.5} />
      </group>

      {/* 2. SIGNATURE HOUSE 143 NORTH FRONT FACADE (1F CURVED C-FRAME · 2F FLUTED BOX & PLUMERIA · 3F OCULUS CANOPY!) */}
      {!cutaway && slice === 'all' && (
        <group>
          {/* --- A. FIRST FLOOR: ROUNDED-CORNER CREAM-TRAVERTINE SCULPTURAL C-FRAME FUNNEL BOX --- */}
          <group>
            {/* Bottom Cream-Travertine Planter Trough Band w/ Smooth Rounded Outer-Left Corner */}
            <mesh geometry={cBottomGeo} material={mats.travertineStone} position={[0, e1F + 0.08, 0]} castShadow receiveShadow />
            {/* Top Cream-Travertine Lintel Band w/ Matching Smooth Rounded Outer-Left Corner */}
            <mesh geometry={cTopGeo} material={mats.travertineStone} position={[0, e2F - 1.25, 0]} castShadow receiveShadow />
            {/* Sculpted Left Curved-Outer / Splayed-Inner Travertine Funnel Cheek Wall */}
            <mesh geometry={cCheekGeo} material={mats.travertineStone} position={[0, e1F + 0.08, 0]} castShadow receiveShadow />
            {/* Crisp Right (West) Vertical Cream-Travertine C-Frame Cheek Wall */}
            <mesh position={[wx(cBoxWestX + 0.36), (e1F + 0.08 + e2F + 0.2) * 0.5, wz((cBoxFrontY + yA + 0.15) * 0.5)]} material={mats.travertineStone} castShadow receiveShadow>
              <boxGeometry args={[0.72, heights.f1 + 0.12, yA - cBoxFrontY + 0.15]} />
            </mesh>
            {/* Warm Wood-Plank Ceiling Soffit inside C-Frame Recess + 4 Warm Recessed Pin Downlights */}
            <mesh position={[wx((cBoxWestX + cBoxEastX - 2.4) * 0.5), e2F - 1.3, wz((cBoxFrontY + yA) * 0.5)]} material={mats.teakSoffit}>
              <boxGeometry args={[cBoxEastX - cBoxWestX - 3.1, 0.12, yA - cBoxFrontY - 0.35]} />
            </mesh>
            {[0.22, 0.42, 0.62, 0.82].map((f) => (
              <mesh key={`cf-dl-${f}`} position={[wx(cBoxWestX + 1.0 + (cBoxEastX - cBoxWestX - 4.2) * f), e2F - 1.38, wz(cBoxFrontY + 1.35)]} material={mats.ledWarm}>
                <cylinderGeometry args={[0.16, 0.16, 0.05, 10]} />
              </mesh>
            ))}
            {/* Folding Vertical Warm-Wood Louver Shutters flanking BOTH jambs of recessed 1F Sliders */}
            {[
              { sx: xW + 1.25, rot: 0.46 },
              { sx: xBath3W - 2.25, rot: -0.46 },
            ].map((sh, idx) => (
              <group key={`shutter-${idx}`} position={[wx(sh.sx), e1F + 5.65, wz(yA - 0.65)]} rotation={[0, sh.rot, 0]}>
                <mesh material={mats.teakRich} castShadow>
                  <boxGeometry args={[1.95, 8.75, 0.14]} />
                </mesh>
                <mesh position={[0, 0, -0.02]} material={mats.walnutSlat}>
                  <boxGeometry args={[1.65, 8.35, 0.16]} />
                </mesh>
              </group>
            ))}
            {/* Frameless Low Glass Safety Strip behind 1F Cascading Tropical Planter */}
            <mesh position={[wx((cBoxWestX + cBoxEastX - 2.3) * 0.5), e1F + 3.05, wz(cBoxFrontY + 0.95)]} material={mats.railingGlass}>
              <boxGeometry args={[cBoxEastX - cBoxWestX - 3.3, 1.65, 0.08]} />
            </mesh>
            {/* Overflowing Lush Green Tropical Planter Trough along 1F C-Frame Lip */}
            <CascadingPlanter x0={cBoxWestX + 0.7} x1={cBoxEastX - 2.25} yFront={cBoxFrontY + 0.15} elevTop={e1F + 2.22} mats={mats} />
          </group>

          {/* --- B. SECOND FLOOR: LEFT VERTICAL-FLUTED CHARCOAL FIN BOX + RIGHT PLUMERIA SKY-GARDEN TERRACE --- */}
          <group>
            {/* Left (East) Cantilevered Vertical-Fluted Matte-Charcoal Fin Box w/ Real SL1 Window Opening! */}
            <mesh
              geometry={flutedPanelGeo}
              material={mats.flutedCharcoal}
              position={[wx(f2BoxX0), f2BoxYBot, wz(f2BoxFrontY)]}
              castShadow
              receiveShadow
            />
            {/* Crisp 3D Vertical Charcoal Fin Ribs across Front Face (Skipping SL1 Window Span cleanly!) */}
            {Array.from({ length: Math.floor(f2BoxW / 0.46) }).map((_, ri) => {
              const rx = f2BoxX0 + 0.22 + ri * 0.46;
              const inWin = rx >= sl1X - 0.12 && rx <= sl1X + 1.62;
              if (inWin) return null;
              return (
                <mesh key={`vfin-${ri}`} position={[wx(rx), f2BoxYBot + f2BoxH * 0.5, wz(f2BoxFrontY - 0.08)]} material={mats.charcoalMetal} castShadow>
                  <boxGeometry args={[0.11, f2BoxH - 0.05, 0.16]} />
                </mesh>
              );
            })}
            {/* Deep Dark-Framed Picture Window SL1 inside Fluted Charcoal Box */}
            <group position={[wx(sl1X + 0.75), f2BoxYBot + 5.7, wz(f2BoxFrontY + 0.45)]}>
              <mesh material={mats.interiorGlowGlass}>
                <boxGeometry args={[1.42, 7.8, 0.1]} />
              </mesh>
              <mesh position={[0, -3.9, -0.25]} material={mats.charcoalMetal}>
                <boxGeometry args={[1.56, 0.14, 0.65]} />
              </mesh>
              <mesh position={[0, 3.9, -0.25]} material={mats.charcoalMetal}>
                <boxGeometry args={[1.56, 0.14, 0.65]} />
              </mesh>
            </group>

            {/* Right (West) Deeply Carved Grey-Stone Sky-Garden Terrace (Opening off 202 sf King Master Bed 3!) */}
            {/* Bold Grey-Stone Right Wall Cheek + Top Lintel Beam */}
            <mesh position={[wx(xW - 0.02), (e2F + eRF + 1.05) * 0.5, wz((yA - 2.65 + yA + 0.15) * 0.5)]} material={mats.concreteWarm} castShadow receiveShadow>
              <boxGeometry args={[0.68, heights.f2 + 1.05, 2.85]} />
            </mesh>
            <mesh position={[wx((xW - 0.35 + f2BoxX0) * 0.5), eRF + 0.55, wz((yA - 2.65 + yA + 0.15) * 0.5)]} material={mats.concreteWarm} castShadow receiveShadow>
              <boxGeometry args={[f2BoxX0 - xW + 0.4, 1.15, 2.85]} />
            </mesh>
            {/* Splayed Diagonal Inner Grey-Stone Cheek Wall on Left of 2F Terrace */}
            <mesh geometry={splay2FGeo} material={mats.concreteWarm} position={[0, e2F + 0.05, 0]} castShadow receiveShadow />
            {/* Warm Wood-Plank Soffit + Recessed Downlights inside 2F Plumeria Loggia */}
            <mesh position={[wx((xW + f2BoxX0 - 1.2) * 0.5), eRF - 0.06, wz((yA - 2.5 + yA) * 0.5)]} material={mats.teakSoffit}>
              <boxGeometry args={[f2BoxX0 - xW - 1.8, 0.12, 2.45]} />
            </mesh>
            {[0.25, 0.55, 0.82].map((f) => (
              <mesh key={`f2-dl-${f}`} position={[wx(xW + 0.8 + (f2BoxX0 - xW - 2.6) * f), eRF - 0.14, wz(yA - 1.25)]} material={mats.ledWarm}>
                <cylinderGeometry args={[0.16, 0.16, 0.05, 10]} />
              </mesh>
            ))}
            {/* 2F Terrace Frameless Glass Balustrade + Lush Cascading Planter + Living Plumeria Tree! */}
            <mesh position={[wx((xW + 0.25 + f2BoxX0 - 0.35) * 0.5), e2F + 2.35, wz(yA - 2.52)]} material={mats.railingGlass}>
              <boxGeometry args={[f2BoxX0 - xW - 0.65, 3.1, 0.08]} />
            </mesh>
            <mesh position={[wx((xW + 0.25 + f2BoxX0 - 0.35) * 0.5), e2F + 3.92, wz(yA - 2.52)]} material={mats.charcoalMetal}>
              <boxGeometry args={[f2BoxX0 - xW - 0.6, 0.08, 0.12]} />
            </mesh>
            <CascadingPlanter x0={xW + 0.35} x1={f2BoxX0 - 0.55} yFront={yA - 2.55} elevTop={e2F + 0.9} mats={mats} />
            {/* Sculptural 2F Frangipani / Plumeria Courtyard Tree */}
            <SculpturalTerraceTree x={xW + 4.35} y={yA - 1.15} elevBase={e2F + 0.85} heightFt={9.2} canopyScale={0.95} mats={mats} />
          </group>

          {/* --- C. THIRD FLOOR: FULL-WIDTH CASCADING GREEN TERRACE + FLYING WOOD-SOFFIT OCULUS CANOPY ROOF! --- */}
          <group>
            {/* Full-Width Grey-Stone Cascading Planter Fascia Beam spanning xW..xE */}
            <mesh position={[wx(midX), eRF + 0.65, wz((yA - 2.65 + yA + 0.15) * 0.5)]} material={mats.concreteWarm} castShadow receiveShadow>
              <boxGeometry args={[coreW + 0.45, 1.35, 2.85]} />
            </mesh>
            {/* Side Light-Stone Parapet Cheeks flanking 3F Terrace */}
            {[xW - 0.02, xE + 0.02].map((px, idx) => (
              <mesh key={`f3-par-${idx}`} position={[wx(px), eRF + 3.15, wz(yA - 2.25)]} material={mats.concreteWarm} castShadow>
                <boxGeometry args={[0.68, 4.4, 0.95]} />
              </mesh>
            ))}
            {/* Continuous Full-Width Frameless Glass Balustrade + Overflowing Tropical Planter */}
            <mesh position={[wx(midX), eRF + 2.95, wz(yA - 2.52)]} material={mats.railingGlass}>
              <boxGeometry args={[coreW - 0.4, 3.2, 0.08]} />
            </mesh>
            <mesh position={[wx(midX), eRF + 4.58, wz(yA - 2.52)]} material={mats.charcoalMetal}>
              <boxGeometry args={[coreW - 0.35, 0.08, 0.12]} />
            </mesh>
            <CascadingPlanter x0={xW + 0.35} x1={xE - 0.35} yFront={yA - 2.55} elevTop={eRF + 1.35} mats={mats} />

            {/* 3F Sculptural Courtyard Tree Rising Straight Up Through the Curved Roof Oculus! */}
            <SculpturalTerraceTree x={ocX} y={ocY} elevBase={eRF + 1.25} heightFt={13.0} canopyScale={1.08} mats={mats} />
          </group>
        </group>
      )}

      {/* 3. WEST MAIN-ROAD LANDMARK ELEVATION: 3-STORY U-STAIRCASE LANTERN + 2F SW SUNSET BALCONY + OPEN 3F LAP POOL SHOWCASE (-71.2% HEAT!) */}
      {showF2 && (
        <group>
          {/* 2F SW Bed 4 Sunset Balcony (y = yD + 1.2 .. yE - 3.3, 1:1 synced to BIM west2fBed4Balc!) */}
          <mesh position={[wx((westOutX + xW) * 0.5), e2F + 0.44, wz((yD + 1.2 + yE - 3.3) * 0.5)]} material={mats.concreteWarm} castShadow receiveShadow>
            <boxGeometry args={[xW - westOutX + 0.18, 0.88, yE - yD - 4.5]} />
          </mesh>
          <mesh position={[wx(westOutX + 0.08), e2F + 2.45, wz((yD + 1.2 + yE - 3.3) * 0.5)]} material={mats.railingGlass}>
            <boxGeometry args={[0.08, 3.15, yE - yD - 4.6]} />
          </mesh>
          <mesh position={[wx(westOutX + 0.08), e2F + 4.05, wz((yD + 1.2 + yE - 3.3) * 0.5)]} material={mats.charcoalMetal}>
            <boxGeometry args={[0.12, 0.08, yE - yD - 4.5]} />
          </mesh>
        </group>
      )}
      {showRoof && (
        <group>
          {/* 3F NW Penthouse Terrace (y = yA + 1.0 .. yC - 1.0; South 3F edge left OPEN for glowing 13'-6" West-Edge Lap Pool!) */}
          <mesh position={[wx((westOutX + xW) * 0.5), eRF + 0.44, wz((yA + 1.0 + yC - 1.0) * 0.5)]} material={mats.concreteWarm} castShadow receiveShadow>
            <boxGeometry args={[xW - westOutX + 0.18, 0.88, yC - yA - 2.0]} />
          </mesh>
          <mesh position={[wx(westOutX + 0.08), eRF + 2.45, wz((yA + 1.0 + yC - 1.0) * 0.5)]} material={mats.railingGlass}>
            <boxGeometry args={[0.08, 3.15, yC - yA - 2.1]} />
          </mesh>
          <mesh position={[wx(westOutX + 0.08), eRF + 4.05, wz((yA + 1.0 + yC - 1.0) * 0.5)]} material={mats.charcoalMetal}>
            <boxGeometry args={[0.12, 0.08, yC - yA - 2.0]} />
          </mesh>
        </group>
      )}
      {slice === 'all' && (
        <group>
          {/* Crisp Travertine & Architectural Stone Slab-Edge Ribbons along West Main-Road Elevation */}
          {[e1F, e2F, eRF].map((elev, idx) => (
            <mesh key={`v3-w-band-${idx}`} position={[wx(xW - 0.16), elev + 0.44, wz((yA + yE) * 0.5)]} material={idx === 0 ? mats.travertineStone : mats.concreteWarm} castShadow>
              <boxGeometry args={[0.62, 0.9, yE - yA + 0.5]} />
            </mesh>
          ))}
          {/* SIGNATURE 3-STORY ILLUMINATED VERTICAL WALNUT-LOUVERED U-STAIRCASE LANTERN (y = 21.8..33.2 — flush to sloped 5.2° canopy soffit!) */}
          <group>
            {/* Dark Charcoal Architectural Lantern Frame (GF -> Sloped 3F Roof Soffit) */}
            {[21.8, 33.2].map((fy, idx) => {
              const topY = roofBaseY - (fy - roofPivotY) * Math.tan(THREE.MathUtils.degToRad(5.2)) - 0.08;
              const h = topY - eGF;
              return (
                <mesh key={`lan-jamb-${idx}`} position={[wx(xW - 0.32), eGF + h * 0.5, wz(fy)]} material={mats.charcoalMetal} castShadow>
                  <boxGeometry args={[0.56, h, 0.24]} />
                </mesh>
              );
            })}
            {/* Rhythmic Vertical Walnut Thermal-Buffer Louver Fins flush under sloped flying wood soffit */}
            {Array.from({ length: 13 }).map((_, si) => {
              const fy = 22.3 + si * 0.86;
              const topY = roofBaseY - (fy - roofPivotY) * Math.tan(THREE.MathUtils.degToRad(5.2)) - 0.14;
              const botY = eGF + 1.0;
              const h = topY - botY;
              return (
                <mesh
                  key={`lan-fin-${si}`}
                  position={[wx(xW - 0.42), botY + h * 0.5, wz(fy)]}
                  material={si % 3 === 0 ? mats.charcoalMetal : mats.walnutSlat}
                  castShadow
                >
                  <boxGeometry args={[0.42, h, 0.12]} />
                </mesh>
              );
            })}
            {/* Warm Vertical Architectural LED Grazing Strips inside U-Staircase Lantern */}
            {[22.05, 32.95].map((fy, idx) => {
              const topY = roofBaseY - (fy - roofPivotY) * Math.tan(THREE.MathUtils.degToRad(5.2)) - 0.25;
              const botY = eGF + 0.6;
              const h = topY - botY;
              return (
                <mesh key={`lan-led-${idx}`} position={[wx(xW - 0.22), botY + h * 0.5, wz(fy)]} material={mats.ledWarm}>
                  <boxGeometry args={[0.08, h, 0.08]} />
                </mesh>
              );
            })}
          </group>
          {/* Accent Walnut Fins framing North Living/Master Bay (y = 16.5..18.5, flush to sloped soffit) */}
          {Array.from({ length: 4 }).map((_, si) => {
            const fy = 16.6 + si * 0.48;
            const topY = roofBaseY - (fy - roofPivotY) * Math.tan(THREE.MathUtils.degToRad(5.2)) - 0.15;
            const botY = e1F + 0.9;
            const h = topY - botY;
            return (
              <mesh key={`v3-w-nfin-${si}`} position={[wx(xW - 0.36), botY + h * 0.5, wz(fy)]} material={mats.walnutSlat} castShadow>
                <boxGeometry args={[0.34, h, 0.11]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 4. SOUTH REAR ZEN CASCADE REFLECTING WATER BASIN & STACKED-STONE WATERFALL VERANDA (COOLING SSE 170° BREEZE!) */}
      <group>
        <mesh position={[wx(midX), eGF + 0.35, wz(yE + 1.65)]} material={mats.basaltMatte} receiveShadow>
          <boxGeometry args={[coreW - 0.6, 0.7, 3.1]} />
        </mesh>
        <mesh position={[wx(midX), eGF + 0.74, wz(yE + 1.65)]} material={mats.poolWater}>
          <boxGeometry args={[coreW - 1.4, 0.14, 2.3]} />
        </mesh>
        <mesh position={[wx(midX), eGF + 4.4, wz(yE + 3.05)]} material={mats.basaltMatte} castShadow>
          <boxGeometry args={[10.5, 7.2, 0.55]} />
        </mesh>
        <mesh position={[wx(midX), eGF + 4.0, wz(yE + 2.74)]} material={mats.poolWater}>
          <boxGeometry args={[6.2, 6.2, 0.08]} />
        </mesh>
        <mesh position={[wx(midX), eGF + 0.85, wz(yE + 2.72)]} material={mats.ledWarm}>
          <boxGeometry args={[6.4, 0.12, 0.18]} />
        </mesh>
        {[
          { show: showF1, elev: e1F },
          { show: showF2, elev: e2F },
          { show: showRoof, elev: eRF },
        ].map(
          (item, idx) =>
            item.show && (
              <group key={`v3-s-balc-${idx}`}>
                <mesh position={[wx(midX), item.elev + 0.44, wz(yE + 1.55)]} material={mats.concreteWarm} castShadow receiveShadow>
                  <boxGeometry args={[coreW - 0.3, 0.88, 3.2]} />
                </mesh>
                <mesh position={[wx(midX), item.elev - 0.04, wz(yE + 1.55)]} material={mats.teakSoffit}>
                  <boxGeometry args={[coreW - 0.7, 0.1, 2.8]} />
                </mesh>
                <mesh position={[wx(midX), item.elev + 2.48, wz(yE + 3.05)]} material={mats.railingGlass}>
                  <boxGeometry args={[coreW - 0.5, 3.15, 0.08]} />
                </mesh>
                <mesh position={[wx(midX), item.elev + 4.08, wz(yE + 3.05)]} material={mats.charcoalMetal}>
                  <boxGeometry args={[coreW - 0.45, 0.08, 0.12]} />
                </mesh>
              </group>
            )
        )}
      </group>

      {/* 5. FLYING THIN-EDGE WOOD-SOFFIT 75mm PUF CANOPY ROOF w/ ORGANIC CURVED TREE OCULUS (-40T · -৳10.8L!) */}
      {showRoof && slice === 'all' && (
        <group>
          {/* Upward-Tilted (+5.2° North Lift) Thin-Edge Canopy Roof w/ Real Freeform Curved Cloud/Kidney Oculus Cutout! */}
          <group position={[0, roofBaseY, wz(roofPivotY)]} rotation={[THREE.MathUtils.degToRad(5.2), 0, 0]}>
            {/* Upper Matte-Charcoal Insulated 75mm PUF Roof Deck & Crisp Thin Edge */}
            <mesh geometry={roofDeckGeo} material={mats.charcoalMetal} position={[0, 0.14, 0]} castShadow receiveShadow />
            {/* Lower Warm Natural Wood-Plank Soffit (Exact Same Organic Hole — Zero Blocking Mesh!) */}
            <mesh geometry={woodSoffitGeo} material={mats.teakSoffit} position={[0, 0, 0]} />
            {/* Sculpted Dark-Charcoal Curved Inner Oculus Collar Rim */}
            <mesh geometry={rimTubeGeo} material={mats.charcoalMetal} />
            {/* Warm Recessed Pin Downlights across Front Flying Wood Soffit */}
            {[-7.0, -3.5, 0.5, 5.0, 8.2].map((dx, i) => (
              <mesh key={`rf-dl-${i}`} position={[dx, -0.05, wz(yA - 2.95) - wz(roofPivotY)]} material={mats.ledWarm}>
                <cylinderGeometry args={[0.18, 0.18, 0.05, 10]} />
              </mesh>
            ))}
          </group>

          {/* 20° True-South 6.38 kW Bifacial Solar Array Mounted Cleanly Behind North Tree Oculus (0% Tree Shade!) */}
          {[0, 1].map((row) => {
            const nCols = row === 0 ? 6 : 5;
            const pvW = 2.65;
            const rowW = nCols * (pvW + 0.18) - 0.18;
            const rowZ = yA + 10.2 + row * 7.4;
            return (
              <group
                key={`v3-pv-${row}`}
                position={[wx(midX), roofBaseY + 1.45 - row * 0.55, wz(rowZ)]}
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
          <group position={[wx(ohtX), roofBaseY - 0.8, wz(ohtY)]}>
            <mesh position={[0, ohtH * 0.5, 0]} material={mats.concreteWarm} castShadow>
              <boxGeometry args={[ohtW, ohtH, ohtL]} />
            </mesh>
            <mesh position={[0, ohtH + 0.07, 0]} material={mats.charcoalMetal}>
              <boxGeometry args={[ohtW + 0.18, 0.12, ohtL + 0.18]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
