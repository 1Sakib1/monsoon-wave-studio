'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DesignState, FloorSlice } from '@/lib/types';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';
import {
  BimBath,
  BimBed,
  BimFloorPlan,
  BimGfLStairSpec,
  BimRobe,
  BimUpperRibbonStairSpec,
  BimUStairSpec,
  BimWestGalleryStairSpec,
  buildBimModel,
} from '@/lib/bimModel';

interface InteriorAndStructureProps {
  state: DesignState;
  mats: StudioMaterialSet;
  slice: FloorSlice;
  cutaway: boolean;
  xray: boolean;
  showWind: boolean;
}

/** Floor slab with exact rectangular cutouts (aligned 4'-0" East staircase + 103 sf 23'-6" open-ceiling atrium) */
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

/** Clipped parallelogram extrusion in (z, y) extruded along X — strictly bounded in [0, riseH] so ZERO floor/slab poke! */
function makeClippedBandGeo(
  runLen: number,
  riseH: number,
  thickX: number,
  botOffset: number,
  topOffset: number,
  maxTopY = riseH
): THREE.BufferGeometry {
  const m = riseH / runLen;
  const clampY = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const samples = 24;
  const s = new THREE.Shape();
  // Forward along bottom edge (u: 0 -> runLen)
  for (let i = 0; i <= samples; i++) {
    const u = (i / samples) * runLen;
    const yb = clampY(m * u - botOffset, 0, maxTopY - 0.08);
    if (i === 0) s.moveTo(u, yb);
    else s.lineTo(u, yb);
  }
  // Return along top edge (u: runLen -> 0)
  for (let i = samples; i >= 0; i--) {
    const u = (i / samples) * runLen;
    const yt = clampY(m * u + topOffset, 0.08, maxTopY);
    s.lineTo(u, yt);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: thickX, bevelEnabled: false });
  // rotateY(-PI/2): local (u, v, d) -> world (-d, v, u), so u maps to +Z and d maps to -X
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/**
 * SCULPTED ARCH-TOP VERTICAL STAIRCASE LANCET WINDOW (W2A-W2D)
 * - Replaces boxy rectangular stair windows with rhythmic stepped arch-top vertical lancets.
 * - Includes exact concrete upper spandrel fill corners (ZERO gaps inside rectangular wall opening),
 *   a 4"-proud charcoal-aluminum arched drip-hood shadow-box, dark architectural glass, slim bronze mullions & warm sill glow.
 */
const ArchLancetWindow: React.FC<{
  wallOuterX: number;
  y: number;
  elevBottom: number;
  w: number;
  h: number;
  mats: StudioMaterialSet;
}> = ({ wallOuterX, y, elevBottom, w, h, mats }) => {
  const { spandrelLGeo, spandrelRGeo, frameGeo, glassGeo, rectH } = useMemo(() => {
    const hw = w * 0.5;
    const r = hw;
    const rH = Math.max(0.8, h - r);
    const frameT = 0.14;
    const rIn = Math.max(0.25, r - frameT);

    // Upper-Right (+Z) concrete spandrel corner filling rectangular wall opening cleanly
    const sR = new THREE.Shape();
    sR.moveTo(0, h);
    sR.lineTo(hw, h);
    sR.lineTo(hw, rH);
    sR.absarc(0, rH, r, 0, Math.PI / 2, false);
    sR.closePath();

    // Upper-Left (-Z) concrete spandrel corner filling rectangular wall opening cleanly
    const sL = new THREE.Shape();
    sL.moveTo(-hw, rH);
    sL.lineTo(-hw, h);
    sL.lineTo(0, h);
    sL.absarc(0, rH, r, Math.PI / 2, Math.PI, false);
    sL.closePath();

    // Proud sculpted arch shadow-box rim (4" drip-hood outside wall face!)
    const fS = new THREE.Shape();
    fS.moveTo(-hw, 0);
    fS.lineTo(hw, 0);
    fS.lineTo(hw, rH);
    fS.absarc(0, rH, r, 0, Math.PI, false);
    fS.closePath();
    const fH = new THREE.Path();
    fH.moveTo(-hw + frameT, frameT);
    fH.lineTo(hw - frameT, frameT);
    fH.lineTo(hw - frameT, rH);
    fH.absarc(0, rH, rIn, 0, Math.PI, false);
    fH.closePath();
    fS.holes.push(fH);

    // Recessed arched glazing pane
    const gS = new THREE.Shape();
    gS.moveTo(-hw + frameT * 0.85, frameT * 0.85);
    gS.lineTo(hw - frameT * 0.85, frameT * 0.85);
    gS.lineTo(hw - frameT * 0.85, rH);
    gS.absarc(0, rH, r - frameT * 0.85, 0, Math.PI, false);
    gS.closePath();

    const mk = (shape: THREE.Shape, depth: number) => {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 });
      g.rotateY(-Math.PI / 2);
      return g;
    };

    return {
      spandrelLGeo: mk(sL, 0.72),
      spandrelRGeo: mk(sR, 0.72),
      frameGeo: mk(fS, 1.02),
      glassGeo: mk(gS, 0.08),
      rectH: rH,
    };
  }, [w, h]);

  return (
    <group position={[0, elevBottom, wz(y)]}>
      {/* Flush Concrete Spandrel Corners sealing the rectangular cutout above the arch */}
      <mesh geometry={spandrelLGeo} material={mats.concrete} position={[wx(wallOuterX), 0, 0]} castShadow receiveShadow />
      <mesh geometry={spandrelRGeo} material={mats.concrete} position={[wx(wallOuterX), 0, 0]} castShadow receiveShadow />
      {/* 4"-Proud Charcoal-Aluminum Arched Shadow-Box Frame & Monsoon Drip-Hood */}
      <mesh geometry={frameGeo} material={mats.charcoalMetal} position={[wx(wallOuterX + 0.34), 0, 0]} castShadow />
      {/* Deeply Recessed Architectural Glazing */}
      <mesh geometry={glassGeo} material={mats.archGlass} position={[wx(wallOuterX - 0.16), 0, 0]} />
      {/* Slim Brushed-Bronze Center Mullion & Arch Spring-Line Transoms */}
      <mesh position={[wx(wallOuterX - 0.18), h * 0.5, 0]} material={mats.bronzeMetal}>
        <boxGeometry args={[0.14, h - 0.24, 0.07]} />
      </mesh>
      {[rectH, rectH * 0.5].map((ty, idx) => (
        <mesh key={idx} position={[wx(wallOuterX - 0.16), ty, 0]} material={mats.bronzeMetal}>
          <boxGeometry args={[0.14, 0.07, w - 0.26]} />
        </mesh>
      ))}
      {/* Subtle Warm Architectural Sill Uplight Strip */}
      <mesh position={[wx(wallOuterX + 0.12), 0.16, 0]} material={mats.ledWarm}>
        <boxGeometry args={[0.08, 0.05, w - 0.36]} />
      </mesh>
    </group>
  );
};

/**
 * SCULPTED RECESSED BATHROOM PRIVACY CAPSULE WINDOW (LV1: 2'-0" x 6'-2")
 * - Replaces dumpy square toilet vents with tall slender architectural shadow-boxes:
 *   Upper 56% frosted translucent privacy glass + Lower 44% outward-pitched Burma-teak monsoon rain louvers!
 */
const AestheticBathWindow: React.FC<{
  wallCenterX: number;
  y: number;
  elevBottom: number;
  w: number;
  h: number;
  isWest: boolean;
  mats: StudioMaterialSet;
}> = ({ wallCenterX, y, elevBottom, w, h, isWest, mats }) => {
  const dir = isWest ? -1 : 1;
  const cx = wx(wallCenterX + dir * 0.14);
  const cz = wz(y);
  const louverH = h * 0.44;
  const glassH = h - louverH - 0.28;
  const frameDepth = 0.98;
  const bladeCount = 7;

  return (
    <group>
      {/* Top & Bottom Proud Charcoal Shadow-Box Drip-Hoods */}
      <mesh position={[cx, elevBottom + h - 0.08, cz]} material={mats.charcoalMetal} castShadow>
        <boxGeometry args={[frameDepth, 0.16, w + 0.08]} />
      </mesh>
      <mesh position={[cx, elevBottom + 0.08, cz]} material={mats.bronzeMetal} castShadow>
        <boxGeometry args={[frameDepth, 0.16, w + 0.08]} />
      </mesh>
      {/* Left & Right Deep Shadow-Box Jambs */}
      {[-w * 0.5 + 0.07, w * 0.5 - 0.07].map((dz, idx) => (
        <mesh key={idx} position={[cx, elevBottom + h * 0.5, cz + dz]} material={mats.charcoalMetal} castShadow>
          <boxGeometry args={[frameDepth, h, 0.14]} />
        </mesh>
      ))}
      {/* Horizontal Brushed-Bronze Mid-Transom separating Frosted Glass & Teak Louvers */}
      <mesh position={[wx(wallCenterX + dir * 0.08), elevBottom + louverH + 0.14, cz]} material={mats.bronzeMetal}>
        <boxGeometry args={[0.78, 0.1, w - 0.24]} />
      </mesh>
      {/* Upper 56%: Recessed Frosted Translucent Privacy Glazing + Warm Diffuser Backing */}
      <mesh position={[wx(wallCenterX - dir * 0.08), elevBottom + louverH + 0.18 + glassH * 0.5, cz]} material={mats.railingGlass}>
        <boxGeometry args={[0.1, glassH, w - 0.26]} />
      </mesh>
      <mesh position={[wx(wallCenterX - dir * 0.16), elevBottom + louverH + 0.18 + glassH * 0.5, cz]} material={mats.interiorGlowGlass}>
        <boxGeometry args={[0.04, glassH - 0.12, w - 0.34]} />
      </mesh>
      {/* Lower 44%: 7 Outward-Sloped Burma-Teak Monsoon Privacy Louver Blades */}
      {Array.from({ length: bladeCount }).map((_, i) => {
        const by = elevBottom + 0.24 + ((i + 0.5) / bladeCount) * (louverH - 0.16);
        return (
          <mesh
            key={i}
            position={[wx(wallCenterX + dir * 0.12), by, cz]}
            rotation={[0, 0, dir * -0.58]}
            material={mats.teakRich}
            castShadow
          >
            <boxGeometry args={[0.52, 0.07, w - 0.28]} />
          </mesh>
        );
      })}
      {/* Backing Privacy Glass behind Louvers for AC & Dust Seal */}
      <mesh position={[wx(wallCenterX - dir * 0.14), elevBottom + 0.16 + louverH * 0.5, cz]} material={mats.archGlass}>
        <boxGeometry args={[0.06, louverH - 0.1, w - 0.26]} />
      </mesh>
    </group>
  );
};

/** Crisp dark-aluminum architectural glazing unit */
const SlidingGlazing: React.FC<{
  x: number;
  y: number;
  elevBottom: number;
  w: number;
  h: number;
  orient: 'H' | 'V';
  panels?: number;
  mats: StudioMaterialSet;
  warmTint?: boolean;
}> = ({ x, y, elevBottom, w, h, orient, panels = 3, mats, warmTint = false }) => {
  const isZ = orient === 'V';
  const cx = wx(x);
  const cz = wz(y);
  const cy = elevBottom + h * 0.5;

  return (
    <group>
      <mesh position={[cx, cy, cz]} material={warmTint ? mats.interiorGlowGlass : mats.archGlass}>
        <boxGeometry args={[isZ ? 0.1 : w - 0.2, h - 0.22, isZ ? w - 0.2 : 0.1]} />
      </mesh>
      {[elevBottom + 0.1, elevBottom + h - 0.1].map((ty, i) => (
        <mesh key={i} position={[cx, ty, cz]} material={mats.charcoalMetal}>
          <boxGeometry args={[isZ ? 0.36 : w, 0.2, isZ ? w : 0.36]} />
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
            <boxGeometry args={[isZ ? 0.24 : 0.15, h, isZ ? 0.15 : 0.24]} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * BESPOKE GROUND FLOOR SCULPTURAL L-SHAPED LOBBY STAIRCASE (GF -> 1F)
 * - Flight 1 climbs EAST along the solid North foyer wall (with flared floating Burma-teak entry steps + glass side rail)
 * - NE Panoramic Quarter-Landing bathed in daylight from the long East staircase glass window
 * - Flight 2 climbs SOUTH along the East glass wall, arriving at y = 33.8 (3'-9" CLEAR NORTH of Bath 1 & Bath 2 -> 11'-0" headroom!)
 */
const GfLobbyLStaircase: React.FC<{
  stair: BimGfLStairSpec;
  elevBottom: number;
  storyH: number;
  mats: StudioMaterialSet;
}> = ({ stair, elevBottom, storyH, mats }) => {
  const { f1X0, f1X1, f1Y0, f1Y1, f2X0, f2X1, f2Y0, f2Y1, f1Steps, f2Steps } = stair;
  const totalSteps = f1Steps + f2Steps;
  const riserH = storyH / totalSteps;
  const landY = elevBottom + f1Steps * riserH;
  const f1Cy = (f1Y0 + f1Y1) * 0.5;
  const f1W = f1Y1 - f1Y0 - 0.14;
  const f1Run = f1X1 - f1X0;
  const f1TreadD = f1Run / f1Steps;
  const f1Diag = Math.hypot(f1Run, f1Steps * riserH);
  const f1Pitch = Math.atan2(f1Steps * riserH, f1Run);

  const f2Cx = (f2X0 + f2X1) * 0.5;
  const f2W = f2X1 - f2X0 - 0.14;
  const f2Run = f2Y1 - f2Y0;
  const f2TreadD = f2Run / f2Steps;
  const f2Rise = f2Steps * riserH;
  const f2Diag = Math.hypot(f2Run, f2Rise);
  const f2Pitch = Math.atan2(f2Rise, f2Run);

  return (
    <group>
      {/* FLIGHT 1 (WEST -> EAST ALONG SOLID NORTH FOYER WALL: Sculptural Architectural Spine + Flared Starter Treads!) */}
      <mesh
        position={[wx((f1X0 + f1X1) * 0.5), elevBottom + f1Steps * riserH * 0.5 - 0.22, wz(f1Cy)]}
        rotation={[0, 0, f1Pitch]}
        material={mats.charcoalMetal}
        castShadow
      >
        <boxGeometry args={[f1Diag - 0.35, 0.52, 0.65]} />
      </mesh>
      {/* Sleek Glass Balustrade & Teak Handrail along South Open Side of Flight 1 */}
      <mesh
        position={[wx((f1X0 + f1X1) * 0.5), elevBottom + f1Steps * riserH * 0.5 + 3.05, wz(f1Y1 - 0.06)]}
        rotation={[0, 0, f1Pitch]}
        material={mats.teakRich}
      >
        <boxGeometry args={[f1Diag - 0.2, 0.12, 0.14]} />
      </mesh>
      {Array.from({ length: f1Steps }).map((_, s) => {
        const ty = elevBottom + (s + 0.85) * riserH;
        const tx = f1X0 + (s + 0.5) * f1TreadD;
        // First 2 steps flare gracefully South into the reception lobby for effortless grand access!
        const extraFlare = s === 0 ? 1.15 : s === 1 ? 0.55 : 0;
        const w = f1W + extraFlare;
        return (
          <group key={`gf-f1-${s}`}>
            <mesh position={[wx(tx), ty, wz(f1Cy + extraFlare * 0.5)]} material={mats.charcoalMetal} castShadow receiveShadow>
              <boxGeometry args={[f1TreadD + 0.1, 0.14, w]} />
            </mesh>
            <mesh position={[wx(tx), ty + 0.1, wz(f1Cy + extraFlare * 0.5)]} material={mats.teakRich} receiveShadow>
              <boxGeometry args={[f1TreadD - 0.04, 0.08, w - 0.14]} />
            </mesh>
            <mesh position={[wx(tx - f1TreadD * 0.36), ty - 0.08, wz(f1Cy + extraFlare * 0.5)]} material={mats.ledWarm}>
              <boxGeometry args={[0.07, 0.04, w - 0.35]} />
            </mesh>
            {s >= 2 && s % 2 === 0 && (
              <mesh position={[wx(tx), ty + 1.55, wz(f1Y1 - 0.06)]} material={mats.charcoalMetal}>
                <boxGeometry args={[0.06, 3.05, 0.06]} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* NE PANORAMIC CORNER QUARTER-LANDING (3'-6" x 3'-5" floating timber deck beside tall East window!) */}
      <group position={[wx(f2Cx), landY, wz(f1Cy)]}>
        <mesh position={[0, -0.16, 0]} material={mats.charcoalMetal} castShadow receiveShadow>
          <boxGeometry args={[f2W, 0.32, f1W]} />
        </mesh>
        <mesh position={[0, 0.05, 0]} material={mats.teakRich} receiveShadow>
          <boxGeometry args={[f2W - 0.12, 0.1, f1W - 0.12]} />
        </mesh>
      </group>

      {/* FLIGHT 2 (NORTH -> SOUTH ALONG EAST GLASS WINDOW -> Arrives cleanly at y = 33.8, 3'-9" clear of Bath 1/2!) */}
      {[f2Cx - f2W * 0.46, f2Cx + f2W * 0.46].map((sx, idx) => (
        <mesh
          key={`gf-f2-str-${idx}`}
          position={[wx(sx), landY + f2Rise * 0.5 - 0.18, wz((f2Y0 + f2Y1) * 0.5)]}
          rotation={[-f2Pitch, 0, 0]}
          material={mats.charcoalMetal}
          castShadow
        >
          <boxGeometry args={[0.13, 0.56, f2Diag - 0.3]} />
        </mesh>
      ))}
      {Array.from({ length: f2Steps }).map((_, s) => {
        const ty = landY + (s + 0.85) * riserH;
        const tz = f2Y0 + (s + 0.5) * f2TreadD;
        return (
          <group key={`gf-f2-${s}`}>
            <mesh position={[wx(f2Cx), ty, wz(tz)]} material={mats.charcoalMetal} castShadow receiveShadow>
              <boxGeometry args={[f2W, 0.14, f2TreadD + 0.08]} />
            </mesh>
            <mesh position={[wx(f2Cx), ty + 0.1, wz(tz)]} material={mats.teakRich}>
              <boxGeometry args={[f2W - 0.16, 0.08, f2TreadD - 0.04]} />
            </mesh>
            <mesh position={[wx(f2Cx), ty - 0.08, wz(tz - f2TreadD * 0.34)]} material={mats.ledWarm}>
              <boxGeometry args={[f2W - 0.4, 0.04, 0.07]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * BESPOKE FIRST-FLOOR CANTILEVERED TIMBER & FRAMELESS GLASS STAIRCASE (1F -> 2F)
 * - Clipped parallelogram concealed East wall stringer (ZERO floor/slab poke!)
 * - Sculpted thick floating Burma-teak & dark-steel cantilevered treads with under-tread warm LEDs
 * - Full-length continuous frameless tempered-glass balustrade from Step 1 starter post all the way to 2F slab!
 */
const CantileverGlassStaircase: React.FC<{
  stair: BimUpperRibbonStairSpec;
  elevBottom: number;
  storyH: number;
  mats: StudioMaterialSet;
}> = ({ stair, elevBottom, storyH, mats }) => {
  const { x0, x1, y0, y1, steps } = stair;
  const cx = (x0 + x1) * 0.5;
  const treadW = x1 - x0 - 0.14;
  const runLen = y1 - y0;
  const riserH = storyH / steps;
  const treadD = runLen / steps;
  const railX = x0 + 0.06;
  const ceilingUnderY = storyH - 0.12;
  const pitch = Math.atan2(storyH, runLen);

  // Clipped parallelogram East wall stringer & full Step-1-to-2F continuous frameless glass panel!
  const { wallStringerGeo, glassRailGeo, railSlopeLen, railMidU, railMidV } = useMemo(() => {
    const ws = makeClippedBandGeo(runLen, storyH, 0.18, 0.52, 0.04, storyH);
    const gr = makeClippedBandGeo(runLen, storyH, 0.07, 0.12, 3.12, ceilingUnderY);
    // Sloped bronze top cap from Step 1 (u = 0) up to where rail meets 2F slab underside (u = uMeet)
    const m = storyH / runLen;
    const uMeet = Math.min(runLen, (ceilingUnderY - 3.12) / m);
    const vStart = 3.12;
    const vEnd = Math.min(ceilingUnderY, m * uMeet + 3.12);
    const len = Math.hypot(uMeet, vEnd - vStart);
    return {
      wallStringerGeo: ws,
      glassRailGeo: gr,
      railSlopeLen: len,
      railMidU: uMeet * 0.5,
      railMidV: (vStart + vEnd) * 0.5,
    };
  }, [runLen, storyH, ceilingUnderY]);

  return (
    <group>
      {/* Concealed Clipped-Parallelogram Matte-Charcoal East Wall Anchor Stringer (ZERO slab poke!) */}
      <mesh
        geometry={wallStringerGeo}
        material={mats.charcoalMetal}
        position={[wx(x1 - 0.02), elevBottom, wz(y0)]}
        castShadow
      />
      {/* Full-Length Continuous Frameless Tempered-Glass Balustrade (Step 1 -> 2F Slab!) */}
      <mesh
        geometry={glassRailGeo}
        material={mats.railingGlass}
        position={[wx(railX + 0.035), elevBottom, wz(y0)]}
      />
      {/* Grounded Brushed-Bronze Starter Stanchion Post at Step 1 (Guards first steps cleanly!) */}
      <mesh position={[wx(railX), elevBottom + 1.58, wz(y0 + 0.06)]} material={mats.bronzeMetal} castShadow>
        <boxGeometry args={[0.1, 3.16, 0.1]} />
      </mesh>
      {/* Continuous Brushed-Bronze & Teak Top Handrail Cap from Step 1 to 2F Slab */}
      <mesh
        position={[wx(railX), elevBottom + railMidV + 0.04, wz(y0 + railMidU)]}
        rotation={[-pitch, 0, 0]}
        material={mats.bronzeMetal}
      >
        <boxGeometry args={[0.13, 0.1, railSlopeLen + 0.12]} />
      </mesh>
      {/* Cantilevered Floating Burma-Teak Treads + Recessed Under-Tread LEDs + Bronze Glass Standoffs */}
      {Array.from({ length: steps }).map((_, s) => {
        const ty = elevBottom + (s + 0.85) * riserH;
        const tz = y0 + (s + 0.5) * treadD;
        return (
          <group key={`f1-cant-${s}`}>
            <mesh position={[wx(cx + 0.04), ty - 0.04, wz(tz)]} material={mats.charcoalMetal} castShadow receiveShadow>
              <boxGeometry args={[treadW, 0.1, treadD + 0.06]} />
            </mesh>
            <mesh position={[wx(cx + 0.02), ty + 0.08, wz(tz)]} material={mats.teakRich} castShadow receiveShadow>
              <boxGeometry args={[treadW - 0.06, 0.14, treadD - 0.02]} />
            </mesh>
            <mesh position={[wx(cx), ty - 0.1, wz(tz - treadD * 0.34)]} material={mats.ledWarm}>
              <boxGeometry args={[treadW - 0.36, 0.04, 0.07]} />
            </mesh>
            {/* Architectural Brushed-Bronze Glass Standoff Pucks */}
            {s % 2 === 0 && (
              <mesh position={[wx(railX - 0.04), ty + 0.02, wz(tz)]} rotation={[0, 0, Math.PI / 2]} material={mats.bronzeMetal}>
                <cylinderGeometry args={[0.07, 0.07, 0.12, 10]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

/**
 * BESPOKE SECOND-FLOOR FOLDED RIBBON & BRUSHED-BRONZE HARP CABLE SKY STAIRCASE (2F -> 3F)
 * - Twin clipped-parallelogram charcoal-steel side stringers (strictly flat on 2F floor — ZERO slab poke!)
 * - Continuous Step-1-to-Step-19 brushed-bronze sloped handrail with starter newel post
 * - Taut vertical brushed-bronze harp tension cables on EVERY step (flush to handrail or 3F soffit!)
 */
const HarpCableSkyStaircase: React.FC<{
  stair: BimUpperRibbonStairSpec;
  elevBottom: number;
  storyH: number;
  mats: StudioMaterialSet;
}> = ({ stair, elevBottom, storyH, mats }) => {
  const { x0, x1, y0, y1, steps } = stair;
  const cx = (x0 + x1) * 0.5;
  const treadW = x1 - x0 - 0.18;
  const runLen = y1 - y0;
  const riserH = storyH / steps;
  const treadD = runLen / steps;
  const harpX = x0 + 0.06;
  const ceilingUnderRel = storyH - 0.14;
  const ceilingUnderY = elevBottom + ceilingUnderRel;
  const pitch = Math.atan2(storyH, runLen);

  const { stringerGeo, railSlopeLen, railMidU, railMidV } = useMemo(() => {
    const sg = makeClippedBandGeo(runLen, storyH, 0.12, 0.5, 0.04, storyH);
    const m = storyH / runLen;
    const uMeet = Math.min(runLen, (ceilingUnderRel - 3.05) / m);
    const vStart = 3.05;
    const vEnd = Math.min(ceilingUnderRel, m * uMeet + 3.05);
    return {
      stringerGeo: sg,
      railSlopeLen: Math.hypot(uMeet, vEnd - vStart),
      railMidU: uMeet * 0.5,
      railMidV: (vStart + vEnd) * 0.5,
    };
  }, [runLen, storyH, ceilingUnderRel]);

  return (
    <group>
      {/* Twin Clipped-Parallelogram Matte-Charcoal Side Stringers (ZERO floor/slab protrusion!) */}
      {[cx - treadW * 0.47, cx + treadW * 0.47].map((sx, idx) => (
        <mesh
          key={`f2-str-${idx}`}
          geometry={stringerGeo}
          material={mats.charcoalMetal}
          position={[wx(sx + 0.06), elevBottom, wz(y0)]}
          castShadow
        />
      ))}
      {/* Grounded Brushed-Bronze Starter Newel Post at Step 1 */}
      <mesh position={[wx(harpX), elevBottom + 1.54, wz(y0 + 0.06)]} material={mats.bronzeMetal} castShadow>
        <boxGeometry args={[0.09, 3.08, 0.09]} />
      </mesh>
      {/* Continuous Sleek Sloped Brushed-Bronze Handrail from Step 1 to 3F Slab Underside */}
      <mesh
        position={[wx(harpX), elevBottom + railMidV, wz(y0 + railMidU)]}
        rotation={[-pitch, 0, 0]}
        material={mats.bronzeMetal}
      >
        <boxGeometry args={[0.11, 0.11, railSlopeLen + 0.1]} />
      </mesh>
      {Array.from({ length: steps }).map((_, s) => {
        const ty = elevBottom + (s + 0.85) * riserH;
        const tz = y0 + (s + 0.5) * treadD;
        const u = (s + 0.5) * treadD;
        // Before 3F slab cutout (tz < 21.5): cable meets continuous sloped handrail; under solid soffit (tz >= 21.5): full floor-to-soffit harp cable!
        const railAtStep = elevBottom + (storyH / runLen) * u + 3.05;
        const rodTop = tz >= 21.5 ? ceilingUnderY : Math.min(ceilingUnderY, railAtStep);
        const rodH = Math.max(0.45, rodTop - ty);
        return (
          <group key={`f2-harp-${s}`}>
            <mesh position={[wx(cx), ty, wz(tz)]} material={mats.charcoalMetal} castShadow receiveShadow>
              <boxGeometry args={[treadW, 0.12, treadD + 0.08]} />
            </mesh>
            <mesh position={[wx(cx), ty + 0.09, wz(tz)]} material={mats.teakRich} receiveShadow>
              <boxGeometry args={[treadW - 0.16, 0.09, treadD - 0.04]} />
            </mesh>
            <mesh position={[wx(cx), ty - 0.08, wz(tz - treadD * 0.32)]} material={mats.ledWarm}>
              <boxGeometry args={[treadW - 0.42, 0.04, 0.07]} />
            </mesh>
            {/* Taut Brushed-Bronze Vertical Harp Tension Cable on EVERY step */}
            {s < steps - 1 && (
              <mesh position={[wx(harpX), ty + rodH * 0.5, wz(tz)]} material={mats.bronzeMetal} castShadow>
                <cylinderGeometry args={[0.036, 0.036, rodH, 8]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

/**
 * BESPOKE V3 WEST MAIN-ROAD 20-STEP SWITCHBACK U-TURN STAIRCASE LANTERN (GF->1F, 1F->2F, 2F->3F)
 * - Flight 1 (East inner half midX..x1): climbs North (y0) -> South (landY0)
 * - Panoramic West Half-Landing (x0..x1, landY0..y1): floating timber deck overlooking West Lantern window
 * - Flight 2 (West outer half x0..midX): climbs South (landY0) -> North (y0) arriving onto North landing
 */
const SwitchbackUStaircase: React.FC<{
  stair: BimUStairSpec;
  elevBottom: number;
  storyH: number;
  mats: StudioMaterialSet;
}> = ({ stair, elevBottom, storyH, mats }) => {
  const { x0, x1, y0, y1, landY0, midX, stepsPerFlight } = stair;
  const halfRise = storyH * 0.5;
  const riserH = storyH / (stepsPerFlight * 2);
  const runLen = landY0 - y0;
  const treadD = runLen / stepsPerFlight;
  const f1W = x1 - midX - 0.14;
  const f1Cx = (midX + x1) * 0.5;
  const f2W = midX - x0 - 0.14;
  const f2Cx = (x0 + midX) * 0.5;
  const landY = elevBottom + halfRise;
  const landW = x1 - x0 - 0.08;
  const landD = y1 - landY0 - 0.06;
  const landCx = (x0 + x1) * 0.5;
  const landCz = (landY0 + y1) * 0.5;
  const pitch = Math.atan2(halfRise, runLen);
  const diag = Math.hypot(runLen, halfRise);

  return (
    <group>
      {/* FLIGHT 1 (EAST INNER HALF: Climbs North y0 -> South landY0) */}
      {[f1Cx - f1W * 0.44, f1Cx + f1W * 0.44].map((sx, idx) => (
        <mesh
          key={`u-f1-str-${idx}`}
          position={[wx(sx), elevBottom + halfRise * 0.5 - 0.16, wz((y0 + landY0) * 0.5)]}
          rotation={[-pitch, 0, 0]}
          material={mats.charcoalMetal}
          castShadow
        >
          <boxGeometry args={[0.11, 0.42, diag - 0.2]} />
        </mesh>
      ))}
      {Array.from({ length: stepsPerFlight }).map((_, s) => {
        const ty = elevBottom + (s + 0.85) * riserH;
        const tz = y0 + (s + 0.5) * treadD;
        return (
          <group key={`u-f1-${s}`}>
            <mesh position={[wx(f1Cx), ty, wz(tz)]} material={mats.charcoalMetal} castShadow receiveShadow>
              <boxGeometry args={[f1W, 0.12, treadD + 0.06]} />
            </mesh>
            <mesh position={[wx(f1Cx), ty + 0.09, wz(tz)]} material={mats.teakRich} receiveShadow>
              <boxGeometry args={[f1W - 0.1, 0.08, treadD - 0.02]} />
            </mesh>
            <mesh position={[wx(f1Cx), ty - 0.08, wz(tz - treadD * 0.34)]} material={mats.ledWarm}>
              <boxGeometry args={[f1W - 0.32, 0.04, 0.06]} />
            </mesh>
          </group>
        );
      })}
      {/* Continuous Brushed-Bronze Handrail & Frameless Glass Balustrade on East Edge (x1) of Flight 1 */}
      <mesh
        position={[wx(x1 - 0.05), elevBottom + halfRise * 0.5 + 1.55, wz((y0 + landY0) * 0.5)]}
        rotation={[-pitch, 0, 0]}
        material={mats.railingGlass}
      >
        <boxGeometry args={[0.06, 2.95, diag - 0.25]} />
      </mesh>
      <mesh
        position={[wx(x1 - 0.05), elevBottom + halfRise * 0.5 + 3.02, wz((y0 + landY0) * 0.5)]}
        rotation={[-pitch, 0, 0]}
        material={mats.bronzeMetal}
      >
        <boxGeometry args={[0.1, 0.1, diag - 0.15]} />
      </mesh>

      {/* PANORAMIC WEST HALF-LANDING (180-deg Switchback Deck overlooking West Main-Road Lantern!) */}
      <group position={[wx(landCx), landY, wz(landCz)]}>
        <mesh position={[0, -0.16, 0]} material={mats.charcoalMetal} castShadow receiveShadow>
          <boxGeometry args={[landW, 0.32, landD]} />
        </mesh>
        <mesh position={[0, 0.05, 0]} material={mats.teakRich} receiveShadow>
          <boxGeometry args={[landW - 0.14, 0.1, landD - 0.12]} />
        </mesh>
        <mesh position={[landW * 0.5 - 0.04, 1.55, 0]} material={mats.railingGlass}>
          <boxGeometry args={[0.06, 3.0, landD]} />
        </mesh>
        <mesh position={[landW * 0.5 - 0.04, 3.06, 0]} material={mats.bronzeMetal}>
          <boxGeometry args={[0.1, 0.1, landD + 0.06]} />
        </mesh>
      </group>

      {/* FLIGHT 2 (WEST OUTER HALF: Climbs South landY0 -> North y0 to Upper Landing!) */}
      {[f2Cx - f2W * 0.44, f2Cx + f2W * 0.44].map((sx, idx) => (
        <mesh
          key={`u-f2-str-${idx}`}
          position={[wx(sx), landY + halfRise * 0.5 - 0.16, wz((y0 + landY0) * 0.5)]}
          rotation={[pitch, 0, 0]}
          material={mats.charcoalMetal}
          castShadow
        >
          <boxGeometry args={[0.11, 0.42, diag - 0.2]} />
        </mesh>
      ))}
      {Array.from({ length: stepsPerFlight }).map((_, s) => {
        const ty = landY + (s + 0.85) * riserH;
        const tz = landY0 - (s + 0.5) * treadD;
        return (
          <group key={`u-f2-${s}`}>
            <mesh position={[wx(f2Cx), ty, wz(tz)]} material={mats.charcoalMetal} castShadow receiveShadow>
              <boxGeometry args={[f2W, 0.12, treadD + 0.06]} />
            </mesh>
            <mesh position={[wx(f2Cx), ty + 0.09, wz(tz)]} material={mats.teakRich} receiveShadow>
              <boxGeometry args={[f2W - 0.1, 0.08, treadD - 0.02]} />
            </mesh>
            <mesh position={[wx(f2Cx), ty - 0.08, wz(tz + treadD * 0.34)]} material={mats.ledWarm}>
              <boxGeometry args={[f2W - 0.32, 0.04, 0.06]} />
            </mesh>
          </group>
        );
      })}
      {/* Center Spine Glass Guardrail & Bronze Handrail along midX on Flight 2 */}
      <mesh
        position={[wx(midX), landY + halfRise * 0.5 + 1.45, wz((y0 + landY0) * 0.5)]}
        rotation={[pitch, 0, 0]}
        material={mats.railingGlass}
      >
        <boxGeometry args={[0.06, 2.75, diag - 0.35]} />
      </mesh>
      <mesh
        position={[wx(midX), landY + halfRise * 0.5 + 2.84, wz((y0 + landY0) * 0.5)]}
        rotation={[pitch, 0, 0]}
        material={mats.bronzeMetal}
      >
        <boxGeometry args={[0.1, 0.1, diag - 0.25]} />
      </mesh>
    </group>
  );
};

/**
 * BESPOKE V3 WEST MAIN-ROAD 19-STEP FLOATING GALLERY STAIRCASE LANTERN (v11.0 — 3'-6" wide single-run!)
 * - Clipped-parallelogram charcoal anchor stringer flush against West Lantern wall (x0 — ZERO slab poke!)
 * - Floating Burma-teak & steel cantilevered treads with warm recessed under-tread LEDs
 * - Continuous Step-1-to-Step-19 frameless tempered-glass balustrade & bronze handrail along East edge (x1)
 */
const WestGalleryStaircase: React.FC<{
  stair: BimWestGalleryStairSpec;
  elevBottom: number;
  storyH: number;
  mats: StudioMaterialSet;
}> = ({ stair, elevBottom, storyH, mats }) => {
  const { x0, x1, y0, y1, steps } = stair;
  const cx = (x0 + x1) * 0.5;
  const treadW = x1 - x0 - 0.14;
  const runLen = y1 - y0;
  const riserH = storyH / steps;
  const treadD = runLen / steps;
  const railX = x1 - 0.06;
  const ceilingUnderY = storyH - 0.12;
  const pitch = Math.atan2(storyH, runLen);

  const { wallStringerGeo, glassRailGeo, railSlopeLen, railMidU, railMidV } = useMemo(() => {
    const ws = makeClippedBandGeo(runLen, storyH, 0.18, 0.52, 0.04, storyH);
    const gr = makeClippedBandGeo(runLen, storyH, 0.07, 0.12, 3.12, ceilingUnderY);
    const m = storyH / runLen;
    const uMeet = Math.min(runLen, (ceilingUnderY - 3.12) / m);
    const vStart = 3.12;
    const vEnd = Math.min(ceilingUnderY, m * uMeet + 3.12);
    return {
      wallStringerGeo: ws,
      glassRailGeo: gr,
      railSlopeLen: Math.hypot(uMeet, vEnd - vStart),
      railMidU: uMeet * 0.5,
      railMidV: (vStart + vEnd) * 0.5,
    };
  }, [runLen, storyH, ceilingUnderY]);

  return (
    <group>
      {/* Concealed Clipped-Parallelogram Matte-Charcoal West Wall Anchor Stringer (ZERO slab poke!) */}
      <mesh
        geometry={wallStringerGeo}
        material={mats.charcoalMetal}
        position={[wx(x0 + 0.18), elevBottom, wz(y0)]}
        castShadow
      />
      {/* Full-Length Continuous Frameless Tempered-Glass Balustrade along East Gallery Edge (x1) */}
      <mesh
        geometry={glassRailGeo}
        material={mats.railingGlass}
        position={[wx(railX + 0.035), elevBottom, wz(y0)]}
      />
      {/* Grounded Brushed-Bronze Starter Stanchion Post at Step 1 */}
      <mesh position={[wx(railX), elevBottom + 1.58, wz(y0 + 0.06)]} material={mats.bronzeMetal} castShadow>
        <boxGeometry args={[0.1, 3.16, 0.1]} />
      </mesh>
      {/* Continuous Brushed-Bronze Top Handrail Cap from Step 1 to Upper Slab Underside */}
      <mesh
        position={[wx(railX), elevBottom + railMidV + 0.04, wz(y0 + railMidU)]}
        rotation={[-pitch, 0, 0]}
        material={mats.bronzeMetal}
      >
        <boxGeometry args={[0.13, 0.1, railSlopeLen + 0.12]} />
      </mesh>
      {/* Floating Cantilevered Burma-Teak Treads + Recessed Under-Tread Warm LEDs */}
      {Array.from({ length: steps }).map((_, s) => {
        const ty = elevBottom + (s + 0.85) * riserH;
        const tz = y0 + (s + 0.5) * treadD;
        return (
          <group key={`wg-step-${s}`}>
            <mesh position={[wx(cx - 0.02), ty - 0.04, wz(tz)]} material={mats.charcoalMetal} castShadow receiveShadow>
              <boxGeometry args={[treadW, 0.1, treadD + 0.06]} />
            </mesh>
            <mesh position={[wx(cx), ty + 0.08, wz(tz)]} material={mats.teakRich} castShadow receiveShadow>
              <boxGeometry args={[treadW - 0.06, 0.14, treadD - 0.02]} />
            </mesh>
            <mesh position={[wx(cx), ty - 0.1, wz(tz - treadD * 0.34)]} material={mats.ledWarm}>
              <boxGeometry args={[treadW - 0.36, 0.04, 0.07]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** 1:1 BIM-Synced Qibla-Compliant 3D Bed (Headboard STRICTLY NORTH -> Feet SOUTH, ZERO feet West!) */
const BimBed3D: React.FC<{
  bed: BimBed;
  elev: number;
  accent: THREE.Material;
  mats: StudioMaterialSet;
}> = ({ bed, elev, accent, mats }) => {
  // Coordinates: -Z = North, +Z = South, -X = West (Qibla), +X = East.
  // headWall === 'N' -> rotY = 0 places headboard at -Z (North) and feet at +Z (South)!
  const rotY = bed.headWall === 'N' ? 0 : bed.headWall === 'S' ? Math.PI : Math.PI / 2;
  const bw = bed.w;
  const bl = bed.l;
  const halfW = bw * 0.5;
  const halfL = bl * 0.5;

  return (
    <group position={[wx(bed.cx), elev, wz(bed.cy)]} rotation={[0, rotY, 0]}>
      {/* Solid Teak Platform Base */}
      <mesh position={[0, 0.46, 0]} material={mats.teakRich} castShadow receiveShadow>
        <boxGeometry args={[bw, 0.92, bl]} />
      </mesh>
      {/* Crisp Linen Mattress */}
      <mesh position={[0, 1.24, 0]} material={mats.linen} receiveShadow>
        <boxGeometry args={[bw - 0.24, 0.72, bl - 0.24]} />
      </mesh>
      {/* Folded Duvet Runner at Foot (South end, +Z) */}
      <mesh position={[0, 1.28, halfL * 0.44]} material={accent}>
        <boxGeometry args={[bw - 0.16, 0.74, bl * 0.42]} />
      </mesh>
      {/* Full-Width Fluted Teak Headboard at North end (-Z) */}
      <mesh position={[0, 1.85, -halfL - 0.15]} material={mats.teakSoffit} castShadow>
        <boxGeometry args={[bw + 1.8, 3.7, 0.28]} />
      </mesh>
      {/* Dual Pillows at North end (-Z) */}
      {[-bw * 0.24, bw * 0.24].map((px, i) => (
        <mesh key={i} position={[px, 1.78, -halfL + 1.05]} material={mats.linen}>
          <boxGeometry args={[bw * 0.36, 0.38, 1.15]} />
        </mesh>
      ))}
      {/* Twin Nightstands + Warm Bedside Lamps */}
      {[-halfW - 0.62, halfW + 0.62].map((sx, i) => (
        <group key={i} position={[sx, 0, -halfL + 0.68]}>
          <mesh position={[0, 0.72, 0]} material={mats.teakRich}>
            <boxGeometry args={[1.1, 1.44, 1.15]} />
          </mesh>
          <mesh position={[0, 1.65, 0]} material={mats.ledWarm}>
            <sphereGeometry args={[0.2, 10, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 1:1 BIM-Synced Flush 2'-0" Built-In Robe (BIR) Wardrobe Cabinet replacing Walk-In Closets */
const BimRobe3D: React.FC<{
  robe: BimRobe;
  elev: number;
  heightFt: number;
  mats: StudioMaterialSet;
}> = ({ robe, elev, heightFt, mats }) => {
  const cx = wx(robe.x + robe.w * 0.5);
  const cz = wz(robe.y + robe.h * 0.5);
  const isBench = robe.label === 'SHOE';
  const cabH = isBench ? 3.2 : Math.min(8.6, heightFt - 0.8);
  const isWideX = robe.w >= robe.h;
  const doorCount = Math.max(2, Math.round(Math.max(robe.w, robe.h) / 2.2));

  return (
    <group position={[cx, elev, cz]}>
      {/* Main Flush Wardrobe Carcass */}
      <mesh position={[0, cabH * 0.5, 0]} material={mats.teakSoffit} castShadow receiveShadow>
        <boxGeometry args={[robe.w, cabH, robe.h]} />
      </mesh>
      {/* Sleek Top Shadow-Gap Cornice */}
      <mesh position={[0, cabH + 0.14, 0]} material={mats.charcoalMetal}>
        <boxGeometry args={[robe.w + 0.04, 0.24, robe.h + 0.04]} />
      </mesh>
      {/* Bronze Vertical Door Handles & Reveal Grooves */}
      {Array.from({ length: doorCount }).map((_, idx) => {
        const t = ((idx + 0.5) / doorCount - 0.5) * (isWideX ? robe.w - 0.3 : robe.h - 0.3);
        return (
          <mesh
            key={idx}
            position={[
              isWideX ? t : 0,
              cabH * 0.46,
              isWideX ? 0 : t,
            ]}
            material={mats.bronzeMetal}
          >
            <boxGeometry args={[isWideX ? 0.06 : robe.w + 0.06, 2.2, isWideX ? robe.h + 0.06 : 0.06]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** 1:1 BIM-Synced Qibla-Compliant 3-Zone Bathroom (WC strictly facing NORTH or SOUTH — 90° to West Qibla!) */
const BimBath3D: React.FC<{
  bath: BimBath;
  elev: number;
  mats: StudioMaterialSet;
}> = ({ bath, elev, mats }) => {
  const [wcX, wcY] = bath.wcPos;
  const [vx, vy, vw, vh] = bath.vanityRect;
  // wcFacing === 'S' -> cistern on North (-Z), bowl extends South (+Z) (rotY = 0)
  // wcFacing === 'N' -> cistern on South (+Z), bowl extends North (-Z) (rotY = Math.PI)
  const wcRotY = bath.wcFacing === 'S' ? 0 : Math.PI;

  return (
    <group>
      {/* Tiled Wet-Zone Floor Accent */}
      <mesh position={[wx(bath.x + bath.w * 0.5), elev + 0.05, wz(bath.y + bath.h * 0.5)]} material={mats.floorTile} receiveShadow>
        <boxGeometry args={[bath.w - 0.2, 0.1, bath.h - 0.2]} />
      </mesh>

      {/* Ceramic WC (Cistern + Oval Bowl strictly aligned N/S!) */}
      <group position={[wx(wcX), elev, wz(wcY)]} rotation={[0, wcRotY, 0]}>
        {/* Porcelain Cistern Tank against N or S Wall */}
        <mesh position={[0, 1.55, -0.78]} material={mats.quartz} castShadow>
          <boxGeometry args={[1.42, 2.5, 0.62]} />
        </mesh>
        {/* Porcelain Pedestal & Oval Bowl facing S (+Z in local frame) */}
        <mesh position={[0, 0.72, 0.18]} scale={[0.85, 1, 1.15]} material={mats.quartz} castShadow>
          <cylinderGeometry args={[0.72, 0.58, 1.4, 16]} />
        </mesh>
        {/* Chrome Flush Plate */}
        <mesh position={[0, 2.55, -0.45]} material={mats.charcoalMetal}>
          <boxGeometry args={[0.45, 0.26, 0.06]} />
        </mesh>
      </group>

      {/* Floating Stone Vanity Counter + Teak Drawer + Basin */}
      <group position={[wx(vx + vw * 0.5), elev, wz(vy + vh * 0.5)]}>
        <mesh position={[0, 2.0, 0]} material={mats.teakRich} castShadow>
          <boxGeometry args={[vw, 1.1, vh]} />
        </mesh>
        <mesh position={[0, 2.66, 0]} material={mats.quartz}>
          <boxGeometry args={[vw + 0.06, 0.22, vh + 0.06]} />
        </mesh>
        <mesh position={[0, 2.84, 0]} material={mats.linen}>
          <cylinderGeometry args={[0.55, 0.48, 0.22, 16]} />
        </mesh>
      </group>

      {/* Frameless Glass Walk-In Rain Shower Enclosure */}
      {bath.showerRect && (() => {
        const [sx, sy, sw, sh] = bath.showerRect;
        return (
          <group position={[wx(sx + sw * 0.5), elev, wz(sy + sh * 0.5)]}>
            <mesh position={[0, 0.12, 0]} material={mats.basaltStep}>
              <boxGeometry args={[sw, 0.18, sh]} />
            </mesh>
            {/* Glass partition along inner edge */}
            <mesh position={[0, 3.6, -sh * 0.5]} material={mats.railingGlass}>
              <boxGeometry args={[sw, 7.0, 0.08]} />
            </mesh>
            <mesh position={[-sw * 0.5, 3.6, 0]} material={mats.railingGlass}>
              <boxGeometry args={[0.08, 7.0, sh]} />
            </mesh>
          </group>
        );
      })()}
    </group>
  );
};

interface WallOpening {
  s0: number;
  s1: number;
  b0: number;
  b1: number;
}

/**
 * Exact BIM Wall-and-Opening Renderer:
 * Splits every BimWall cleanly around BimWindows & BimDoors so 3D matches the 2D AutoCAD plan to 0.00"!
 */
const BimFloorArchitecture: React.FC<{
  floor: BimFloorPlan;
  elevBottom: number;
  wallH: number;
  cutaway: boolean;
  mats: StudioMaterialSet;
  envBounds: { xW: number; xE: number; yA: number; yC: number; yE: number };
  exteriorMat?: THREE.Material;
}> = ({ floor, elevBottom, wallH, cutaway, mats, envBounds, exteriorMat }) => {
  const segments = useMemo(() => {
    const boxes: {
      key: string;
      cx: number;
      cy: number;
      cz: number;
      sx: number;
      sy: number;
      sz: number;
      exterior: boolean;
    }[] = [];

    for (const w of floor.walls) {
      if (cutaway && w.cutawayFace) continue;

      const isH = Math.abs(w.y1 - w.y2) < 0.02;
      const axis = isH ? w.y1 : w.x1;
      const sMin = isH ? Math.min(w.x1, w.x2) : Math.min(w.y1, w.y2);
      const sMax = isH ? Math.max(w.x1, w.x2) : Math.max(w.y1, w.y2);
      const thick = w.exterior ? 0.72 : 0.42;

      // Inset exterior wall centers slightly inside slab edge so zero Z-fighting with FacadeP1
      let renderAxis = axis;
      if (w.exterior) {
        if (!isH && Math.abs(axis - envBounds.xW) < 0.1) renderAxis = axis + 0.3;
        else if (!isH && Math.abs(axis - envBounds.xE) < 0.1) renderAxis = axis - 0.3;
      }

      // Gather matching openings along this wall
      const openings: WallOpening[] = [];
      for (const win of floor.windows) {
        if ((win.orient === 'H') !== isH) continue;
        const winAxis = isH ? win.y : win.x;
        if (Math.abs(winAxis - axis) > 0.2) continue;
        const a0 = isH ? win.x : win.y;
        const a1 = a0 + win.len;
        if (a1 <= sMin + 0.05 || a0 >= sMax - 0.05) continue;
        openings.push({
          s0: Math.max(sMin, a0),
          s1: Math.min(sMax, a1),
          b0: Math.max(0, win.sillFt),
          b1: Math.min(wallH, win.headFt),
        });
      }
      for (const door of floor.doors) {
        if ((door.orient === 'H') !== isH) continue;
        const dAxis = isH ? door.y : door.x;
        if (Math.abs(dAxis - axis) > 0.2) continue;
        const a0 = isH ? door.x : door.y;
        const a1 = a0 + door.w;
        if (a1 <= sMin + 0.05 || a0 >= sMax - 0.05) continue;
        openings.push({
          s0: Math.max(sMin, a0),
          s1: Math.min(sMax, a1),
          b0: 0,
          b1: Math.min(wallH - 0.35, door.kind === 'double' ? 9.4 : 7.5),
        });
      }

      openings.sort((a, b) => a.s0 - b.s0);

      const pushSeg = (idx: string, a0: number, a1: number, y0: number, y1: number) => {
        const len = a1 - a0;
        const h = y1 - y0;
        if (len < 0.15 || h < 0.15) return;
        const midS = (a0 + a1) * 0.5;
        boxes.push({
          key: `${w.id}-${idx}`,
          cx: isH ? wx(midS) : wx(renderAxis),
          cy: elevBottom + (y0 + y1) * 0.5,
          cz: isH ? wz(renderAxis) : wz(midS),
          sx: isH ? len : thick,
          sy: h,
          sz: isH ? thick : len,
          exterior: Boolean(w.exterior),
        });
      };

      let cursor = sMin;
      openings.forEach((op, i) => {
        if (op.s0 > cursor + 0.12) {
          pushSeg(`p${i}`, cursor, op.s0, 0, wallH);
        }
        // Sill wall below window
        if (op.b0 > 0.25) {
          pushSeg(`sill${i}`, op.s0, op.s1, 0, op.b0);
        }
        // Lintel header above window or door
        if (wallH - op.b1 > 0.22) {
          pushSeg(`hdr${i}`, op.s0, op.s1, op.b1, wallH);
        }
        cursor = Math.max(cursor, op.s1);
      });
      if (sMax > cursor + 0.12) {
        pushSeg('end', cursor, sMax, 0, wallH);
      }
    }

    return boxes;
  }, [floor, elevBottom, wallH, cutaway, envBounds]);

  return (
    <group>
      {/* BIM-Generated Solid Wall Segments */}
      {segments.map((b) => (
        <mesh
          key={b.key}
          position={[b.cx, b.cy, b.cz]}
          material={b.exterior ? (exteriorMat ?? mats.concrete) : mats.interiorWall}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[b.sx, b.sy, b.sz]} />
        </mesh>
      ))}

      {/* BIM-Generated Glazed Windows, Sculpted Arch Stair Lancets & Recessed Bath Privacy Capsules */}
      {floor.windows.map((win) => {
        if (cutaway && win.cutawayFace) return null;
        const isH = win.orient === 'H';
        const isWest = !isH && Math.abs(win.x - envBounds.xW) < 0.15;
        const h = Math.max(1.2, Math.min(wallH - 0.2, win.headFt) - win.sillFt);
        if (win.kind === 'arch_lancet') {
          return (
            <ArchLancetWindow
              key={win.id}
              wallOuterX={envBounds.xE + 0.06}
              y={win.y + win.len * 0.5}
              elevBottom={elevBottom + win.sillFt}
              w={win.len}
              h={h}
              mats={mats}
            />
          );
        }
        if (win.kind === 'bath_capsule') {
          return (
            <AestheticBathWindow
              key={win.id}
              wallCenterX={isWest ? envBounds.xW + 0.3 : envBounds.xE - 0.3}
              y={win.y + win.len * 0.5}
              elevBottom={elevBottom + win.sillFt}
              w={win.len}
              h={h}
              isWest={isWest}
              mats={mats}
            />
          );
        }
        const gx = isH ? win.x + win.len * 0.5 : isWest ? win.x + 0.25 : win.x - 0.25;
        const gy = isH ? win.y : win.y + win.len * 0.5;
        const panels = win.kind === 'louver' ? 2 : Math.max(2, Math.min(5, Math.round(win.len / 3.2)));
        const warmTint = isH && Math.abs(win.y - envBounds.yA) < 0.2;
        return (
          <SlidingGlazing
            key={win.id}
            x={gx}
            y={gy}
            elevBottom={elevBottom + win.sillFt}
            w={win.len}
            h={h}
            orient={win.orient}
            panels={panels}
            mats={mats}
            warmTint={warmTint}
          />
        );
      })}

      {/* BIM-Generated Door Frames (and Warm Backlit GF Main Double Glass Portal matching P1!) */}
      {floor.doors.map((d) => {
        if (d.kind === 'double') {
          return (
            <SlidingGlazing
              key={d.id}
              x={d.x + d.w * 0.5}
              y={d.y}
              elevBottom={elevBottom + 0.06}
              w={d.w}
              h={Math.min(wallH - 0.2, 9.4)}
              orient={d.orient}
              panels={2}
              mats={mats}
              warmTint
            />
          );
        }
        if (d.kind === 'bifold') {
          const isH = d.orient === 'H';
          return (
            <mesh
              key={d.id}
              position={[isH ? wx(d.x + d.w * 0.5) : wx(d.x), elevBottom + 3.0, isH ? wz(d.y) : wz(d.y + d.w * 0.5)]}
              material={mats.teakSoffit}
              castShadow
            >
              <boxGeometry args={[isH ? d.w : 0.16, 6.0, isH ? 0.16 : d.w]} />
            </mesh>
          );
        }
        const isH = d.orient === 'H';
        const dh = Math.min(wallH - 0.35, 7.5);
        const j1x = isH ? wx(d.x) : wx(d.x);
        const j1z = isH ? wz(d.y) : wz(d.y);
        const j2x = isH ? wx(d.x + d.w) : wx(d.x);
        const j2z = isH ? wz(d.y) : wz(d.y + d.w);
        return (
          <group key={d.id}>
            <mesh position={[j1x, elevBottom + dh * 0.5, j1z]} material={mats.teakRich}>
              <boxGeometry args={[0.2, dh, 0.5]} />
            </mesh>
            <mesh position={[j2x, elevBottom + dh * 0.5, j2z]} material={mats.teakRich}>
              <boxGeometry args={[0.2, dh, 0.5]} />
            </mesh>
          </group>
        );
      })}

      {/* BIM-Generated Acoustic Sliding Glass Dividers (1F Lounge <-> Kitchen right up to the Waterfall Island!) */}
      {floor.glassDividers.map((div) => {
        const isH = Math.abs(div.y1 - div.y2) < 0.05;
        const len = isH ? Math.abs(div.x2 - div.x1) : Math.abs(div.y2 - div.y1);
        const cx = (div.x1 + div.x2) * 0.5;
        const cy = (div.y1 + div.y2) * 0.5;
        const h = Math.min(wallH - 0.1, div.heightFt);
        return (
          <group key={div.id}>
            <SlidingGlazing
              x={cx}
              y={cy}
              elevBottom={elevBottom + 0.04}
              w={len}
              h={h}
              orient={isH ? 'H' : 'V'}
              panels={3}
              mats={mats}
            />
            {/* Sleek Bronze Vertical Pull Handle on End Sliding Panel */}
            <mesh position={[wx(div.x2 - 0.32), elevBottom + 3.6, wz(cy)]} material={mats.bronzeMetal}>
              <boxGeometry args={[0.08, 2.2, 0.24]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const InteriorAndStructure: React.FC<InteriorAndStructureProps> = ({
  state,
  mats,
  slice,
  cutaway,
  xray,
  showWind,
}) => {
  const poolWaterRef = useRef<THREE.Mesh>(null);

  // SINGLE SOURCE OF TRUTH — 100% locked to 2D AutoCAD sheets A-101..A-104!
  const bim = useMemo(() => buildBimModel(state), [state]);
  const { env, floors, parking, gfStair, upperStair, uStair, westStair, poolPos, livingLayout } = bim;
  const mep = state.geometry.mep;

  const { xW, xE, xStW, yA, yC, yD, yE, coreW, heights } = env;
  const midX = (xW + xE) * 0.5;
  const atrium = (floors.f2.atriumVoid ?? floors.f2.chimneyVoid)!;
  const isVerdantCFrame = bim.modelId === 'verdant_cframe';
  const isEastTv = livingLayout === 'east_tv';
  const extWallMat = isVerdantCFrame ? mats.concreteWarm : mats.concrete;

  const eGF = PLINTH_Y;
  const e1F = eGF + heights.gf;
  const e2F = e1F + heights.f1;
  const eRF = e2F + heights.f2;
  const wallHGF = heights.gf; // Flush to 1F soffit — zero air gap
  const wallHF1 = heights.f1 - 0.9;
  const wallHF2 = heights.f2 - 0.9;
  const wallHRF = heights.roof - 0.9;

  const envBounds = useMemo(() => ({ xW, xE, yA, yC, yE }), [xW, xE, yA, yC, yE]);

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // Gentle shimmer on rooftop infinity pool water
  useFrame(({ clock }) => {
    if (poolWaterRef.current && mats.poolWater.map) {
      mats.poolWater.map.offset.x = Math.sin(clock.getElapsedTime() * 0.35) * 0.04;
      mats.poolWater.map.offset.y = clock.getElapsedTime() * 0.025;
    }
  });

  // Exact cutout floor slabs synced to each floor's bespoke stair opening & 2F Atrium Void!
  const { plinthGeo, f1SlabGeo, f2SlabGeo, rfSlabGeo, windGeos } = useMemo(() => {
    const wHole = westStair
      ? { hx0: westStair.x0 - 0.04, hx1: westStair.x1 + 0.04, hy0: westStair.y0 - 0.1, hy1: westStair.y1 + 0.04 }
      : uStair
      ? { hx0: uStair.x0 - 0.04, hx1: uStair.x1 + 0.04, hy0: uStair.y0 - 0.05, hy1: uStair.y1 + 0.04 }
      : null;
    // 1F slab hole clears GF L-stair East flight (V1/V2) OR West Gallery Stair shaft (V3)
    const gfHole = wHole ?? { hx0: gfStair.f2X0 - 0.04, hx1: gfStair.f2X1, hy0: gfStair.f1Y0, hy1: gfStair.f2Y1 };
    // 2F & 3F slab holes clear Upper Ribbon stair (V1/V2) OR West Gallery Stair shaft (V3)
    const upperStairHole = wHole ?? { hx0: upperStair.x0 - 0.04, hx1: upperStair.x1, hy0: yC, hy1: upperStair.y1 };
    const atriumHole = { hx0: atrium.x0, hx1: atrium.x1, hy0: atrium.y0, hy1: atrium.y1 };
    const atrCx = (atrium.x0 + atrium.x1) * 0.5;
    const atrCz = (atrium.y0 + atrium.y1) * 0.5;
    const stackX = westStair ? (westStair.x0 + westStair.x1) * 0.5 : uStair ? uStair.midX : xStW + 1.8;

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
          new THREE.Vector3(wx(16), 18, wz(atrCz + 4)),
          new THREE.Vector3(wx(atrCx), 30, wz(atrCz)),
          new THREE.Vector3(wx(stackX), 40, wz((yC + yD) * 0.5)),
          new THREE.Vector3(wx(stackX), 55, wz((yC + yD) * 0.5)),
        ],
        color: '#fbbf24',
      },
    ].map((c) => {
      const crv = new THREE.CatmullRomCurve3(c.pts);
      return { geo: new THREE.TubeGeometry(crv, 40, 0.24, 8, false), end: crv.getPoint(1), color: c.color };
    });

    return {
      plinthGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA - 0.5, yE + 3.6, PLINTH_Y),
      f1SlabGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA, yE, 0.9, [gfHole]),
      f2SlabGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA, yE, 0.9, [upperStairHole, atriumHole]),
      rfSlabGeo: makeCutoutSlabGeo(xW - 0.3, xE + 0.3, yA, yE + 0.6, 0.95, [upperStairHole]),
      windGeos: wCurves,
    };
  }, [xW, xE, xStW, yA, yC, yD, yE, gfStair, upperStair, uStair, westStair, atrium]);

  const rampLen = yA - 0.5;
  const rampX0 = parking.archX0;
  const rampW = parking.archX1 - parking.archX0;
  const walkCenter = parking.walkwayX + parking.walkwayW * 0.5;
  const atrCx = (atrium.x0 + atrium.x1) * 0.5;
  const atrCz = (atrium.y0 + atrium.y1) * 0.5;
  const pSpec = state.geometry.pool_ft;
  const pOriginX = poolPos ? poolPos.x : xW + 1.2;
  const pOriginY = poolPos ? poolPos.y : yD + 1.6;
  const pCx = wx(pOriginX + pSpec.w * 0.5);
  const pCz = wz(pOriginY + pSpec.l * 0.5);
  const pDepth = 4.0;

  // V3 Verdant C-Frame: 3 Interlocking Catenary Curved Gold/Warm-LED Ribbon Arc Loops suspended in 23'-0" Biophilic Atrium!
  const ribbonArcGeos = useMemo(() => {
    if (!isVerdantCFrame) return [];
    const specs = [
      { yDrop: 9.2, spanX: 2.3, spanZ: 1.5, rotY: 0.25 },
      { yDrop: 10.9, spanX: 2.0, spanZ: 1.8, rotY: -0.65 },
      { yDrop: 12.2, spanX: 1.7, spanZ: 1.2, rotY: 1.15 },
    ];
    return specs.map((sp) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const u = (t - 0.5) * 2; // -1..1
        const sag = (1 - u * u) * 2.1;
        const lx = u * sp.spanX;
        const lz = Math.sin(u * 1.4) * sp.spanZ * 0.45;
        const rx = lx * Math.cos(sp.rotY) - lz * Math.sin(sp.rotY);
        const rz = lx * Math.sin(sp.rotY) + lz * Math.cos(sp.rotY);
        pts.push(new THREE.Vector3(rx, -sp.yDrop - sag, rz));
      }
      const crv = new THREE.CatmullRomCurve3(pts);
      return {
        tube: new THREE.TubeGeometry(crv, 24, 0.085, 8, false),
        pStart: pts[0],
        pEnd: pts[pts.length - 1],
      };
    });
  }, [isVerdantCFrame]);

  return (
    <group>
      {/* ===================== 1:1 BIM-LOCKED ARCHITECTURAL SHELL & INTERIORS ===================== */}
      {!xray && (
        <group>
          {/* ---------- GROUND FLOOR (+3'-0" FLOOD PLINTH · SHEET A-101) ---------- */}
          <group>
            <mesh geometry={plinthGeo} material={mats.concreteDark} position={[0, 0, 0]} receiveShadow />
            <mesh position={[wx(midX), eGF + 0.06, wz((yC + yE) * 0.5)]} material={mats.floorTile} receiveShadow>
              <boxGeometry args={[coreW - 0.4, 0.12, yE - yC]} />
            </mesh>

            {/* 1:8 Basalt Driveway Ramp (East/Center Carport Bay synced 1:1 to BIM Parking!) */}
            <mesh
              position={[wx(rampX0 + rampW * 0.5), (PLINTH_Y + 0.15) * 0.5 - 0.16, wz(0.5 + rampLen * 0.5)]}
              rotation={[-Math.atan2(PLINTH_Y - 0.15, rampLen), 0, 0]}
              material={mats.basaltStep}
              receiveShadow
            >
              <boxGeometry args={[rampW, 0.34, Math.hypot(rampLen, PLINTH_Y)]} />
            </mesh>

            {/* RIGHT-SIDE (WEST) Open Flush Granite Stepping-Stone Walkway (Synced 1:1 to A-101!) */}
            <mesh position={[wx(walkCenter), 0.34, wz((0.8 + yC) * 0.5)]} material={mats.soilGround} receiveShadow>
              <boxGeometry args={[parking.walkwayW, 0.34, yC - 0.8]} />
            </mesh>
            {Array.from({ length: 10 }).map((_, s) => {
              const sy = 1.6 + s * 2.0;
              const stepElev = Math.min(eGF, 0.52 + s * 0.32);
              return (
                <group key={s}>
                  <mesh position={[wx(walkCenter + 0.1), stepElev, wz(sy)]} material={mats.basaltStep} castShadow receiveShadow>
                    <boxGeometry args={[parking.walkwayW - 0.75, 0.24, 1.38]} />
                  </mesh>
                  {s % 2 === 0 && (
                    <mesh
                      position={[wx(walkCenter - 1.35), stepElev + 1.05, wz(sy + 0.2)]}
                      rotation={[0.15, s * 1.1, 0]}
                      material={mats.canopyLeaf}
                    >
                      <planeGeometry args={[2.0, 2.0]} />
                    </mesh>
                  )}
                  {s % 3 === 1 && (
                    <group position={[wx(walkCenter - 1.25), stepElev, wz(sy)]}>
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

            {/* Flush Septic & UGR Inspection Hatches */}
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

            {/* Exact BIM GF Walls, Windows & Doors */}
            <BimFloorArchitecture
              floor={floors.gf}
              elevBottom={eGF}
              wallH={wallHGF}
              cutaway={cutaway}
              mats={mats}
              envBounds={envBounds}
              exteriorMat={extWallMat}
            />
            <pointLight position={[wx(xW + 3.5), eGF + 8.5, wz(yC + 3.5)]} color="#ffcf8c" intensity={45} distance={26} decay={1.5} />

            {/* Smart Under-Stair GF Laundry Niche (Washer, Dryer & Utility Sink tucked cleanly under high South stairs!) */}
            {floors.gf.underStairLaundry && (() => {
              const ln = floors.gf.underStairLaundry;
              return (
                <group>
                  <mesh position={[wx(ln.washerPos[0]), eGF + 1.45, wz(ln.washerPos[1])]} material={mats.quartz} castShadow>
                    <boxGeometry args={[2.0, 2.8, 2.0]} />
                  </mesh>
                  <mesh position={[wx(ln.dryerPos[0]), eGF + 1.45, wz(ln.dryerPos[1])]} material={mats.quartz} castShadow>
                    <boxGeometry args={[2.0, 2.8, 2.0]} />
                  </mesh>
                  <mesh position={[wx(ln.tubRect[0] + ln.tubRect[2] * 0.5), eGF + 1.35, wz(ln.tubRect[1] + ln.tubRect[3] * 0.5)]} material={mats.floorTile}>
                    <boxGeometry args={[ln.tubRect[2], 2.5, ln.tubRect[3]]} />
                  </mesh>
                </group>
              );
            })()}

            {/* Exact BIM GF Built-In Robes, Qibla Bed 1 (Feet SOUTH) & N/S Baths */}
            {floors.gf.robes.map((r) => (
              <BimRobe3D key={r.id} robe={r} elev={eGF + 0.12} heightFt={wallHGF} mats={mats} />
            ))}
            {floors.gf.beds.map((b) => (
              <BimBed3D key={b.id} bed={b} elev={eGF + 0.12} accent={mats.sageCloth} mats={mats} />
            ))}
            {floors.gf.baths.map((bt) => (
              <BimBath3D key={bt.id} bath={bt} elev={eGF + 0.12} mats={mats} />
            ))}

            {westStair ? (
              <WestGalleryStaircase stair={westStair} elevBottom={eGF + 0.1} storyH={heights.gf} mats={mats} />
            ) : uStair ? (
              <SwitchbackUStaircase stair={uStair} elevBottom={eGF + 0.1} storyH={heights.gf} mats={mats} />
            ) : (
              <GfLobbyLStaircase stair={gfStair} elevBottom={eGF + 0.1} storyH={heights.gf} mats={mats} />
            )}
          </group>

          {/* ---------- FIRST FLOOR (+14'-0" · GRAND 12'-0" CEILING · SHEET A-102) ---------- */}
          {showF1 && (
            <group>
              <mesh geometry={f1SlabGeo} material={mats.concrete} position={[0, e1F, 0]} castShadow receiveShadow />
              {westStair || uStair ? (() => {
                const stX1 = westStair ? westStair.x1 : uStair!.x1;
                return (
                  <group>
                    <mesh position={[wx(midX), e1F + 0.91, wz((yA + yC) * 0.5)]} material={mats.floorTile} receiveShadow>
                      <boxGeometry args={[coreW - 0.4, 0.06, yC - yA - 0.3]} />
                    </mesh>
                    <mesh position={[wx((stX1 + xE) * 0.5), e1F + 0.91, wz((yC + yE) * 0.5)]} material={mats.floorTile} receiveShadow>
                      <boxGeometry args={[xE - stX1 - 0.3, 0.06, yE - yC - 0.3]} />
                    </mesh>
                    <mesh position={[wx((xW + stX1) * 0.5), e1F + 0.91, wz((yD + yE) * 0.5)]} material={mats.floorTile} receiveShadow>
                      <boxGeometry args={[stX1 - xW - 0.3, 0.06, yE - yD - 0.3]} />
                    </mesh>
                  </group>
                );
              })() : (
                <mesh position={[wx((xW + xStW) * 0.5), e1F + 0.91, wz((yA + yE) * 0.5)]} material={mats.floorTile} receiveShadow>
                  <boxGeometry args={[xStW - xW - 0.3, 0.06, yE - yA - 0.4]} />
                </mesh>
              )}

              {/* Exact BIM 1F Walls, Windows & Doors */}
              <BimFloorArchitecture
                floor={floors.f1}
                elevBottom={e1F + 0.9}
                wallH={wallHF1}
                cutaway={cutaway}
                mats={mats}
                envBounds={envBounds}
                exteriorMat={extWallMat}
              />

              {/* 1F Grand Living Lounge: V3 East Fluted-Walnut TV Wall (Zero West Glare!) vs V1/V2 West TV Wall */}
              <group position={[0, e1F + 0.94, 0]}>
                {isEastTv ? (
                  <group>
                    {/* Fluted-Walnut 75" TV Feature Wall mounted flush on EAST Wall (hidden during East Cutaway for clear interior view!) */}
                    {!cutaway && (
                      <group>
                        <mesh position={[wx(xE - 0.85), 5.3, wz(yA + 7.6)]} material={mats.walnutSlat}>
                          <boxGeometry args={[0.45, 10.2, 9.4]} />
                        </mesh>
                        <mesh position={[wx(xE - 1.12), 5.2, wz(yA + 7.6)]} material={mats.ledWarm}>
                          <boxGeometry args={[0.08, 4.0, 7.0]} />
                        </mesh>
                        <mesh position={[wx(xE - 1.2), 5.2, wz(yA + 7.6)]} material={mats.charcoalMetal}>
                          <boxGeometry args={[0.15, 3.7, 6.7]} />
                        </mesh>
                        <mesh position={[wx(xE - 1.75), 0.8, wz(yA + 7.6)]} material={mats.basaltStep}>
                          <boxGeometry args={[1.55, 1.55, 9.0]} />
                        </mesh>
                      </group>
                    )}
                    {/* East-Facing Sculpted L-Sectional Sofa positioned cleanly along West Living Zone */}
                    <mesh position={[wx(xW + 3.2), 1.2, wz(yA + 6.8)]} material={mats.sofa} castShadow>
                      <boxGeometry args={[2.9, 2.35, 8.6]} />
                    </mesh>
                    <mesh position={[wx(xW + 5.8), 1.2, wz(yA + 9.8)]} material={mats.sofa} castShadow>
                      <boxGeometry args={[8.0, 2.35, 2.8]} />
                    </mesh>
                    <mesh position={[wx(xW + 4.2), 1.95, wz(yA + 5.0)]} material={mats.terracottaCloth}>
                      <boxGeometry args={[1.05, 1.1, 1.3]} />
                    </mesh>
                    <mesh position={[wx(xW + 4.2), 1.95, wz(yA + 8.6)]} material={mats.sageCloth}>
                      <boxGeometry args={[1.05, 1.1, 1.3]} />
                    </mesh>
                    <mesh position={[wx(midX - 0.8), 0.55, wz(yA + 6.6)]} scale={[0.85, 1.0, 1.45]} material={mats.quartz}>
                      <cylinderGeometry args={[1.95, 1.8, 1.08, 24]} />
                    </mesh>
                  </group>
                ) : (
                  <group>
                    {/* Fluted Burma-Teak 75" TV Feature Wall mounted flush on SOLID Insulated West AAC Wall */}
                    <mesh position={[wx(xW + 0.85), 5.3, wz(yA + 8.0)]} material={mats.teakSoffit}>
                      <boxGeometry args={[0.45, 10.4, 9.6]} />
                    </mesh>
                    <mesh position={[wx(xW + 1.12), 5.2, wz(yA + 8.0)]} material={mats.ledWarm}>
                      <boxGeometry args={[0.08, 4.0, 7.0]} />
                    </mesh>
                    <mesh position={[wx(xW + 1.2), 5.2, wz(yA + 8.0)]} material={mats.charcoalMetal}>
                      <boxGeometry args={[0.15, 3.7, 6.7]} />
                    </mesh>
                    <mesh position={[wx(xW + 1.75), 0.8, wz(yA + 8.0)]} material={mats.basaltStep}>
                      <boxGeometry args={[1.55, 1.55, 9.2]} />
                    </mesh>

                    {/* Sculpted L-Sectional Sofa positioned cleanly West of the East Ribbon Stair gallery (5'-0" open arrival aisle!) */}
                    <mesh position={[wx(xStW - 3.4), 1.2, wz(yA + 7.0)]} material={mats.sofa} castShadow>
                      <boxGeometry args={[2.9, 2.35, 8.8]} />
                    </mesh>
                    <mesh position={[wx(xStW - 6.1), 1.2, wz(yA + 10.0)]} material={mats.sofa} castShadow>
                      <boxGeometry args={[8.2, 2.35, 2.8]} />
                    </mesh>
                    <mesh position={[wx(xStW - 4.4), 1.95, wz(yA + 5.0)]} material={mats.terracottaCloth}>
                      <boxGeometry args={[1.05, 1.1, 1.3]} />
                    </mesh>
                    <mesh position={[wx(xStW - 4.4), 1.95, wz(yA + 8.8)]} material={mats.sageCloth}>
                      <boxGeometry args={[1.05, 1.1, 1.3]} />
                    </mesh>
                    <mesh position={[wx(xW + 7.8), 0.55, wz(yA + 6.6)]} scale={[0.85, 1.0, 1.45]} material={mats.quartz}>
                      <cylinderGeometry args={[2.0, 1.85, 1.08, 24]} />
                    </mesh>
                  </group>
                )}

                {/* Architectural Structural End-Post C-C2 receiving 1F Sliding Glass Divider cleanly */}
                <mesh position={[wx(env.xC2), wallHF1 * 0.5, wz(yC)]} material={isVerdantCFrame ? mats.charcoalMetal : mats.concrete} castShadow receiveShadow>
                  <boxGeometry args={[0.83, wallHF1, 0.83]} />
                </mesh>

                {/* V3 Verdant C-Frame: Bold Matte-Black Architectural Portal Frame along Grid C framing the Kitchen Glass Divider */}
                {isVerdantCFrame && floors.f1.glassDividers[0] && (() => {
                  const div = floors.f1.glassDividers[0];
                  return (
                    <group>
                      <mesh position={[wx((div.x1 + div.x2) * 0.5), wallHF1 - 0.55, wz(yC)]} material={mats.charcoalMetal} castShadow>
                        <boxGeometry args={[div.x2 - div.x1 + 0.5, 1.05, 0.88]} />
                      </mesh>
                      <mesh position={[wx(div.x1 - 0.25), wallHF1 * 0.5, wz(yC)]} material={mats.charcoalMetal} castShadow>
                        <boxGeometry args={[0.58, wallHF1, 0.88]} />
                      </mesh>
                    </group>
                  );
                })()}

                {/* 1:1 BIM-Synced FULL ARCHITECTURAL OPEN CHEF'S KITCHEN + 9' WATERFALL ISLAND + 6-SEAT DINING */}
                {floors.f1.kitchen && (() => {
                  const k = floors.f1.kitchen;
                  const [rx, ry, rw, rh] = k.rearCounter;
                  const [retX, retY, retW, retH] = k.returnCounter;
                  const [fx, fy, fw, fh] = k.fridgeRect;
                  const [hx, hy, hw, hh] = k.hobRect;
                  const [sx, sy, sw, sh] = k.sinkRect;
                  const [ix, iy, iw, ih] = k.islandRect;
                  const [dx, dy, dw, dh] = k.diningTable;
                  return (
                    <group>
                      {/* L-Shaped Teak Base Cabinets + White Quartz Countertops */}
                      <mesh position={[wx(rx + rw * 0.5), 1.4, wz(ry + rh * 0.5)]} material={mats.teakRich} castShadow>
                        <boxGeometry args={[rw, 2.8, rh]} />
                      </mesh>
                      <mesh position={[wx(rx + rw * 0.5), 2.9, wz(ry + rh * 0.5)]} material={mats.quartz}>
                        <boxGeometry args={[rw + 0.08, 0.2, rh + 0.08]} />
                      </mesh>
                      <mesh position={[wx(retX + retW * 0.5), 1.4, wz(retY + retH * 0.5)]} material={mats.teakRich} castShadow>
                        <boxGeometry args={[retW, 2.8, retH]} />
                      </mesh>
                      <mesh position={[wx(retX + retW * 0.5), 2.9, wz(retY + retH * 0.5)]} material={mats.quartz}>
                        <boxGeometry args={[retW + 0.08, 0.2, retH + 0.08]} />
                      </mesh>
                      {/* Sleek Tall Oven/Pantry Tower on South Return (West end for East-Wall Kitchen vs East end for West-Wall Kitchen) */}
                      <mesh position={[wx(rx > midX ? retX + 1.15 : retX + retW - 1.3), 4.0, wz(retY + retH * 0.5)]} material={mats.teakSoffit} castShadow>
                        <boxGeometry args={[2.1, 8.0, retH]} />
                      </mesh>
                      <mesh position={[wx(rx > midX ? retX + 1.15 : retX + retW - 1.3), 4.3, wz(retY - 0.04)]} material={mats.charcoalMetal}>
                        <boxGeometry args={[1.5, 1.8, 0.08]} />
                      </mesh>
                      {/* Double-Door Brushed Dark Stainless Refrigerator (REF) */}
                      <mesh position={[wx(fx + fw * 0.5), 3.3, wz(fy + fh * 0.5)]} material={mats.charcoalMetal} castShadow>
                        <boxGeometry args={[fw, 6.6, fh]} />
                      </mesh>
                      <mesh position={[wx(rx > midX ? fx - 0.04 : fx + fw + 0.04), 3.4, wz(fy + fh * 0.5)]} material={mats.bronzeMetal}>
                        <boxGeometry args={[0.06, 2.2, 0.14]} />
                      </mesh>
                      {/* 4-Burner Glass Cooktop (HOB) + Stainless Range Hood */}
                      <mesh position={[wx(hx + hw * 0.5), 3.04, wz(hy + hh * 0.5)]} material={mats.charcoalMetal}>
                        <boxGeometry args={[hw, 0.08, hh]} />
                      </mesh>
                      {[
                        [hx + hw * 0.3, hy + hh * 0.28],
                        [hx + hw * 0.72, hy + hh * 0.28],
                        [hx + hw * 0.3, hy + hh * 0.72],
                        [hx + hw * 0.72, hy + hh * 0.72],
                      ].map(([bx, by], i) => (
                        <mesh key={i} position={[wx(bx), 3.1, wz(by)]} material={mats.bronzeMetal}>
                          <cylinderGeometry args={[0.26, 0.26, 0.04, 12]} />
                        </mesh>
                      ))}
                      <mesh position={[wx(hx + hw * 0.5), 7.1, wz(hy + hh * 0.5)]} material={mats.charcoalMetal}>
                        <boxGeometry args={[hw + 0.2, 0.75, hh + 0.3]} />
                      </mesh>
                      {/* Double-Bowl Stainless Kitchen Sink + Faucet */}
                      <mesh position={[wx(sx + sw * 0.5), 3.03, wz(sy + sh * 0.5)]} material={mats.basaltStep}>
                        <boxGeometry args={[sw, 0.06, sh]} />
                      </mesh>
                      <mesh position={[wx(sx + 0.2), 3.55, wz(sy + sh * 0.5)]} material={mats.charcoalMetal}>
                        <cylinderGeometry args={[0.06, 0.06, 1.0, 8]} />
                      </mesh>

                      {/* 9'-0" Quartz Waterfall Breakfast Island (V3 Vertically Fluted Oak Base!) + 4 Sleek Barstools */}
                      <mesh position={[wx(ix + iw * 0.5), 1.45, wz(iy + ih * 0.5)]} material={isVerdantCFrame ? mats.walnutSlat : mats.quartz} castShadow receiveShadow>
                        <boxGeometry args={[iw, 2.9, ih]} />
                      </mesh>
                      <mesh position={[wx(ix + iw * 0.5), 2.94, wz(iy + ih * 0.5)]} material={mats.linen}>
                        <boxGeometry args={[iw + 0.2, 0.14, ih + 0.1]} />
                      </mesh>
                      {k.stools.map(([stx, sty], idx) => (
                        <group key={idx} position={[wx(stx), 0, wz(sty)]}>
                          <mesh position={[0, 1.05, 0]} material={mats.charcoalMetal}>
                            <cylinderGeometry args={[0.08, 0.14, 2.1, 10]} />
                          </mesh>
                          <mesh position={[0, 2.15, 0]} material={mats.teakRich} castShadow>
                            <cylinderGeometry args={[0.52, 0.48, 0.18, 14]} />
                          </mesh>
                        </group>
                      ))}

                      {/* Sculpted 6-Seat Solid Teak Dining Table (Slender Top + Legs — NOT a solid box!) + 6 Chairs */}
                      <mesh position={[wx(dx + dw * 0.5), 2.48, wz(dy + dh * 0.5)]} material={mats.teakRich} castShadow receiveShadow>
                        <boxGeometry args={[dw, 0.22, dh]} />
                      </mesh>
                      {[
                        [dx + 0.4, dy + 0.6],
                        [dx + dw - 0.4, dy + 0.6],
                        [dx + 0.4, dy + dh - 0.6],
                        [dx + dw - 0.4, dy + dh - 0.6],
                      ].map(([lx, ly], i) => (
                        <mesh key={i} position={[wx(lx), 1.2, wz(ly)]} material={mats.charcoalMetal}>
                          <boxGeometry args={[0.2, 2.4, 0.2]} />
                        </mesh>
                      ))}
                      {k.diningChairs.map(([chx, chy], idx) => {
                        const isHorizTable = dw > dh;
                        const isFirstSide = idx < 3;
                        return (
                          <group key={idx} position={[wx(chx), 0, wz(chy)]}>
                            <mesh position={[0, 1.48, 0]} material={mats.sofa} castShadow>
                              <boxGeometry args={[isHorizTable ? 1.25 : 1.1, 0.22, isHorizTable ? 1.1 : 1.25]} />
                            </mesh>
                            <mesh
                              position={[
                                isHorizTable ? 0 : isFirstSide ? -0.48 : 0.48,
                                2.18,
                                isHorizTable ? (isFirstSide ? -0.48 : 0.48) : 0,
                              ]}
                              material={mats.teakRich}
                            >
                              <boxGeometry args={[isHorizTable ? 1.2 : 0.16, 1.35, isHorizTable ? 0.16 : 1.2]} />
                            </mesh>
                            {[-0.42, 0.42].map((lx) =>
                              [-0.48, 0.48].map((lz) => (
                                <mesh key={`${lx}-${lz}`} position={[lx, 0.72, lz]} material={mats.charcoalMetal}>
                                  <boxGeometry args={[0.1, 1.4, 0.1]} />
                                </mesh>
                              ))
                            )}
                          </group>
                        );
                      })}
                    </group>
                  );
                })()}
              </group>

              {/* Soaring Double-Height Atrium Chandelier (V3 3 Interlocking Catenary LED Ribbon Arcs vs V1/V2 Multi-Globe Brass!) */}
              {isVerdantCFrame ? (
                <group position={[wx(atrCx), eRF - 0.2, wz(atrCz)]}>
                  {ribbonArcGeos.map((arc, idx) => (
                    <group key={`v3-arc-${idx}`}>
                      <mesh geometry={arc.tube} material={mats.ledWarm} />
                      {[arc.pStart, arc.pEnd].map((pt, pi) => (
                        <mesh key={pi} position={[pt.x, pt.y * 0.5, pt.z]} material={mats.charcoalMetal}>
                          <cylinderGeometry args={[0.025, 0.025, Math.abs(pt.y), 6]} />
                        </mesh>
                      ))}
                    </group>
                  ))}
                  <pointLight position={[0, -9.5, 0]} color="#ffe2b0" intensity={54} distance={38} decay={1.4} />
                </group>
              ) : (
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
              )}

              {/* Exact BIM 1F Built-In Robe (BIR-2), Qibla Bed 2 (Feet SOUTH) & N/S Baths */}
              {floors.f1.robes.map((r) => (
                <BimRobe3D key={r.id} robe={r} elev={e1F + 0.94} heightFt={wallHF1} mats={mats} />
              ))}
              {floors.f1.beds.map((b) => (
                <BimBed3D key={b.id} bed={b} elev={e1F + 0.94} accent={mats.terracottaCloth} mats={mats} />
              ))}
              {floors.f1.baths.map((bt) => (
                <BimBath3D key={bt.id} bath={bt} elev={e1F + 0.94} mats={mats} />
              ))}

              {/* 1F Under-Stair Sculpted Teak & Basalt Display Plinth (Reclaims low starter wedge under Steps 1-4!) */}
              {floors.f1.underStairBench && (() => {
                const bn = floors.f1.underStairBench;
                return (
                  <group position={[wx(bn.x + bn.w * 0.5), e1F + 0.94, wz(bn.y + bn.h * 0.5)]}>
                    <mesh position={[0, 0.42, 0]} material={mats.basaltStep} castShadow receiveShadow>
                      <boxGeometry args={[bn.w, 0.84, bn.h]} />
                    </mesh>
                    <mesh position={[0, 0.9, 0]} material={mats.teakRich} receiveShadow>
                      <boxGeometry args={[bn.w + 0.08, 0.14, bn.h + 0.08]} />
                    </mesh>
                    <mesh position={[-bn.w * 0.5 - 0.02, 0.1, 0]} material={mats.ledWarm}>
                      <boxGeometry args={[0.04, 0.06, bn.h - 0.25]} />
                    </mesh>
                  </group>
                );
              })()}

              {westStair ? (
                <WestGalleryStaircase stair={westStair} elevBottom={e1F + 0.9} storyH={heights.f1} mats={mats} />
              ) : uStair ? (
                <SwitchbackUStaircase stair={uStair} elevBottom={e1F + 0.9} storyH={heights.f1} mats={mats} />
              ) : (
                <CantileverGlassStaircase stair={upperStair} elevBottom={e1F + 0.9} storyH={heights.f1} mats={mats} />
              )}
            </group>
          )}

          {/* ---------- SECOND FLOOR (+26'-0" · 11'-6" CEILING · SHEET A-103) ---------- */}
          {showF2 && (
            <group>
              <mesh geometry={f2SlabGeo} material={mats.concrete} position={[0, e2F, 0]} castShadow receiveShadow />
              {/* Frameless Glass Sky-Bridge Guardrail overlooking 23' Open-Ceiling Atrium */}
              {westStair ? (
                <group>
                  {/* V3 West Gallery Sky-Bridge Guardrail overlooking 23'-0" Transverse Central Atrium */}
                  <mesh position={[wx(atrium.x0), e2F + 0.9 + 1.75, wz((atrium.y0 + atrium.y1) * 0.5)]} material={mats.railingGlass}>
                    <boxGeometry args={[0.1, 3.5, atrium.y1 - atrium.y0]} />
                  </mesh>
                  <mesh position={[wx(atrium.x0), e2F + 0.9 + 3.52, wz((atrium.y0 + atrium.y1) * 0.5)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[0.2, 0.1, atrium.y1 - atrium.y0 + 0.1]} />
                  </mesh>
                </group>
              ) : uStair ? (
                <group>
                  {/* West Sky-Bridge Edge overlooking 23'-0" Central Atrium Dining */}
                  <mesh position={[wx(atrium.x0), e2F + 0.9 + 1.75, wz((atrium.y0 + atrium.y1) * 0.5)]} material={mats.railingGlass}>
                    <boxGeometry args={[0.1, 3.5, atrium.y1 - atrium.y0]} />
                  </mesh>
                  <mesh position={[wx(atrium.x0), e2F + 0.9 + 3.52, wz((atrium.y0 + atrium.y1) * 0.5)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[0.2, 0.1, atrium.y1 - atrium.y0 + 0.1]} />
                  </mesh>
                  {/* South Atrium Edge along SE Vestibule (from atrium.x0 to Bath 4 West wall) */}
                  <mesh position={[wx((atrium.x0 + Math.min(atrium.x1, xE - 6.8)) * 0.5), e2F + 0.9 + 1.75, wz(atrium.y1)]} material={mats.railingGlass}>
                    <boxGeometry args={[Math.max(2.6, Math.min(atrium.x1, xE - 6.8) - atrium.x0), 3.5, 0.1]} />
                  </mesh>
                  <mesh position={[wx((atrium.x0 + Math.min(atrium.x1, xE - 6.8)) * 0.5), e2F + 0.9 + 3.52, wz(atrium.y1)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[Math.max(2.6, Math.min(atrium.x1, xE - 6.8) - atrium.x0) + 0.1, 0.1, 0.2]} />
                  </mesh>
                </group>
              ) : (
                <group>
                  <mesh position={[wx((atrium.x0 + atrium.x1) * 0.5), e2F + 0.9 + 1.75, wz(atrium.y1)]} material={mats.railingGlass}>
                    <boxGeometry args={[atrium.x1 - atrium.x0, 3.5, 0.1]} />
                  </mesh>
                  <mesh position={[wx((atrium.x0 + atrium.x1) * 0.5), e2F + 0.9 + 3.52, wz(atrium.y1)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[atrium.x1 - atrium.x0 + 0.1, 0.1, 0.2]} />
                  </mesh>
                </group>
              )}

              {/* Exact BIM 2F Walls, Windows & Doors */}
              <BimFloorArchitecture
                floor={floors.f2}
                elevBottom={e2F + 0.9}
                wallH={wallHF2}
                cutaway={cutaway}
                mats={mats}
                envBounds={envBounds}
                exteriorMat={extWallMat}
              />

              {/* Reclaimed 2F Built-In Architectural Study Nook & Floating Teak Bookshelves beside Bath 3 */}
              {floors.f2.studyNook && (() => {
                const sn = floors.f2.studyNook;
                const dCx = wx(sn.x + sn.w * 0.5);
                const dCz = wz(sn.y + sn.h * 0.5);
                return (
                  <group position={[0, e2F + 0.94, 0]}>
                    {/* Floating Burma-Teak Study Desk Top + Charcoal Frame */}
                    <mesh position={[dCx, 2.45, dCz]} material={mats.teakRich} castShadow receiveShadow>
                      <boxGeometry args={[sn.w, 0.18, sn.h]} />
                    </mesh>
                    {[-sn.h * 0.44, sn.h * 0.44].map((dz, idx) => (
                      <mesh key={idx} position={[dCx, 1.2, dCz + dz]} material={mats.charcoalMetal}>
                        <boxGeometry args={[sn.w - 0.12, 2.4, 0.12]} />
                      </mesh>
                    ))}
                    {/* Twin Floating Backlit Bookshelves on Solid Bath 3 East Wall */}
                    {[4.6, 6.2].map((sy, idx) => (
                      <group key={idx}>
                        <mesh position={[wx(sn.x + 0.52), sy, dCz]} material={mats.teakSoffit} castShadow>
                          <boxGeometry args={[1.0, 0.14, sn.h - 0.15]} />
                        </mesh>
                        <mesh position={[wx(sn.x + 0.14), sy - 0.09, dCz]} material={mats.ledWarm}>
                          <boxGeometry args={[0.06, 0.04, sn.h - 0.45]} />
                        </mesh>
                      </group>
                    ))}
                    {/* Warm Brass Task Lamp on Desk */}
                    <mesh position={[wx(sn.x + 0.65), 3.15, wz(sn.y + 0.8)]} material={mats.bronzeMetal}>
                      <cylinderGeometry args={[0.05, 0.22, 1.2, 10]} />
                    </mesh>
                    <mesh position={[wx(sn.x + 0.72), 3.75, wz(sn.y + 0.8)]} material={mats.ledWarm}>
                      <sphereGeometry args={[0.18, 10, 10]} />
                    </mesh>
                    {/* Ergonomic Desk Chair tucked cleanly East of Desk */}
                    <group position={[wx(sn.x + sn.w + 0.75), 0, dCz]}>
                      <mesh position={[0, 1.48, 0]} material={mats.sofa} castShadow>
                        <boxGeometry args={[1.2, 0.22, 1.25]} />
                      </mesh>
                      <mesh position={[0.52, 2.18, 0]} material={mats.teakRich}>
                        <boxGeometry args={[0.16, 1.32, 1.2]} />
                      </mesh>
                      <mesh position={[0, 0.72, 0]} material={mats.charcoalMetal}>
                        <cylinderGeometry args={[0.1, 0.45, 1.4, 10]} />
                      </mesh>
                    </group>
                  </group>
                );
              })()}

              {/* Exact BIM 2F Built-In Robes (BIR-3/4/5), ALL 3 Qibla Beds (Feet SOUTH!) & 3 N/S Baths */}
              {floors.f2.robes.map((r) => (
                <BimRobe3D key={r.id} robe={r} elev={e2F + 0.94} heightFt={wallHF2} mats={mats} />
              ))}
              {floors.f2.beds.map((b, idx) => (
                <BimBed3D
                  key={b.id}
                  bed={b}
                  elev={e2F + 0.94}
                  accent={idx === 1 ? mats.sageCloth : mats.terracottaCloth}
                  mats={mats}
                />
              ))}
              {floors.f2.baths.map((bt) => (
                <BimBath3D key={bt.id} bath={bt} elev={e2F + 0.94} mats={mats} />
              ))}

              {westStair ? (
                <WestGalleryStaircase stair={westStair} elevBottom={e2F + 0.9} storyH={heights.f2} mats={mats} />
              ) : uStair ? (
                <SwitchbackUStaircase stair={uStair} elevBottom={e2F + 0.9} storyH={heights.f2} mats={mats} />
              ) : (
                <HarpCableSkyStaircase stair={upperStair} elevBottom={e2F + 0.9} storyH={heights.f2} mats={mats} />
              )}
            </group>
          )}

          {/* ---------- THIRD FLOOR SKY PENTHOUSE & GLASS INFINITY POOL (+37'-6" · SHEET A-104) ---------- */}
          {showRoof && (
            <group>
              <mesh geometry={rfSlabGeo} material={mats.concrete} position={[0, eRF, 0]} castShadow receiveShadow />
              {/* Warm Slatted Teak Soffit crowning the 23'-6" Open Atrium */}
              <mesh position={[wx(atrCx), eRF - 0.12, wz(atrCz)]} material={mats.teakSoffit}>
                <boxGeometry args={[atrium.x1 - atrium.x0 - 0.15, 0.16, atrium.y1 - atrium.y0 - 0.15]} />
              </mesh>

              {/* Exact BIM 3F Penthouse Walls, Glazing & Doors */}
              <BimFloorArchitecture
                floor={floors.roof}
                elevBottom={eRF + 0.95}
                wallH={wallHRF}
                cutaway={cutaway}
                mats={mats}
                envBounds={envBounds}
                exteriorMat={extWallMat}
              />
              {/* 3F Frameless Glass & Bronze Stairwell Arrival Balustrade */}
              {westStair ? (
                <group>
                  <mesh position={[wx(westStair.x1), eRF + 0.95 + 1.7, wz((westStair.y0 + westStair.y1) * 0.5)]} material={mats.railingGlass}>
                    <boxGeometry args={[0.08, 3.4, westStair.y1 - westStair.y0]} />
                  </mesh>
                  <mesh position={[wx(westStair.x1), eRF + 0.95 + 3.42, wz((westStair.y0 + westStair.y1) * 0.5)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[0.1, 0.1, westStair.y1 - westStair.y0 + 0.1]} />
                  </mesh>
                  <mesh position={[wx((westStair.x0 + westStair.x1) * 0.5), eRF + 0.95 + 1.7, wz(westStair.y0)]} material={mats.railingGlass}>
                    <boxGeometry args={[westStair.x1 - westStair.x0, 3.4, 0.08]} />
                  </mesh>
                  <mesh position={[wx((westStair.x0 + westStair.x1) * 0.5), eRF + 0.95 + 3.42, wz(westStair.y0)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[westStair.x1 - westStair.x0 + 0.1, 0.1, 0.1]} />
                  </mesh>
                </group>
              ) : uStair ? (
                <group>
                  <mesh position={[wx(uStair.x1), eRF + 0.95 + 1.7, wz((uStair.y0 + uStair.y1) * 0.5)]} material={mats.railingGlass}>
                    <boxGeometry args={[0.08, 3.4, uStair.y1 - uStair.y0]} />
                  </mesh>
                  <mesh position={[wx(uStair.x1), eRF + 0.95 + 3.42, wz((uStair.y0 + uStair.y1) * 0.5)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[0.1, 0.1, uStair.y1 - uStair.y0 + 0.1]} />
                  </mesh>
                  <mesh position={[wx((uStair.midX + uStair.x1) * 0.5), eRF + 0.95 + 1.7, wz(uStair.y0)]} material={mats.railingGlass}>
                    <boxGeometry args={[uStair.x1 - uStair.midX, 3.4, 0.08]} />
                  </mesh>
                  <mesh position={[wx((uStair.midX + uStair.x1) * 0.5), eRF + 0.95 + 3.42, wz(uStair.y0)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[uStair.x1 - uStair.midX + 0.1, 0.1, 0.1]} />
                  </mesh>
                </group>
              ) : (
                <group>
                  <mesh position={[wx(upperStair.x0), eRF + 0.95 + 1.7, wz((yC + upperStair.y1) * 0.5)]} material={mats.railingGlass}>
                    <boxGeometry args={[0.08, 3.4, upperStair.y1 - yC]} />
                  </mesh>
                  <mesh position={[wx(upperStair.x0), eRF + 0.95 + 3.42, wz((yC + upperStair.y1) * 0.5)]} material={mats.bronzeMetal}>
                    <boxGeometry args={[0.1, 0.1, upperStair.y1 - yC + 0.1]} />
                  </mesh>
                </group>
              )}
              <pointLight position={[wx(midX), eRF + 7.5, wz(yA + 6.0)]} color="#ffdfa8" intensity={42} distance={34} decay={1.4} />

              {/* Exact BIM 3F Penthouse Bed 6, LUXURY BIR-6, Private Spa Bath 5 & Pool Bath 6 */}
              {floors.roof.robes.map((r) => (
                <BimRobe3D key={r.id} robe={r} elev={eRF + 0.98} heightFt={wallHRF} mats={mats} />
              ))}
              {floors.roof.beds.map((b) => (
                <BimBed3D key={b.id} bed={b} elev={eRF + 0.98} accent={mats.terracottaCloth} mats={mats} />
              ))}
              {floors.roof.baths.map((bt) => (
                <BimBath3D key={bt.id} bath={bt} elev={eRF + 0.98} mats={mats} />
              ))}

              {/* 3F Sky Pool Lounge Bar & South-Facing Resort Sofa */}
              {westStair || uStair ? (
                <group>
                  <mesh position={[wx(xE - 1.9), eRF + 2.5, wz(yC + 6.8)]} material={mats.teakRich} castShadow>
                    <boxGeometry args={[2.1, 3.0, 6.8]} />
                  </mesh>
                  <mesh position={[wx(xE - 1.9), eRF + 4.05, wz(yC + 6.8)]} material={mats.quartz}>
                    <boxGeometry args={[2.25, 0.16, 6.95]} />
                  </mesh>
                  <mesh position={[wx(env.xSp + 4.2), eRF + 2.1, wz(yC + 4.2)]} material={mats.sofa} castShadow>
                    <boxGeometry args={[6.4, 2.2, 2.8]} />
                  </mesh>
                </group>
              ) : (
                <group>
                  <mesh position={[wx(xW + 1.9), eRF + 2.5, wz(yC + 5.4)]} material={mats.teakRich} castShadow>
                    <boxGeometry args={[2.2, 3.0, 7.2]} />
                  </mesh>
                  <mesh position={[wx(xW + 9.2), eRF + 2.1, wz(yC + 3.8)]} material={mats.sofa} castShadow>
                    <boxGeometry args={[6.8, 2.2, 2.8]} />
                  </mesh>
                </group>
              )}

              {/* Rooftop Glass-Edge Infinity Pool + Teak Sun Deck (V3 Flush-Step Entry from East Sun Deck — ZERO 4ft blocking wall!) */}
              <mesh position={[wx(midX), eRF + 1.15, wz((yD + yE) * 0.5)]} material={mats.teakSoffit} receiveShadow>
                <boxGeometry args={[coreW + 1.0, 0.42, yE - yD + 1.6]} />
              </mesh>
              <mesh position={[pCx, eRF + 1.1 + (pDepth - 0.5) * 0.5, pCz]} material={mats.poolFloor}>
                <boxGeometry args={[pSpec.w, pDepth - 0.5, pSpec.l]} />
              </mesh>
              {poolPos ? (
                /* V3 Resort Flush-Step East Basin (Waterproof teak-clad coping bench + 2 external teak step-up treads + 2 submerged interior steps!) */
                <group>
                  {/* Waterproof East Basin Wall + Wide Teak/Travertine Coping Rim Flush with Water */}
                  <mesh position={[pCx + pSpec.w * 0.5 + 0.45, eRF + 1.1 + pDepth * 0.5, pCz]} material={mats.teakRich} castShadow receiveShadow>
                    <boxGeometry args={[0.95, pDepth, pSpec.l + 0.5]} />
                  </mesh>
                  <mesh position={[pCx + pSpec.w * 0.5 + 0.48, eRF + 1.1 + pDepth + 0.06, pCz]} material={mats.quartz} castShadow receiveShadow>
                    <boxGeometry args={[1.12, 0.14, pSpec.l + 0.6]} />
                  </mesh>
                  {/* 2 Wide External Teak Resort Step-Up Treads from East Sun-Lounger Deck */}
                  <mesh position={[pCx + pSpec.w * 0.5 + 1.45, eRF + 1.1 + pDepth * 0.34, pCz]} material={mats.teakSoffit} castShadow receiveShadow>
                    <boxGeometry args={[1.05, pDepth * 0.66, pSpec.l - 2.0]} />
                  </mesh>
                  <mesh position={[pCx + pSpec.w * 0.5 + 2.45, eRF + 1.1 + pDepth * 0.17, pCz]} material={mats.teakRich} castShadow receiveShadow>
                    <boxGeometry args={[1.05, pDepth * 0.33, pSpec.l - 2.0]} />
                  </mesh>
                  {/* 2 Wide Submerged Turquoise Interior Pool Entry Steps */}
                  {[0, 1].map((st) => (
                    <mesh key={`pstep-${st}`} position={[pCx + pSpec.w * 0.5 - 0.52 - st * 0.9, eRF + 1.1 + 2.75 - st * 0.95, pCz]} material={mats.poolFloor}>
                      <boxGeometry args={[0.9, 0.36, pSpec.l - 2.4]} />
                    </mesh>
                  ))}
                  {/* Flush Travertine-Capped North Basin Wall */}
                  <mesh position={[pCx, eRF + 1.1 + pDepth * 0.5, pCz - pSpec.l * 0.5 - 0.3]} material={mats.concreteWarm}>
                    <boxGeometry args={[pSpec.w + 0.9, pDepth, 0.7]} />
                  </mesh>
                </group>
              ) : (
                <>
                  <mesh position={[pCx + pSpec.w * 0.5 + 0.3, eRF + 1.1 + pDepth * 0.5, pCz]} material={mats.concrete}>
                    <boxGeometry args={[0.8, pDepth, pSpec.l + 0.8]} />
                  </mesh>
                  <mesh position={[pCx, eRF + 1.1 + pDepth * 0.5, pCz - pSpec.l * 0.5 - 0.3]} material={mats.concrete}>
                    <boxGeometry args={[pSpec.w + 0.8, pDepth, 0.8]} />
                  </mesh>
                </>
              )}
              <mesh position={[pCx - pSpec.w * 0.5 - 0.1, eRF + 1.1 + pDepth * 0.5, pCz]} material={mats.acrylicPool}>
                <boxGeometry args={[0.24, pDepth - 0.28, pSpec.l + 0.1]} />
              </mesh>
              <mesh position={[pCx, eRF + 1.1 + pDepth * 0.5, pCz + pSpec.l * 0.5 + 0.1]} material={mats.acrylicPool}>
                <boxGeometry args={[pSpec.w + 0.1, pDepth - 0.28, 0.24]} />
              </mesh>
              <mesh ref={poolWaterRef} position={[pCx, eRF + 1.1 + pDepth - 0.22, pCz]} material={mats.poolWater}>
                <boxGeometry args={[pSpec.w - 0.1, 0.26, pSpec.l - 0.1]} />
              </mesh>

              {/* V3 Resort East-South 170 sf Teak Sun-Lounger & BBQ Deck right beside Flush-Step Lap Pool */}
              {poolPos && (
                <group position={[0, eRF + 1.38, 0]}>
                  {[0, 1].map((li) => {
                    const lx = env.xSp + 5.15 + li * 3.35;
                    const ly = yD + 6.4;
                    return (
                      <group key={`v3-lounger-${li}`} position={[wx(lx), 0, wz(ly)]}>
                        <mesh position={[0, 0.45, 0]} material={mats.teakRich} castShadow>
                          <boxGeometry args={[2.3, 0.45, 6.2]} />
                        </mesh>
                        <mesh position={[0, 0.82, 0.4]} material={mats.linen} receiveShadow>
                          <boxGeometry args={[2.1, 0.32, 4.6]} />
                        </mesh>
                        <mesh position={[0, 1.38, -2.1]} rotation={[0.45, 0, 0]} material={mats.linen} castShadow>
                          <boxGeometry args={[2.1, 0.3, 1.8]} />
                        </mesh>
                      </group>
                    );
                  })}
                  {/* Resort Outdoor BBQ & Stone Drink Counter along East Deck Edge */}
                  <mesh position={[wx(xE - 1.2), 1.45, wz(yD + 11.4)]} material={mats.basaltMatte} castShadow>
                    <boxGeometry args={[1.9, 2.9, 4.8]} />
                  </mesh>
                  <mesh position={[wx(xE - 1.2), 2.96, wz(yD + 11.4)]} material={mats.quartz}>
                    <boxGeometry args={[2.0, 0.14, 4.9]} />
                  </mesh>
                </group>
              )}
            </group>
          )}
        </group>
      )}

      {/* ===================== X-RAY STRUCTURAL FRAME & SUB-PLINTH FARIDPUR MEP ===================== */}
      {xray && (
        <group>
          {state.geometry.columns.map((col) => {
            const isPool = col.grid === 'D' || col.grid === 'E';
            const isSpine = col.line.includes('Spine');
            const isWest = col.line.includes('West');
            const color = isPool ? '#f59e0b' : isSpine ? '#10b981' : '#f97316';
            const hFt = col.grid === 'A' ? eRF + wallHRF + 2.0 : eRF + 1.2;
            const colX = col.id === 'C-C2' ? env.xC2 : isSpine ? env.xSp : isWest ? env.xW : env.xE;
            const colY = col.grid === 'A' ? yA : col.grid === 'C' ? yC : col.grid === 'D' ? yD : yE;
            return (
              <mesh key={col.id} position={[wx(colX), hFt * 0.5, wz(colY)]}>
                <boxGeometry args={[col.size_in[0] / 12, hFt, col.size_in[1] / 12]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} />
              </mesh>
            );
          })}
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
          {/* Official Dag 3727 Soil Report: 16" Compensated RCC Mat @ -5'-6" + 30' Sand Compaction Pile Zone */}
          <mesh position={[wx(midX), -5.5, wz((yA + yE) * 0.5)]}>
            <boxGeometry args={[coreW + 1.8, 1.35, yE - yA + 3.2]} />
            <meshStandardMaterial color="#64748b" emissive="#334155" emissiveIntensity={0.4} transparent opacity={0.85} />
          </mesh>
          <mesh position={[wx(midX), -21.2, wz((yA + yE) * 0.5)]}>
            <boxGeometry args={[coreW + 2.2, 30.0, yE - yA + 3.6]} />
            <meshStandardMaterial color="#eab308" emissive="#a16207" emissiveIntensity={0.28} transparent opacity={0.22} wireframe />
          </mesh>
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
