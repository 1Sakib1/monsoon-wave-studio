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
  const { env, parking } = bim;
  const cad = state.geometry.cad;
  const { xW, xE, xSp, yA, yC, yD, yE, coreW, heights } = env;
  const midX = (xW + xE) * 0.5;

  const eGF = PLINTH_Y;                // +3'-0"
  const e1F = eGF + heights.gf;        // +14'-0"
  const e2F = e1F + heights.f1;        // +26'-0"
  const eRF = e2F + heights.f2;        // +37'-6"
  const wallHRF = heights.roof - 0.9;

  // RIGHT-SIDE (WEST) WALKWAY ALIGNMENT (Viewed from North street facing South: low X = RIGHT/West, high X = LEFT/East):
  // - Right-side pedestrian granite garden promenade: x = 0.55 .. 4.40 (open to sky!)
  // - Grounded Twin-Legged Concrete Carport U-Arch: x = 4.50 .. 23.75, yFront = 3.10 (ZERO gate collision, grounded to y = 0.0!)
  const yFront = parking.archFrontY;   // 3.10 ft (leaves 2.55' clear behind gate line -> zero accordion gate clipping!)
  const balcDepth = yA - yFront;       // 2.90 ft
  const xWestEdge = xW - 0.4;          // Far right (West) corner of 1F/2F concrete arches & 3F brick crest (~1.60)
  const xEastArch = parking.archX1;    // Far left (East) outer edge of carport arch & 1F horizontal brick parapet (23.75)
  const xEastUpper = xE - 0.1;         // Stepped-in 2F & 3F left (East) facade edge (22.56)
  const fullW = xEastArch - xWestEdge; // ~22.15 ft total sculpted P1 wave width!

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // --- 1. GROUNDED TWIN-LEGGED CURVED CONCRETE CARPORT U-ARCH (SEATED AT GRADE y = 0.0 -> ZERO FLOATING LEG!) ---
  const { carportFrontGeo, carportRearGeo, carportW, carportTotalDepth } = useMemo(() => {
    const x0 = parking.archX0; // 4.50 (West leg, terminates after 4.0' portal -> 59" open West swing!)
    const x1 = parking.archX1; // 23.75 (East leg, runs continuously back to yC!)
    const w = x1 - x0;
    const hTotal = eGF + heights.gf + 0.14; // 14.14' measured solidly from GRADE y=0.0 up to 1F slab!
    const totalD = yC - yFront;             // 18.90'
    const portalD = 4.0;                    // Front arch portal ends at y = 7.10 -> zero blocking behind!
    const rearD = Math.max(4.0, totalD - portalD);
    const rOutWest = 3.8; // Sculpted rounded outer corner facing Right-side (West) granite walkway
    const rOutEast = 0.25; // Crisp flush 90° East outer corner so the P1 terracotta brick wave seats 100% SOLID on top!
    const wallT = 0.95; // Sleek 11.5" structural RCC arch wall -> maximizes interior car door clearance!
    const roofT = 1.45;
    const rIn = 3.2;

    // Front portal has BOTH legs extending all the way down to y = 0.0 (grade!)
    const frontS = new THREE.Shape();
    frontS.moveTo(0, 0);
    frontS.lineTo(0, hTotal - rOutWest);
    frontS.quadraticCurveTo(0, hTotal, rOutWest, hTotal);
    frontS.lineTo(w - rOutEast, hTotal);
    frontS.quadraticCurveTo(w, hTotal, w, hTotal - rOutEast);
    frontS.lineTo(w, 0);
    frontS.lineTo(w - wallT - 0.35, 0);
    frontS.quadraticCurveTo(w - wallT - 0.15, hTotal * 0.48, w - wallT, hTotal - roofT - rIn);
    frontS.quadraticCurveTo(w - wallT, hTotal - roofT, w - wallT - rIn, hTotal - roofT);
    frontS.lineTo(wallT + rIn, hTotal - roofT);
    frontS.quadraticCurveTo(wallT, hTotal - roofT, wallT, hTotal - roofT - rIn);
    frontS.quadraticCurveTo(wallT + 0.15, hTotal * 0.48, wallT + 0.35, 0);
    frontS.closePath();

    const fGeo = new THREE.ExtrudeGeometry(frontS, {
      depth: portalD,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 48,
    });

    // Rear bay: West side (x=0) is OPEN beneath roof slab for 59" SUV door swing over West walkway; East side (x=w) solid to grade!
    const rearS = new THREE.Shape();
    rearS.moveTo(0, hTotal - roofT);
    rearS.lineTo(0, hTotal);
    rearS.lineTo(w - rOutEast, hTotal);
    rearS.quadraticCurveTo(w, hTotal, w, hTotal - rOutEast);
    rearS.lineTo(w, 0);
    rearS.lineTo(w - wallT - 0.35, 0);
    rearS.lineTo(w - wallT, hTotal - roofT - rIn);
    rearS.quadraticCurveTo(w - wallT, hTotal - roofT, w - wallT - rIn, hTotal - roofT);
    rearS.closePath();

    const rGeo = new THREE.ExtrudeGeometry(rearS, {
      depth: rearD,
      bevelEnabled: false,
      curveSegments: 48,
    });

    return { carportFrontGeo: fGeo, carportRearGeo: rGeo, carportW: w, carportTotalDepth: totalD };
  }, [parking.archX0, parking.archX1, eGF, heights.gf, yC, yFront]);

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

  // --- 4. 2F EAST COVE BALCONY & 3F EAST PROJECTING SMOOTH CONCRETE CRESCENT ---
  const f2EastCovePoly: [number, number][] = useMemo(
    () => [
      [xWestEdge + fullW * 0.48, yA + 0.2],
      [xWestEdge + fullW * 0.50, yFront + 0.8],
      [xWestEdge + fullW * 0.64, yFront - 0.3],
      [xEastUpper, yFront + 0.2],
      [xEastUpper, yA + 0.2],
    ],
    [xWestEdge, xEastUpper, fullW, yA, yFront]
  );

  const f3CrescentPoly: [number, number][] = useMemo(
    () => [
      [xEastUpper - 11.4, yA + 0.2],
      [xEastUpper - 11.2, yA - 2.0],
      [xEastUpper - 9.8, yA - 3.7],
      [xEastUpper - 6.2, yA - 4.35],
      [xEastUpper - 2.1, yA - 4.0],
      [xEastUpper + 0.1, yA - 2.1],
      [xEastUpper, yA + 0.3],
    ],
    [xEastUpper, yA]
  );

  const canopyY = eRF + wallHRF + 0.9;
  const canopyW = coreW - 1.6;
  const canopyD = yD - yA + 5.8;
  const canopyZ = (yA - 4.0 + yD + 1.8) * 0.5;
  const wingW = canopyW - 2.0;
  const pvW = (wingW - 1.4) / 6 - 0.22;

  const ohtW = xE - xSp - 0.8;
  const ohtL = 7.8;
  const ohtH = 3.6;
  const ohtX = xSp + ohtW * 0.5 + 0.2;
  const ohtY = yC + 3.6;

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
          position={[wx(parking.archX0), 0, wz(yFront + 4.0)]}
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

      {/* 3. WEST MAIN-ROAD LANDMARK CURVED SUNSET BALCONIES + FULL-HEIGHT PERFORATED JALI SCREENS */}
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

      {/* Rhythmic Full-Height West Main-Road Perforated Terracotta Jali Panels */}
      {slice === 'all' && (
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
            >
              <boxGeometry args={[0.48, eRF + wallHRF - e1F, jy1 - jy0]} />
            </mesh>
          ))}
          {[yA + 0.8, yC - 1.6, yD - 2.2, yE - 0.2].map((fy, idx) => (
            <mesh
              key={idx}
              position={[wx(xW - 0.78), (e1F + eRF + wallHRF) * 0.5, wz(fy)]}
              material={mats.concrete}
            >
              <boxGeometry args={[1.85, eRF + wallHRF - e1F, 0.42]} />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. 3F ROOF CROWN: PROJECTING CURVED CRESCENT + FLOATING BACKLIT TEAK CANOPY + 2-ROW 20°S SOLAR */}
      {showRoof && (
        <group>
          {!cutaway && (
            <OrganicCurvedBalcony poly={f3CrescentPoly} outerLip={f3CrescentPoly.slice(0, 6)} elev={eRF} mats={mats} />
          )}

          {slice === 'all' && (
            <group>
              <mesh position={[wx(midX - 0.1), canopyY + 0.45, wz(canopyZ)]} material={mats.charcoalMetal} castShadow>
                <boxGeometry args={[canopyW, 0.9, canopyD]} />
              </mesh>
              <mesh position={[wx(midX - 0.1), canopyY - 0.04, wz(canopyZ)]} material={mats.teakSoffit}>
                <boxGeometry args={[canopyW - 0.75, 0.16, canopyD - 0.75]} />
              </mesh>
              <mesh position={[wx(midX - 0.1), canopyY - 0.14, wz(yA - 3.1)]} material={mats.ledWarm}>
                <boxGeometry args={[canopyW - 1.4, 0.11, 0.22]} />
              </mesh>
              <mesh position={[wx(midX - 0.1), canopyY - 0.35, wz(yA - 3.0)]} material={mats.ledGlowHalo}>
                <planeGeometry args={[canopyW - 1.0, 2.6]} />
              </mesh>

              {/* Discreet Rear-Core 4,500L OHT */}
              <mesh position={[wx(ohtX), eRF + wallHRF + 0.7 + ohtH * 0.5, wz(ohtY)]} material={mats.concrete} castShadow>
                <boxGeometry args={[ohtW, ohtH, ohtL]} />
              </mesh>

              {/* Cyclone-Rated 2-Row 20° True-South 11x580W Bifacial Solar Array */}
              {[0, 1].map((row) => {
                const nCols = row === 0 ? 6 : 5;
                const rowW = nCols * (pvW + 0.22) - 0.22;
                return (
                  <group
                    key={row}
                    position={[wx(midX - 0.1), canopyY + 1.45, wz(yA + 6.2 + row * 8.4)]}
                    rotation={[THREE.MathUtils.degToRad(20.0), 0, 0]}
                  >
                    <mesh material={mats.solarFrame}>
                      <boxGeometry args={[rowW + 0.5, 0.15, 5.8]} />
                    </mesh>
                    {Array.from({ length: nCols }).map((_, c) => (
                      <mesh key={c} position={[-rowW * 0.5 + (c + 0.5) * pvW + c * 0.22, 0.14, 0]} material={mats.solarCell}>
                        <boxGeometry args={[pvW - 0.14, 0.12, 5.5]} />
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
