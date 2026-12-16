'use client';

import React, { useMemo } from 'react';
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

    // Frameless glass balustrade ribbon + botanical hanging fern curtain along the exact curve!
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
      // Hanging fern curtain drapes gracefully from +1.65 down to -0.95 below slab edge!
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

  const eGF = PLINTH_Y;          // +3'-0"
  const e1F = eGF + sh.gf;       // +14'-0"
  const e2F = e1F + sh.f1;       // +26'-0"
  const eRF = e2F + sh.f2;       // +37'-6"
  const wallHRF = sh.roof_pavilion - 0.9;

  // P1 EXACT FRONT ALIGNMENT:
  // Viewing from North street (-Z): low X = RIGHT (West), high X = LEFT (East)!
  // P1 SECRET #1: Carport U-arch & 1F horizontal brick parapet extend wider to FAR RIGHT (xRightArch = -0.35),
  // while 2F & 3F upper right wall steps gracefully inward (xRightUpper = xW + 0.1) — creating P1's iconic stepped podium!
  const yFront = yA - 3.8;
  const balcDepth = yA - yFront;
  const xRightArch = -0.35;          // Far right outer edge of carport arch & 1F brick parapet!
  const xRightUpper = xW + 0.1;      // Stepped-in 2F & 3F right facade edge (2.35' inward from carport lip!)
  const xLeftEdge = xE + 0.45;       // Far left (East) corner of 1F/2F concrete arches & 3F brick crest!
  const fullW = xLeftEdge - xRightArch; // ~23.46 ft total sculpted width!

  const showF1 = slice === 'all' || slice === 'roof' || slice === 'f2' || slice === 'f1';
  const showF2 = slice === 'all' || slice === 'roof' || slice === 'f2';
  const showRoof = slice === 'all' || slice === 'roof';

  // --- 1. MONUMENTAL P1 TWIN-LEGGED CURVED CONCRETE CARPORT U-ARCH (Thick sculpted cheeks + Open Rear East for 64" RHD Swing!) ---
  const { carportFrontGeo, carportRearGeo, carportW, carportTotalDepth } = useMemo(() => {
    const x1 = Math.min(xE - 3.6, walkX - 0.75); // Leaves generous lush open East walkway on left just like P1!
    const w = x1 - xRightArch;
    const h = sh.gf + 0.14;
    const totalD = yC - yFront;
    const portalD = 4.6;
    const rearD = Math.max(4.0, totalD - portalD);
    const rOut = 4.6;
    const wallT = 1.65;
    const roofT = 1.45;
    const rIn = 3.5;

    const frontS = new THREE.Shape();
    frontS.moveTo(0, 0);
    frontS.lineTo(0, h - rOut);
    frontS.quadraticCurveTo(0, h, rOut, h);
    frontS.lineTo(w - rOut, h);
    frontS.quadraticCurveTo(w, h, w, h - rOut);
    frontS.lineTo(w, 0);
    // Flared thick sculpted inner arch leg curving smoothly down to grade (P1 signature!)
    frontS.lineTo(w - wallT - 0.65, 0);
    frontS.quadraticCurveTo(w - wallT - 0.25, h * 0.4, w - wallT, h - roofT - rIn);
    frontS.quadraticCurveTo(w - wallT, h - roofT, w - wallT - rIn, h - roofT);
    frontS.lineTo(wallT + rIn, h - roofT);
    frontS.quadraticCurveTo(wallT, h - roofT, wallT, h - roofT - rIn);
    frontS.quadraticCurveTo(wallT + 0.25, h * 0.4, wallT + 0.65, 0);
    frontS.closePath();

    const fGeo = new THREE.ExtrudeGeometry(frontS, {
      depth: portalD,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 48,
    });

    const rearS = new THREE.Shape();
    rearS.moveTo(0, 0);
    rearS.lineTo(0, h - rOut);
    rearS.quadraticCurveTo(0, h, rOut, h);
    rearS.lineTo(w, h);
    rearS.lineTo(w, h - roofT);
    rearS.lineTo(wallT + rIn, h - roofT);
    rearS.quadraticCurveTo(wallT, h - roofT, wallT, h - roofT - rIn);
    rearS.lineTo(wallT + 0.65, 0);
    rearS.closePath();

    const rGeo = new THREE.ExtrudeGeometry(rearS, {
      depth: rearD,
      bevelEnabled: false,
      curveSegments: 48,
    });

    return { carportFrontGeo: fGeo, carportRearGeo: rGeo, carportW: w, carportTotalDepth: totalD };
  }, [xRightArch, xE, walkX, sh.gf, yC, yFront]);

  // --- 2. RAZOR-SMOOTH 1-DRAW-CALL CUBIC BÉZIER P1 TERRACOTTA BRICK JALI WAVE (ZERO CHUNKY BLOCKS, ZERO RED TUBES!) ---
  const brickWaveGeo = useMemo(() => {
    const H = eRF + 3.6 - e1F; // 27.1 ft total vertical span from 1F carport top to 3F brick crest
    const s = new THREE.Shape();
    // 2D local space: x=0 is FAR RIGHT (xRightArch), x=fullW is FAR LEFT (xLeftEdge); y=0 is e1F, y=H is 3F brick crest top!
    s.moveTo(0, 0);
    // Far-right vertical end of 1F carport-top brick parapet (3.7' tall!)
    s.lineTo(0, 3.7);
    // Flat horizontal parapet running across the stepped-out right carport roof, then sweeping boldly up-left with P1's lush broad S-wave waist!
    s.lineTo(fullW * 0.25, 3.7);
    s.bezierCurveTo(
      fullW * 0.42, 3.7,
      fullW * 0.42, H * 0.50,
      fullW * 0.50, H * 0.78
    );
    s.bezierCurveTo(
      fullW * 0.55, H * 0.94,
      fullW * 0.62, H,
      fullW * 0.76, H
    );
    // Top-left horizontal 3F brick parapet crest running flush to FAR LEFT East corner!
    s.lineTo(fullW, H);
    s.lineTo(fullW, H - 3.6);
    // Lower edge sweeping back down-right concentric with the 2F & 1F East Concrete Arches!
    s.lineTo(fullW * 0.77, H - 3.6);
    s.bezierCurveTo(
      fullW * 0.64, H - 3.6,
      fullW * 0.64, H * 0.54,
      fullW * 0.58, H * 0.34
    );
    s.bezierCurveTo(
      fullW * 0.51, H * 0.12,
      fullW * 0.46, 0.0,
      fullW * 0.30, 0.0
    );
    s.lineTo(0, 0);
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

  // --- 3. MONOLITHIC BOARD-FORMED CONCRETE CONCAVE ARCHED EAST PORTALS (1F & 2F — EXACT P1 SIGNATURE!) ---
  const eastPortals = useMemo(() => {
    const configs: [number, number, number][] = [
      [e1F, e2F, xRightArch + fullW * 0.47], // 1F East huge sweeping arch right next to lower S-curve!
      [e2F, eRF, xRightArch + fullW * 0.55], // 2F East huge sweeping arch right next to upper S-curve!
    ];
    return configs.map(([fBot, fTop, xStart]) => {
      const fH = fTop - fBot;
      const bayW = xLeftEdge - xStart;
      const archR = Math.min(6.2, bayW * 0.62);

      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(0, fH);
      s.lineTo(bayW, fH);
      s.lineTo(bayW, fH - 1.15);
      s.lineTo(archR + 1.05, fH - 1.15);
      s.quadraticCurveTo(1.05, fH - 1.15, 1.05, fH - 1.15 - archR);
      s.lineTo(1.05, 0);
      s.closePath();

      const geo = new THREE.ExtrudeGeometry(s, {
        depth: balcDepth + 0.15,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 2,
        curveSegments: 40,
      });

      return { fBot, fTop, fH, xStart, bayW, geo };
    });
  }, [e1F, e2F, eRF, xRightArch, xLeftEdge, fullW, balcDepth]);

  // --- 4. 2F RIGHT CURVED COVE BALCONY & 3F RIGHT BOLDLY PROJECTING SMOOTH CONCRETE CRESCENT ---
  const f2RightCovePoly: [number, number][] = useMemo(
    () => [
      [xRightUpper, yA + 0.2],
      [xRightUpper, yFront + 0.2],
      [xRightArch + fullW * 0.36, yFront - 0.4],
      [xRightArch + fullW * 0.50, yFront + 0.8],
      [xRightArch + fullW * 0.52, yA + 0.2],
    ],
    [xRightUpper, xRightArch, fullW, yA, yFront]
  );

  const f3CrescentPoly: [number, number][] = useMemo(
    () => [
      [xRightUpper, yA + 0.3],
      [xRightUpper - 0.15, yA - 2.3],
      [xRightUpper + 2.2, yA - 4.35],
      [xRightUpper + 6.4, yA - 4.65],
      [xRightUpper + 10.0, yA - 4.0],
      [xRightUpper + 11.4, yA - 2.2],
      [xRightUpper + 11.6, yA + 0.2],
    ],
    [xRightUpper, yA]
  );

  // P1 Stepped-In Floating Cantilevered Roof Canopy (Centered over recessed 3F penthouse, NOT spanning blindly edge-to-edge!)
  const canopyY = eRF + wallHRF + 0.9;
  const canopyW = coreW - 1.6;
  const canopyD = yD - yA + 5.8;
  const canopyZ = (yA - 4.0 + yD + 1.8) * 0.5;
  const wingW = canopyW - 2.0;
  const pvW = (wingW - 1.4) / 6 - 0.22;

  // Discreet Rear-Core 4,500L OHT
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
      {/* 1. GROUND FLOOR: P1 MONUMENTAL TWIN-LEGGED CURVED CONCRETE CARPORT U-ARCH */}
      <group>
        <mesh
          geometry={carportFrontGeo}
          material={mats.concrete}
          position={[wx(xRightArch), eGF, wz(yFront)]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={carportRearGeo}
          material={mats.concrete}
          position={[wx(xRightArch), eGF, wz(yFront + 4.6)]}
          castShadow
          receiveShadow
        />
        {/* Recessed Warm Slatted Burma-Teak Carport Ceiling Soffit + Recessed LED Downlights */}
        <mesh
          position={[wx(xRightArch + carportW * 0.5), eGF + sh.gf - 1.38, wz((yFront + yC) * 0.5)]}
          material={mats.teakSoffit}
        >
          <boxGeometry args={[carportW - 5.4, 0.16, carportTotalDepth - 1.2]} />
        </mesh>
        {[-0.24, 0.24].map((fx) =>
          [0.26, 0.58].map((fz) => (
            <mesh
              key={`${fx}-${fz}`}
              position={[wx(xRightArch + carportW * (0.5 + fx)), eGF + sh.gf - 1.48, wz(yFront + carportTotalDepth * fz)]}
              material={mats.ledWarm}
            >
              <cylinderGeometry args={[0.26, 0.26, 0.08, 12]} />
            </mesh>
          ))
        )}
        <pointLight
          position={[wx(xRightArch + carportW * 0.5), eGF + sh.gf - 2.4, wz(yFront + carportTotalDepth * 0.42)]}
          color="#ffdca8"
          intensity={36}
          distance={26}
          decay={1.5}
        />
      </group>

      {/* 2. P1 SCULPTURAL FRONT FACADE (1-DRAW-CALL SMOOTH BÉZIER BRICK WAVE + CONCAVE CONCRETE ARCHES!) */}
      {!cutaway && slice === 'all' && (
        <group>
          {/* THE ICONIC P1 CONTINUOUS S-CURVE PERFORATED TERRACOTTA BRICK JALI WAVE */}
          <mesh
            geometry={brickWaveGeo}
            material={[mats.brickWaveFront, mats.brickWaveEdge]}
            position={[wx(xRightArch), e1F, wz(yFront - 0.22)]}
            castShadow
            receiveShadow
          />

          {/* 1F & 2F East Concave Board-Formed Concrete Arched Portal Eyebrows + Warm Teak Soffits + Hanging Fern Curtains */}
          {eastPortals.map((p, idx) => {
            const railW = p.bayW - 2.1;
            const cx = (p.xStart + xLeftEdge) * 0.5;
            return (
              <group key={idx}>
                <mesh
                  position={[wx(cx), p.fBot + 0.5, wz(yFront + balcDepth * 0.5)]}
                  material={mats.concreteWarm}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[p.bayW + 0.35, 1.0, balcDepth + 0.3]} />
                </mesh>
                <mesh
                  position={[wx(xLeftEdge - 0.5), p.fBot + p.fH * 0.5, wz(yFront + balcDepth * 0.5)]}
                  material={mats.concrete}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[1.0, p.fH, balcDepth + 0.3]} />
                </mesh>
                <mesh
                  geometry={p.geo}
                  material={mats.concrete}
                  position={[wx(p.xStart), p.fBot, wz(yFront - 0.04)]}
                  castShadow
                  receiveShadow
                />
                {/* Recessed Slatted Burma-Teak Soffit + Glowing Linear Warm LED Cove + Soft Halo */}
                <mesh position={[wx(cx + 0.25), p.fTop - 1.18, wz(yFront + balcDepth * 0.5)]} material={mats.teakSoffit}>
                  <boxGeometry args={[p.bayW - 2.0, 0.14, balcDepth - 0.35]} />
                </mesh>
                <mesh position={[wx(cx + 0.25), p.fTop - 1.28, wz(yFront + 0.55)]} material={mats.ledWarm}>
                  <boxGeometry args={[p.bayW - 2.4, 0.08, 0.14]} />
                </mesh>
                <mesh position={[wx(cx + 0.25), p.fTop - 1.45, wz(yFront + 0.6)]} material={mats.ledGlowHalo}>
                  <planeGeometry args={[p.bayW - 1.8, 2.2]} />
                </mesh>
                {/* Frameless Clear Glass Balustrade + Slim Bronze Top Cap */}
                <mesh position={[wx(cx + 0.15), p.fBot + 1.0 + 1.55, wz(yFront + 0.32)]} material={mats.railingGlass}>
                  <boxGeometry args={[railW, 3.1, 0.08]} />
                </mesh>
                <mesh position={[wx(cx + 0.15), p.fBot + 1.0 + 3.12, wz(yFront + 0.32)]} material={mats.bronzeMetal}>
                  <boxGeometry args={[railW, 0.08, 0.12]} />
                </mesh>
                {/* Lush Double-Layer Botanical Hanging Fern Curtain draping naturally over the slab lip! */}
                <mesh position={[wx(cx + 0.15), p.fBot + 0.65, wz(yFront - 0.06)]} material={mats.fernCurtain}>
                  <planeGeometry args={[railW + 0.4, 2.8]} />
                </mesh>
                <mesh position={[wx(cx + 0.15), p.fBot + 0.85, wz(yFront + 0.18)]} material={mats.fernCurtain}>
                  <planeGeometry args={[railW + 0.2, 2.4]} />
                </mesh>
              </group>
            );
          })}

          {/* 1F Recessed Carport-Top Terrace Slab & 2F Right Curved-Cove Balcony */}
          <mesh
            position={[wx((xRightArch + xRightArch + fullW * 0.46) * 0.5), e1F + 0.45, wz(yFront + balcDepth * 0.5)]}
            material={mats.concreteWarm}
            receiveShadow
          >
            <boxGeometry args={[fullW * 0.46, 0.9, balcDepth + 0.3]} />
          </mesh>
          <OrganicCurvedBalcony
            poly={f2RightCovePoly}
            outerLip={f2RightCovePoly.slice(1, 4)}
            elev={e2F}
            mats={mats}
            withFerns={false}
          />
          <mesh position={[wx(xRightUpper + 4.4), eRF - 0.14, wz(yFront + balcDepth * 0.55)]} material={mats.teakSoffit}>
            <boxGeometry args={[8.4, 0.14, balcDepth - 0.2]} />
          </mesh>
          <mesh position={[wx(xRightUpper + 4.4), eRF - 0.24, wz(yFront + 0.65)]} material={mats.ledWarm}>
            <boxGeometry args={[8.0, 0.08, 0.14]} />
          </mesh>
          {/* Stepped-In Right Vertical Concrete Frame Pier (from 1F roof up to 3F crescent!) */}
          <mesh position={[wx(xRightUpper + 0.48), (e1F + eRF) * 0.5, wz(yFront + 0.8)]} material={mats.concrete} castShadow>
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

      {/* 4. 3F ROOF CROWN: PROJECTING CURVED CRESCENT + STEPPED-IN FLOATING BACKLIT TEAK CANOPY + 2-ROW 20°S SOLAR */}
      {showRoof && (
        <group>
          {!cutaway && (
            <>
              <OrganicCurvedBalcony poly={f3CrescentPoly} outerLip={f3CrescentPoly.slice(0, 6)} elev={eRF} mats={mats} />
              {/* Signature short terracotta brick return cap at 3F far-right corner (matches P1 top-right!) */}
              <mesh position={[wx(xRightUpper + 0.45), eRF + 2.5, wz(yFront + 0.4)]} material={mats.brickWaveEdge} castShadow>
                <boxGeometry args={[0.92, 3.2, 0.72]} />
              </mesh>
            </>
          )}

          {/* P1 Stepped-In Floating Cantilevered Roof Canopy, OHT & Solar (Hidden when slicing 'roof' so 3F Penthouse interior is inspectable!) */}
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

              {/* Cyclone-Rated Low-Profile 2-Row 20° True-South 11x580W Bifacial Solar Array */}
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
