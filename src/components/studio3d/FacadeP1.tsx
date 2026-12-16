'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DesignState, FloorSlice } from '@/lib/types';
import { StudioMaterialSet } from '@/lib/textures';
import { PLINTH_Y, wx, wz } from '@/lib/coords';
import { buildBimModel } from '@/lib/bimModel';

interface FacadeP1Props {
  state: DesignState;
  mats: StudioMaterialSet;
  slice: FloorSlice;
  cutaway: boolean;
  xray: boolean;
}

/** Organic smooth curved concrete balcony bowl with frameless glass rail & lush alpha-cutout hanging fern curtain */
const OrganicCurvedBalcony: React.FC<{
  poly: [number, number][];
  outerLip: [number, number][];
  elev: number;
  mats: StudioMaterialSet;
  withFerns?: boolean;
}> = ({ poly, outerLip, elev, mats, withFerns = true }) => {
  const { slabGeo, glassGeo, railGeo, fernGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    poly.forEach(([x, y], i) => {
      if (i === 0) shape.moveTo(wx(x), -wz(y));
      else shape.lineTo(wx(x), -wz(y));
    });
    shape.closePath();

    const sGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.0,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 32,
    });
    sGeo.rotateX(-Math.PI / 2);

    const rawPts = outerLip.map(([x, y]) => new THREE.Vector3(wx(x), 0, wz(y)));
    const curve = new THREE.CatmullRomCurve3(rawPts, false, 'catmullrom', 0.35);
    const sampled = curve.getPoints(32);

    const railH = 3.15;
    const gPos: number[] = [];
    const gIdx: number[] = [];
    const fPos: number[] = [];
    const fUv: number[] = [];
    const fIdx: number[] = [];
    let arcLen = 0;

    for (let i = 0; i < sampled.length; i++) {
      const p = sampled[i];
      if (i > 0) arcLen += p.distanceTo(sampled[i - 1]);
      gPos.push(p.x, 1.0, p.z, p.x, 1.0 + railH, p.z);
      fPos.push(p.x, -0.95, p.z, p.x, 1.65, p.z);
      const u = arcLen * 0.14;
      fUv.push(u, 0, u, 1);
      if (i < sampled.length - 1) {
        const a = i * 2;
        gIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        fIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3));
    gGeo.setIndex(gIdx);
    gGeo.computeVertexNormals();

    const flGeo = new THREE.BufferGeometry();
    flGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    flGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fUv, 2));
    flGeo.setIndex(fIdx);
    flGeo.computeVertexNormals();

    const topPts = sampled.map((p) => new THREE.Vector3(p.x, 1.0 + railH, p.z));
    const rGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topPts), 36, 0.055, 6, false);

    return { slabGeo: sGeo, glassGeo: gGeo, railGeo: rGeo, fernGeo: flGeo };
  }, [poly, outerLip]);

  return (
    <group position={[0, elev, 0]}>
      <mesh geometry={slabGeo} material={mats.concreteWarm} castShadow receiveShadow />
      <mesh geometry={glassGeo} material={mats.railingGlass} />
      <mesh geometry={railGeo} material={mats.bronzeMetal} />
      {withFerns && <mesh geometry={fernGeo} material={mats.fernCurtain} />}
    </group>
  );
};

export const FacadeP1: React.FC<FacadeP1Props> = ({ state, mats, slice, cutaway, xray }) => {
  const bim = useMemo(() => buildBimModel(state), [state]);
  const { env, parking, balconies } = bim;
  const { xW, xE, xSp, yA, yC, yD, yE, coreW, heights } = env;
  const midX = (xW + xE) * 0.5;

  const eGF = PLINTH_Y;                // +3'-0"
  const e1F = eGF + heights.gf;        // +14'-0"
  const e2F = e1F + heights.f1;        // +26'-0"
  const eRF = e2F + heights.f2;        // +37'-6"
  const wallHRF = heights.roof - 0.9;

  // RIGHT-SIDE (WEST) WALKWAY + OPEN-SIDE CARPORT + EXTENDED FRONT BALCONIES:
  // - Right-side pedestrian granite garden promenade: x = 0.45 .. 3.90 (open to sky!)
  // - Grounded Front Carport U-Arch Portal ONLY at y = 3.10 .. 6.20 -> ZERO thick left/East wall behind y = 6.20 (38" RHD driver exit!)
  const yFront = parking.archFrontY;   // 3.10 ft (leaves 2.55' clear behind gate line -> zero accordion gate clipping!)
  const balcDepth = yA - yFront;       // 2.40 ft
  const xWestEdge = xW - 0.55;         // Far right (West) corner of 1F/2F concrete arches & 3F brick crest (~1.25)
  const xEastArch = parking.archX1;    // Far left (East) outer edge of carport arch & 1F horizontal brick parapet (24.00)
  const xEastUpper = xE + 0.1;         // Stepped-in 2F & 3F left (East) facade edge (23.30)
  const fullW = xEastArch - xWestEdge; // ~22.75 ft total sculpted P1 wave width!

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // --- 1. GROUNDED FRONT PORTAL U-ARCH (y = 3.1..6.2 ONLY!) + OPEN-SIDE CARPORT ROOF DECK (ZERO WALL BLOCKING DRIVER DOOR!) ---
  const { carportFrontGeo, carportRearGeo, carportW, carportTotalDepth, portalDepth } = useMemo(() => {
    const x0 = parking.archX0; // 4.00
    const x1 = parking.archX1; // 24.00
    const w = x1 - x0;
    const hTotal = eGF + heights.gf + 0.14; // 14.14' solidly from GRADE y=0.0 up to 1F slab!
    const totalD = yC - yFront;             // 18.40'
    const portalD = parking.archPortalDepth;// 3.10' ONLY (ends at y = 6.20 -> ALL 4 car doors strictly behind!)
    const rearD = Math.max(4.0, totalD - portalD);
    const rOutWest = 3.8; // Sculpted rounded outer corner facing Right-side (West) granite walkway
    const rOutEast = 0.25; // Crisp flush 90° East outer corner so P1 terracotta brick wave seats 100% SOLID on top!
    const wallT = 0.9; // Sleek 11" RCC portal pier
    const roofT = 1.45;
    const rIn = 3.1;

    // Front 3'-1" portal has BOTH legs grounded solidly to y = 0.0 (grade!)
    const frontS = new THREE.Shape();
    frontS.moveTo(0, 0);
    frontS.lineTo(0, hTotal - rOutWest);
    frontS.quadraticCurveTo(0, hTotal, rOutWest, hTotal);
    frontS.lineTo(w - rOutEast, hTotal);
    frontS.quadraticCurveTo(w, hTotal, w, hTotal - rOutEast);
    frontS.lineTo(w, 0);
    frontS.lineTo(w - wallT - 0.3, 0);
    frontS.quadraticCurveTo(w - wallT - 0.12, hTotal * 0.48, w - wallT, hTotal - roofT - rIn);
    frontS.quadraticCurveTo(w - wallT, hTotal - roofT, w - wallT - rIn, hTotal - roofT);
    frontS.lineTo(wallT + rIn, hTotal - roofT);
    frontS.quadraticCurveTo(wallT, hTotal - roofT, wallT, hTotal - roofT - rIn);
    frontS.quadraticCurveTo(wallT + 0.12, hTotal * 0.48, wallT + 0.3, 0);
    frontS.closePath();

    const fGeo = new THREE.ExtrudeGeometry(frontS, {
      depth: portalD,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 48,
    });

    // Rear bay (y = 6.20 .. 21.50): PURE CLEAR-SPAN ROOF SLAB ONLY — ZERO continuous left/East wall blocking RHD driver doors!
    // Structural roof load spans cleanly 15'-3" from front arch portal (y=6.2) to rear column C-C3 (y=21.5)!
    const rearS = new THREE.Shape();
    rearS.moveTo(0, hTotal - roofT);
    rearS.lineTo(0, hTotal);
    rearS.lineTo(w, hTotal);
    rearS.lineTo(w, hTotal - roofT);
    rearS.closePath();

    const rGeo = new THREE.ExtrudeGeometry(rearS, {
      depth: rearD,
      bevelEnabled: false,
      curveSegments: 16,
    });

    return { carportFrontGeo: fGeo, carportRearGeo: rGeo, carportW: w, carportTotalDepth: totalD, portalDepth: portalD };
  }, [parking.archX0, parking.archX1, parking.archPortalDepth, eGF, heights.gf, yC, yFront]);

  // --- 2. SMOOTH 1-DRAW-CALL CUBIC BÉZIER P1 TERRACOTTA BRICK WAVE (Seated on East Carport -> Sweeps UP to 3F West!) ---
  const brickWaveGeo = useMemo(() => {
    const H = eRF + 3.6 - e1F;
    const s = new THREE.Shape();
    // 2D local space: x=0 is FAR RIGHT (xWestEdge), x=fullW is FAR LEFT (xEastArch); y=0 is e1F, y=H is 3F crest!
    s.moveTo(0, H);
    s.lineTo(fullW * 0.24, H);
    s.bezierCurveTo(
      fullW * 0.38, H,
      fullW * 0.45, H * 0.94,
      fullW * 0.50, H * 0.78
    );
    s.bezierCurveTo(
      fullW * 0.58, H * 0.50,
      fullW * 0.58, 3.7,
      fullW * 0.75, 3.7
    );
    s.lineTo(fullW, 3.7);
    s.lineTo(fullW, 0);
    s.lineTo(fullW * 0.70, 0);
    s.bezierCurveTo(
      fullW * 0.54, 0,
      fullW * 0.49, H * 0.12,
      fullW * 0.42, H * 0.34
    );
    s.bezierCurveTo(
      fullW * 0.36, H * 0.54,
      fullW * 0.36, H - 3.6,
      fullW * 0.23, H - 3.6
    );
    s.lineTo(0, H - 3.6);
    s.closePath();

    return new THREE.ExtrudeGeometry(s, {
      depth: 1.05,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 64,
    });
  }, [e1F, eRF, fullW]);

  // --- 3. MONOLITHIC BOARD-FORMED CONCRETE CONCAVE ARCHED WEST PORTALS (1F & 2F) ---
  const westPortals = useMemo(() => {
    const configs: [number, number, number][] = [
      [e1F, e2F, xWestEdge + fullW * 0.53], // 1F West wide arched portal
      [e2F, eRF, xWestEdge + fullW * 0.45], // 2F West wide arched portal
    ];
    return configs.map(([fBot, fTop, xEnd]) => {
      const fH = fTop - fBot;
      const bayW = xEnd - xWestEdge;
      const archR = Math.min(6.0, bayW * 0.62);

      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(0, fH);
      s.lineTo(bayW, fH);
      s.lineTo(bayW, 0);
      s.lineTo(bayW - 1.05, 0);
      s.lineTo(bayW - 1.05, fH - 1.15 - archR);
      s.quadraticCurveTo(bayW - 1.05, fH - 1.15, bayW - 1.05 - archR, fH - 1.15);
      s.lineTo(1.0, fH - 1.15);
      s.lineTo(1.0, 0);
      s.closePath();

      const geo = new THREE.ExtrudeGeometry(s, {
        depth: balcDepth + 0.15,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 2,
        curveSegments: 40,
      });

      return { fBot, fTop, fH, xEnd, bayW, geo };
    });
  }, [e1F, e2F, eRF, xWestEdge, fullW, balcDepth]);

  // --- 4. EXTENDED PROJECTING FRONT CURVED BALCONIES (1F/2F EAST COVE + 3F PROJECTING SMOOTH CONCRETE CRESCENT!) ---
  const f2EastCovePoly: [number, number][] = useMemo(
    () => [
      [xWestEdge + fullW * 0.48, yA + 0.2],
      [xWestEdge + fullW * 0.50, yFront - 0.2],
      [xWestEdge + fullW * 0.68, yFront - 1.4],
      [xEastUpper, yFront - 0.3],
      [xEastUpper, yA + 0.2],
    ],
    [xWestEdge, xEastUpper, fullW, yA, yFront]
  );

  const f3CrescentPoly: [number, number][] = useMemo(
    () => [
      [xEastUpper - 12.2, yA + 0.2],
      [xEastUpper - 12.0, yA - 2.3],
      [xEastUpper - 10.4, yA - 4.1],
      [xEastUpper - 6.4, yA - 4.7],
      [xEastUpper - 2.1, yA - 4.2],
      [xEastUpper + 0.1, yA - 2.2],
      [xEastUpper, yA + 0.3],
    ],
    [xEastUpper, yA]
  );

  const canopyY = eRF + wallHRF + 0.95;
  const canopyW = coreW + 1.4;
  const canopyD = yD - yA + 6.4;
  const canopyZ = (yA - 4.4 + yD + 2.0) * 0.5;
  const roofPitchRad = THREE.MathUtils.degToRad(3.5);
  const canopyPivotY = canopyY + 1.28;
  const wingW = canopyW - 3.0;
  const pvW = (wingW - 1.4) / 6 - 0.22;

  const ohtW = xE - xSp - 1.1;
  const ohtL = 7.0;
  const ohtH = 3.0;
  const ohtX = xSp + ohtW * 0.5 + 0.35;
  const ohtY = yC + 8.6;

  const seBalcPts = balconies.southRear.poly;
  const seOuterLip = balconies.southRear.outerArc;

  if (xray) return null;

  return (
    <group>
      {/* 1. GROUND FLOOR: GROUNDED TWIN-LEGGED CURVED CONCRETE CARPORT U-ARCH (y = 0.0 -> ZERO FLOATING!) */}
      <group>
        <mesh
          geometry={carportFrontGeo}
          material={mats.concrete}
          position={[wx(parking.archX0), 0, wz(yFront)]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={carportRearGeo}
          material={mats.concrete}
          position={[wx(parking.archX0), 0, wz(yFront + portalDepth)]}
          castShadow
          receiveShadow
        />
        {/* Recessed Warm Slatted Burma-Teak Carport Ceiling Soffit + Downlights */}
        <mesh
          position={[wx(parking.archX0 + carportW * 0.5), eGF + heights.gf - 1.38, wz((yFront + yC) * 0.5)]}
          material={mats.teakSoffit}
        >
          <boxGeometry args={[carportW - 5.2, 0.16, carportTotalDepth - 1.2]} />
        </mesh>
        {[-0.24, 0.24].map((fx) =>
          [0.26, 0.58].map((fz) => (
            <mesh
              key={`${fx}-${fz}`}
              position={[wx(parking.archX0 + carportW * (0.5 + fx)), eGF + heights.gf - 1.48, wz(yFront + carportTotalDepth * fz)]}
              material={mats.ledWarm}
            >
              <cylinderGeometry args={[0.26, 0.26, 0.08, 12]} />
            </mesh>
          ))
        )}
        <pointLight
          position={[wx(parking.archX0 + carportW * 0.5), eGF + heights.gf - 2.4, wz(yFront + carportTotalDepth * 0.42)]}
          color="#ffdca8"
          intensity={36}
          distance={26}
          decay={1.5}
        />
      </group>

      {/* 2. P1 SCULPTURAL FRONT FACADE (1-DRAW-CALL SMOOTH BÉZIER BRICK WAVE + CONCAVE CONCRETE ARCHES!) */}
      {!cutaway && slice === 'all' && (
        <group>
          <mesh
            geometry={brickWaveGeo}
            material={[mats.brickWaveFront, mats.brickWaveEdge]}
            position={[wx(xWestEdge), e1F, wz(yFront - 0.22)]}
            castShadow
            receiveShadow
          />

          {/* 1F & 2F West Concave Board-Formed Concrete Arched Portal Eyebrows + Warm Teak Soffits + Ferns */}
          {westPortals.map((p, idx) => {
            const railW = p.bayW - 2.1;
            const cx = (xWestEdge + p.xEnd) * 0.5;
            return (
              <group key={idx}>
                <mesh
                  position={[wx(cx), p.fBot + 0.5, wz(yFront + balcDepth * 0.5)]}
                  material={mats.concreteWarm}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[p.bayW + 0.3, 1.0, balcDepth + 0.3]} />
                </mesh>
                <mesh
                  geometry={p.geo}
                  material={mats.concrete}
                  position={[wx(xWestEdge), p.fBot, wz(yFront - 0.04)]}
                  castShadow
                  receiveShadow
                />
                <mesh position={[wx(cx - 0.15), p.fTop - 1.18, wz(yFront + balcDepth * 0.5)]} material={mats.teakSoffit}>
                  <boxGeometry args={[p.bayW - 2.0, 0.14, balcDepth - 0.35]} />
                </mesh>
                <mesh position={[wx(cx - 0.15), p.fTop - 1.28, wz(yFront + 0.55)]} material={mats.ledWarm}>
                  <boxGeometry args={[p.bayW - 2.4, 0.08, 0.14]} />
                </mesh>
                <mesh position={[wx(cx - 0.15), p.fTop - 1.45, wz(yFront + 0.6)]} material={mats.ledGlowHalo}>
                  <planeGeometry args={[p.bayW - 1.8, 2.2]} />
                </mesh>
                <mesh position={[wx(cx - 0.1), p.fBot + 1.0 + 1.55, wz(yFront + 0.32)]} material={mats.railingGlass}>
                  <boxGeometry args={[railW, 3.1, 0.08]} />
                </mesh>
                <mesh position={[wx(cx - 0.1), p.fBot + 1.0 + 3.12, wz(yFront + 0.32)]} material={mats.bronzeMetal}>
                  <boxGeometry args={[railW, 0.08, 0.12]} />
                </mesh>
                <mesh position={[wx(cx - 0.1), p.fBot + 0.65, wz(yFront - 0.06)]} material={mats.fernCurtain}>
                  <planeGeometry args={[railW + 0.4, 2.8]} />
                </mesh>
                <mesh position={[wx(cx - 0.1), p.fBot + 0.85, wz(yFront + 0.18)]} material={mats.fernCurtain}>
                  <planeGeometry args={[railW + 0.2, 2.4]} />
                </mesh>
              </group>
            );
          })}

          {/* 1F East Carport-Top Terrace & 2F East Curved-Cove Balcony */}
          <mesh
            position={[wx((xWestEdge + fullW * 0.54 + xEastArch) * 0.5), e1F + 0.45, wz(yFront + balcDepth * 0.5)]}
            material={mats.concreteWarm}
            receiveShadow
          >
            <boxGeometry args={[fullW * 0.46, 0.9, balcDepth + 0.3]} />
          </mesh>
          <OrganicCurvedBalcony
            poly={f2EastCovePoly}
            outerLip={f2EastCovePoly.slice(1, 4)}
            elev={e2F}
            mats={mats}
            withFerns={false}
          />
          <mesh position={[wx(xEastUpper - 4.4), eRF - 0.14, wz(yFront + balcDepth * 0.55)]} material={mats.teakSoffit}>
            <boxGeometry args={[8.4, 0.14, balcDepth - 0.2]} />
          </mesh>
          <mesh position={[wx(xEastUpper - 4.4), eRF - 0.24, wz(yFront + 0.65)]} material={mats.ledWarm}>
            <boxGeometry args={[8.0, 0.08, 0.14]} />
          </mesh>
          <mesh position={[wx(xEastUpper - 0.48), (e1F + eRF) * 0.5, wz(yFront + 0.8)]} material={mats.concrete} castShadow>
            <boxGeometry args={[0.96, eRF - e1F, 1.5]} />
          </mesh>
        </group>
      )}

      {/* 3. PURPOSEFUL EXTENDED EXTERIOR BALCONIES (ZERO 1F BALCONY BEHIND TV -> COST-OPTIMIZED & CLEAN!) */}
      {showF2 && (
        <OrganicCurvedBalcony poly={balconies.west2fBed4.poly} outerLip={balconies.west2fBed4.outerArc} elev={e2F} mats={mats} />
      )}
      {showRoof && (
        <OrganicCurvedBalcony poly={balconies.west3fBed6.poly} outerLip={balconies.west3fBed6.outerArc} elev={eRF} mats={mats} />
      )}

      {/* Extended South Rear Curved Monsoon Terraces (Projecting cleanly outside Grid E along the plot diagonal!) */}
      {showF1 && <OrganicCurvedBalcony poly={seBalcPts} outerLip={seOuterLip} elev={e1F} mats={mats} />}
      {showF2 && <OrganicCurvedBalcony poly={seBalcPts} outerLip={seOuterLip} elev={e2F} mats={mats} />}
      {showRoof && <OrganicCurvedBalcony poly={seBalcPts} outerLip={seOuterLip} elev={eRF} mats={mats} />}

      {/* Cost-Effective Selective West Jali Sun-Fins ONLY flanking 2F & 3F Sunset Suites (Tucked cleanly behind front plane!) */}
      {slice === 'all' && (
        <group>
          {[
            [yA + 3.4, yA + 5.8],
            [yD - 2.0, yD + 0.8],
          ].map(([jy0, jy1], idx) => (
            <mesh
              key={idx}
              position={[wx(xW - 0.55), (e2F + eRF + wallHRF - 1.0) * 0.5, wz((jy0 + jy1) * 0.5)]}
              material={mats.jaliScreen}
              castShadow
            >
              <boxGeometry args={[0.38, eRF + wallHRF - e2F - 1.0, jy1 - jy0]} />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. 3F ROOF CROWN: LIGHTWEIGHT 75mm PUF INSULATED STANDING-SEAM STEEL SHADE ROOF (NO HEAVY RCC!) */}
      {showRoof && (
        <group>
          {!cutaway && (
            <OrganicCurvedBalcony poly={f3CrescentPoly} outerLip={f3CrescentPoly.slice(0, 6)} elev={eRF} mats={mats} />
          )}

          {slice === 'all' && (
            <group>
              {/* Steel Clerestory Support Columns & Monsoon Ventilation Ribbon bridging 3F wall top to pitched shade rafters */}
              {[xW + 0.45, midX, xE - 0.45].map((cx, ci) =>
                [yA + 0.45, yC, yD - 0.45].map((cy, cyi) => {
                  const dz = cy - canopyZ;
                  const topY = canopyPivotY - dz * Math.sin(roofPitchRad) - 0.16;
                  const postH = Math.max(0.25, topY - canopyY);
                  return (
                    <mesh key={`rf-post-${ci}-${cyi}`} position={[wx(cx), canopyY + postH * 0.5, wz(cy)]} material={mats.charcoalMetal}>
                      <boxGeometry args={[0.32, postH, 0.32]} />
                    </mesh>
                  );
                })
              )}
              {/* North & West/East High Clerestory Glazing Strip sealing the gentle 3.5° roof rise for thermal stack exhaust */}
              <mesh position={[wx(midX), canopyY + 0.92, wz(yA + 0.35)]} material={mats.archGlass}>
                <boxGeometry args={[coreW - 0.9, 1.78, 0.12]} />
              </mesh>
              <mesh position={[wx(midX), canopyY + 1.78, wz(yA + 0.35)]} material={mats.charcoalMetal}>
                <boxGeometry args={[coreW - 0.6, 0.14, 0.28]} />
              </mesh>

              {/* LIGHTWEIGHT 75mm PUF INSULATED STANDING-SEAM STEEL SHADE CANOPY (Pitched 3.5° South, -38T Dead Load!) */}
              <group position={[wx(midX - 0.1), canopyPivotY, wz(canopyZ)]} rotation={[roofPitchRad, 0, 0]}>
                {/* 7 Exposed Matte-Charcoal Tubular Steel (RHS) Cantilevered Rafters */}
                {Array.from({ length: 7 }).map((_, i) => {
                  const rx = (-0.5 + i / 6) * (canopyW - 0.5);
                  return (
                    <mesh key={`rafter-${i}`} position={[rx, -0.14, 0]} material={mats.charcoalMetal} castShadow>
                      <boxGeometry args={[0.24, 0.44, canopyD - 0.1]} />
                    </mesh>
                  );
                })}
                {/* 6 Cross Steel Purlins */}
                {Array.from({ length: 6 }).map((_, i) => {
                  const pz = (-0.46 + (i / 5) * 0.92) * canopyD;
                  return (
                    <mesh key={`purlin-${i}`} position={[0, 0.1, pz]} material={mats.charcoalMetal}>
                      <boxGeometry args={[canopyW - 0.3, 0.16, 0.18]} />
                    </mesh>
                  );
                })}
                {/* Slim Insulated 75mm PUF Sandwich Roof Deck (0.28 W/m²K thermal barrier) */}
                <mesh position={[0, 0.3, 0]} material={mats.charcoalMetal} castShadow receiveShadow>
                  <boxGeometry args={[canopyW, 0.28, canopyD]} />
                </mesh>
                {/* 13 Crisp Raised Standing-Seam Metal Roof Ribs running North -> South */}
                {Array.from({ length: 13 }).map((_, i) => {
                  const sx = (-0.48 + (i / 12) * 0.96) * canopyW;
                  return (
                    <mesh key={`seam-${i}`} position={[sx, 0.49, 0]} material={mats.solarFrame} castShadow>
                      <boxGeometry args={[0.1, 0.16, canopyD + 0.04]} />
                    </mesh>
                  );
                })}
                {/* Perimeter Brushed-Bronze Fascia Trim & South Rainwater Box Gutter */}
                <mesh position={[0, 0.24, -canopyD * 0.5 - 0.04]} material={mats.bronzeMetal}>
                  <boxGeometry args={[canopyW + 0.16, 0.42, 0.12]} />
                </mesh>
                <mesh position={[0, 0.16, canopyD * 0.5 + 0.12]} material={mats.charcoalMetal}>
                  <boxGeometry args={[canopyW + 0.16, 0.36, 0.32]} />
                </mesh>
                {/* Warm Slatted Burma-Teak Underside Acoustic Ceiling Soffit + Recessed North Eave LED Glow */}
                <mesh position={[0, -0.02, 0]} material={mats.teakSoffit}>
                  <boxGeometry args={[canopyW - 0.55, 0.12, canopyD - 0.55]} />
                </mesh>
                <mesh position={[0, -0.18, -canopyD * 0.5 + 1.1]} material={mats.ledWarm}>
                  <boxGeometry args={[canopyW - 1.4, 0.09, 0.2]} />
                </mesh>
                <mesh position={[0, -0.4, -canopyD * 0.5 + 1.2]} material={mats.ledGlowHalo}>
                  <planeGeometry args={[canopyW - 1.0, 2.4]} />
                </mesh>
              </group>

              {/* Lightweight Concealed Rear 4,500L Insulated Polymer Water Tank on Galvanized Steel Frame (NO Heavy RCC OHT!) */}
              <group position={[wx(ohtX), canopyPivotY - (ohtY - canopyZ) * Math.sin(roofPitchRad) + 0.45, wz(ohtY)]}>
                {/* Slim Charcoal Louvered Aluminum Privacy Screen */}
                <mesh position={[0, ohtH * 0.5, 0]} material={mats.charcoalMetal} castShadow>
                  <boxGeometry args={[ohtW, ohtH, ohtL]} />
                </mesh>
                {Array.from({ length: 5 }).map((_, i) => (
                  <mesh key={`oht-slat-${i}`} position={[-ohtW * 0.5 - 0.04, 0.45 + i * 0.52, 0]} material={mats.teakSoffit}>
                    <boxGeometry args={[0.08, 0.22, ohtL - 0.2]} />
                  </mesh>
                ))}
                {/* Top Brushed-Bronze Cap */}
                <mesh position={[0, ohtH + 0.08, 0]} material={mats.bronzeMetal}>
                  <boxGeometry args={[ohtW + 0.22, 0.14, ohtL + 0.22]} />
                </mesh>
              </group>

              {/* Standing-Seam-Clamped 2-Row 20° True-South 11x580W (6.38 kW) Bifacial Solar Array (Zero Roof Penetrations!) */}
              {[0, 1].map((row) => {
                const nCols = row === 0 ? 6 : 5;
                const rowW = nCols * (pvW + 0.22) - 0.22;
                const rowY = yA + 4.8 + row * 8.2;
                const deckAtRowY = canopyPivotY - (rowY - canopyZ) * Math.sin(roofPitchRad) + 0.55;
                return (
                  <group
                    key={row}
                    position={[wx(midX - 0.1), deckAtRowY + 0.95, wz(rowY)]}
                    rotation={[THREE.MathUtils.degToRad(20.0), 0, 0]}
                  >
                    <mesh material={mats.solarFrame}>
                      <boxGeometry args={[rowW + 0.5, 0.14, 5.6]} />
                    </mesh>
                    {Array.from({ length: nCols }).map((_, c) => (
                      <mesh key={c} position={[-rowW * 0.5 + (c + 0.5) * pvW + c * 0.22, 0.13, 0]} material={mats.solarCell}>
                        <boxGeometry args={[pvW - 0.14, 0.11, 5.3]} />
                      </mesh>
                    ))}
                  </group>
                );
              })}
            </group>
          )}
        </group>
      )}
    </group>
  );
};
