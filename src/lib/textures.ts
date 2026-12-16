import * as THREE from 'three';

/** Deterministic PRNG so textures never flicker across rebuilds */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function wrapTex(canvas: HTMLCanvasElement, rx: number, ry: number, isColor = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

export interface StudioMaterialSet {
  concrete: THREE.MeshStandardMaterial;
  concreteWarm: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  brickLight: THREE.MeshStandardMaterial;
  brickMid: THREE.MeshStandardMaterial;
  brickDark: THREE.MeshStandardMaterial;
  brickInstanced: THREE.MeshStandardMaterial;
  jaliScreen: THREE.MeshStandardMaterial;
  teakSoffit: THREE.MeshStandardMaterial;
  teakRich: THREE.MeshStandardMaterial;
  charcoalMetal: THREE.MeshStandardMaterial;
  bronzeMetal: THREE.MeshStandardMaterial;
  crimsonSteel: THREE.MeshStandardMaterial;
  archGlass: THREE.MeshPhysicalMaterial;
  railingGlass: THREE.MeshPhysicalMaterial;
  interiorGlowGlass: THREE.MeshPhysicalMaterial;
  interiorWall: THREE.MeshStandardMaterial;
  floorTile: THREE.MeshStandardMaterial;
  basaltStep: THREE.MeshStandardMaterial;
  laneBrick: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  soilGround: THREE.MeshStandardMaterial;
  ledWarm: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshPhysicalMaterial;
  poolFloor: THREE.MeshStandardMaterial;
  acrylicPool: THREE.MeshPhysicalMaterial;
  linen: THREE.MeshStandardMaterial;
  sofa: THREE.MeshStandardMaterial;
  quartz: THREE.MeshStandardMaterial;
  terracottaCloth: THREE.MeshStandardMaterial;
  sageCloth: THREE.MeshStandardMaterial;
  solarCell: THREE.MeshPhysicalMaterial;
  solarFrame: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  foliageMid: THREE.MeshStandardMaterial;
  foliageBright: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  neighborWall: THREE.MeshStandardMaterial;
}

/**
 * Generates high-resolution procedural PBR maps (Diffuse + Bump + Roughness)
 * tailored specifically to match the approved P1 golden-hour architectural material palette.
 */
export function createStudioMaterials(): StudioMaterialSet {
  const rand = mulberry32(4212);

  // 1. BOARD-FORMED ARCHITECTURAL CONCRETE (Albedo + Bump + Roughness)
  const [cAlb, ctxCA] = makeCanvas(512, 512);
  const [cBmp, ctxCB] = makeCanvas(512, 512);
  const [cRgh, ctxCR] = makeCanvas(512, 512);

  ctxCA.fillStyle = '#c9c3b8';
  ctxCA.fillRect(0, 0, 512, 512);
  ctxCB.fillStyle = '#808080';
  ctxCB.fillRect(0, 0, 512, 512);
  ctxCR.fillStyle = '#d4d4d4';
  ctxCR.fillRect(0, 0, 512, 512);

  const plankH = 32;
  for (let y = 0; y < 512; y += plankH) {
    const tone = Math.floor((rand() - 0.5) * 14);
    ctxCA.fillStyle = `rgb(${201 + tone}, ${195 + tone}, ${184 + tone})`;
    ctxCA.fillRect(0, y, 512, plankH - 1);

    // Subtle timber grain streaks stamped into concrete
    for (let g = 0; g < 18; g++) {
      const gy = y + rand() * plankH;
      const alpha = 0.03 + rand() * 0.05;
      ctxCA.fillStyle = rand() > 0.5 ? `rgba(85,78,68,${alpha})` : `rgba(245,240,232,${alpha})`;
      ctxCA.fillRect(0, gy, 512, 1 + rand() * 2);
      ctxCB.fillStyle = `rgba(${100 + Math.floor(rand() * 50)},${100 + Math.floor(rand() * 50)},${100 + Math.floor(rand() * 50)},0.22)`;
      ctxCB.fillRect(0, gy, 512, 1.5);
    }

    // Crisp horizontal plank reveal seam
    ctxCA.fillStyle = 'rgba(72,66,58,0.42)';
    ctxCA.fillRect(0, y, 512, 2);
    ctxCB.fillStyle = '#202020';
    ctxCB.fillRect(0, y, 512, 2);
    ctxCR.fillStyle = '#f2f2f2';
    ctxCR.fillRect(0, y, 512, 2);

    // Architectural formwork tie-rod dimples
    for (let tx = 64; tx < 512; tx += 128) {
      if (Math.floor(y / plankH) % 2 === 1) {
        ctxCA.fillStyle = 'rgba(65,60,54,0.48)';
        ctxCA.beginPath();
        ctxCA.arc(tx, y + plankH * 0.5, 3.2, 0, Math.PI * 2);
        ctxCA.fill();
        ctxCB.fillStyle = '#181818';
        ctxCB.beginPath();
        ctxCB.arc(tx, y + plankH * 0.5, 3.2, 0, Math.PI * 2);
        ctxCB.fill();
      }
    }
  }
  // Micro aggregate noise
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = rand() > 0.5 ? 'rgba(255,250,242,0.06)' : 'rgba(55,50,44,0.07)';
    ctxCA.fillStyle = v;
    ctxCA.fillRect(x, y, 2, 2);
    const rv = 185 + Math.floor(rand() * 55);
    ctxCR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxCR.fillRect(x, y, 3, 3);
  }

  const concMap = wrapTex(cAlb, 2.2, 2.2, true);
  const concBmp = wrapTex(cBmp, 2.2, 2.2, false);
  const concRgh = wrapTex(cRgh, 2.2, 2.2, false);

  // 2. SLATTED BURMA TEAK SOFFIT (Warm golden-brown timber + deep recessed shadow gaps)
  const [tAlb, ctxTA] = makeCanvas(512, 512);
  const [tBmp, ctxTB] = makeCanvas(512, 512);
  ctxTA.fillStyle = '#8b5229';
  ctxTA.fillRect(0, 0, 512, 512);
  ctxTB.fillStyle = '#b0b0b0';
  ctxTB.fillRect(0, 0, 512, 512);
  const slatW = 24;
  for (let x = 0; x < 512; x += slatW) {
    const d = Math.floor((rand() - 0.5) * 26);
    ctxTA.fillStyle = `rgb(${156 + d}, ${95 + Math.floor(d * 0.7)}, ${48 + Math.floor(d * 0.4)})`;
    ctxTA.fillRect(x + 3, 0, slatW - 4, 512);
    for (let g = 0; g < 10; g++) {
      ctxTA.fillStyle = `rgba(55,26,8,${0.05 + rand() * 0.08})`;
      ctxTA.fillRect(x + 3 + rand() * (slatW - 5), 0, 1.4, 512);
    }
    ctxTA.fillStyle = '#2d160a';
    ctxTA.fillRect(x, 0, 3, 512);
    ctxTB.fillStyle = '#181818';
    ctxTB.fillRect(x, 0, 3, 512);
  }
  const teakMap = wrapTex(tAlb, 2.5, 2.5, true);
  const teakBmp = wrapTex(tBmp, 2.5, 2.5, false);

  // 3. KILN-FIRED FARIDPUR TERRACOTTA BRICK TEXTURE
  const [bAlb, ctxBA] = makeCanvas(256, 256);
  const [bBmp, ctxBB] = makeCanvas(256, 256);
  ctxBA.fillStyle = '#b54a2b';
  ctxBA.fillRect(0, 0, 256, 256);
  ctxBB.fillStyle = '#808080';
  ctxBB.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const shade = rand() > 0.5 ? 'rgba(230,130,88,0.14)' : 'rgba(72,22,12,0.18)';
    ctxBA.fillStyle = shade;
    ctxBA.fillRect(x, y, 2 + rand() * 4, 1 + rand() * 2);
    const bv = 90 + Math.floor(rand() * 90);
    ctxBB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBB.fillRect(x, y, 3, 2);
  }
  const brickMap = wrapTex(bAlb, 1, 1, true);
  const brickBmp = wrapTex(bBmp, 1, 1, false);

  // 4. PERFORATED WEST JALI SCREEN TEXTURE (for West Main-Road rhythmic panels)
  const [jAlb, ctxJA] = makeCanvas(512, 512);
  const [jAlp, ctxJAlp] = makeCanvas(512, 512);
  ctxJA.fillStyle = '#b74d2e';
  ctxJA.fillRect(0, 0, 512, 512);
  ctxJAlp.fillStyle = '#ffffff';
  ctxJAlp.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 24; row++) {
    const y = row * (512 / 24);
    const off = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const x = col * 64 + off;
      const d = Math.floor((rand() - 0.5) * 24);
      ctxJA.fillStyle = `rgb(${182 + d}, ${78 + Math.floor(d * 0.6)}, ${48 + Math.floor(d * 0.4)})`;
      ctxJA.fillRect(x + 2, y + 2, 42, 17);
      // True open breeze perforation hole!
      ctxJA.fillStyle = '#2d120a';
      ctxJA.fillRect(x + 46, y + 3, 16, 15);
      ctxJAlp.fillStyle = '#000000';
      ctxJAlp.fillRect(x + 46, y + 3, 16, 15);
    }
  }
  const jaliMap = wrapTex(jAlb, 1.4, 3.8, true);
  const jaliAlpha = wrapTex(jAlp, 1.4, 3.8, false);

  // 5. FARIDPUR INTERLOCKING BRICK LANE PAVERS
  const [lAlb, ctxLA] = makeCanvas(512, 512);
  const [lBmp, ctxLB] = makeCanvas(512, 512);
  ctxLA.fillStyle = '#7c766d';
  ctxLA.fillRect(0, 0, 512, 512);
  ctxLB.fillStyle = '#606060';
  ctxLB.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) {
    const y = r * 32;
    const off = (r % 2) * 32;
    for (let c = -1; c < 9; c++) {
      const x = c * 64 + off;
      const d = Math.floor((rand() - 0.5) * 28);
      ctxLA.fillStyle = `rgb(${146 + d}, ${138 + d}, ${128 + d})`;
      ctxLA.fillRect(x + 2, y + 2, 60, 28);
      ctxLB.fillStyle = '#c8c8c8';
      ctxLB.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  // Subtle damp wheel tracks
  ctxLA.fillStyle = 'rgba(40,38,35,0.12)';
  ctxLA.fillRect(0, 120, 512, 70);
  ctxLA.fillRect(0, 320, 512, 70);
  const laneMap = wrapTex(lAlb, 18, 2.2, true);
  const laneBmp = wrapTex(lBmp, 18, 2.2, false);

  // 6. POOL WATER CAUSTICS
  const [pAlb, ctxPA] = makeCanvas(512, 512);
  ctxPA.fillStyle = '#0ea5c6';
  ctxPA.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 18 + rand() * 44;
    ctxPA.strokeStyle = `rgba(186,245,255,${0.14 + rand() * 0.22})`;
    ctxPA.lineWidth = 2.5;
    ctxPA.beginPath();
    ctxPA.ellipse(x, y, r, r * (0.45 + rand() * 0.4), rand() * Math.PI, 0, Math.PI * 2);
    ctxPA.stroke();
  }
  const poolMap = wrapTex(pAlb, 1.6, 1.2, true);

  return {
    concrete: new THREE.MeshStandardMaterial({
      map: concMap,
      bumpMap: concBmp,
      bumpScale: 0.08,
      roughnessMap: concRgh,
      roughness: 0.86,
      metalness: 0.04,
      color: 0xd8d3c9,
    }),
    concreteWarm: new THREE.MeshStandardMaterial({
      map: concMap,
      bumpMap: concBmp,
      bumpScale: 0.06,
      roughness: 0.84,
      metalness: 0.03,
      color: 0xe0dad0,
    }),
    concreteDark: new THREE.MeshStandardMaterial({
      map: concMap,
      bumpMap: concBmp,
      bumpScale: 0.09,
      roughness: 0.88,
      metalness: 0.05,
      color: 0x9c968c,
    }),
    brickLight: new THREE.MeshStandardMaterial({
      map: brickMap,
      bumpMap: brickBmp,
      bumpScale: 0.07,
      color: 0xd46a44,
      roughness: 0.84,
      metalness: 0.02,
    }),
    brickMid: new THREE.MeshStandardMaterial({
      map: brickMap,
      bumpMap: brickBmp,
      bumpScale: 0.07,
      color: 0xb94c2c,
      roughness: 0.86,
      metalness: 0.02,
    }),
    brickDark: new THREE.MeshStandardMaterial({
      map: brickMap,
      bumpMap: brickBmp,
      bumpScale: 0.08,
      color: 0xb64b2a,
      roughness: 0.84,
      metalness: 0.02,
    }),
    brickInstanced: new THREE.MeshStandardMaterial({
      map: brickMap,
      bumpMap: brickBmp,
      bumpScale: 0.07,
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.02,
    }),
    jaliScreen: new THREE.MeshStandardMaterial({
      map: jaliMap,
      alphaMap: jaliAlpha,
      alphaTest: 0.45,
      roughness: 0.84,
      metalness: 0.03,
      side: THREE.DoubleSide,
    }),
    teakSoffit: new THREE.MeshStandardMaterial({
      map: teakMap,
      bumpMap: teakBmp,
      bumpScale: 0.09,
      roughness: 0.52,
      metalness: 0.06,
      color: 0xd89f6d,
    }),
    teakRich: new THREE.MeshStandardMaterial({
      map: teakMap,
      bumpMap: teakBmp,
      bumpScale: 0.06,
      roughness: 0.44,
      metalness: 0.08,
      color: 0xc2834e,
    }),
    charcoalMetal: new THREE.MeshStandardMaterial({
      color: 0x1c2128,
      roughness: 0.34,
      metalness: 0.72,
    }),
    bronzeMetal: new THREE.MeshStandardMaterial({
      color: 0x6f5538,
      roughness: 0.3,
      metalness: 0.8,
    }),
    crimsonSteel: new THREE.MeshStandardMaterial({
      color: 0xb8352a,
      roughness: 0.28,
      metalness: 0.62,
    }),
    archGlass: new THREE.MeshPhysicalMaterial({
      color: 0x1e2c36,
      roughness: 0.06,
      metalness: 0.12,
      transmission: 0.42,
      transparent: true,
      opacity: 0.56,
      reflectivity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.5,
      side: THREE.DoubleSide,
    }),
    railingGlass: new THREE.MeshPhysicalMaterial({
      color: 0xcfe8f7,
      roughness: 0.05,
      metalness: 0.08,
      transparent: true,
      opacity: 0.26,
      reflectivity: 0.9,
      clearcoat: 1.0,
      ior: 1.5,
      side: THREE.DoubleSide,
    }),
    interiorGlowGlass: new THREE.MeshPhysicalMaterial({
      color: 0xffd79c,
      emissive: 0xf4a853,
      emissiveIntensity: 0.42,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.52,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    }),
    interiorWall: new THREE.MeshStandardMaterial({
      color: 0xf3ece2,
      roughness: 0.88,
      metalness: 0.01,
    }),
    floorTile: new THREE.MeshStandardMaterial({
      color: 0xe6dfd3,
      roughness: 0.32,
      metalness: 0.06,
    }),
    basaltStep: new THREE.MeshStandardMaterial({
      color: 0x3b4046,
      roughness: 0.68,
      metalness: 0.08,
    }),
    laneBrick: new THREE.MeshStandardMaterial({
      map: laneMap,
      bumpMap: laneBmp,
      bumpScale: 0.08,
      roughness: 0.86,
      metalness: 0.04,
      color: 0xb7aea2,
    }),
    asphalt: new THREE.MeshStandardMaterial({
      color: 0x2c3138,
      roughness: 0.9,
      metalness: 0.04,
    }),
    soilGround: new THREE.MeshStandardMaterial({
      color: 0x2a3b2a,
      roughness: 0.96,
      metalness: 0.0,
    }),
    ledWarm: new THREE.MeshStandardMaterial({
      color: 0xfff5db,
      emissive: 0xffbe55,
      emissiveIntensity: 2.6,
      toneMapped: false,
    }),
    poolWater: new THREE.MeshPhysicalMaterial({
      map: poolMap,
      color: 0x22c8e2,
      emissive: 0x056b7a,
      emissiveIntensity: 0.22,
      roughness: 0.07,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.82,
    }),
    poolFloor: new THREE.MeshStandardMaterial({
      map: poolMap,
      color: 0x0e8ca6,
      roughness: 0.35,
    }),
    acrylicPool: new THREE.MeshPhysicalMaterial({
      color: 0xd8f8ff,
      roughness: 0.04,
      metalness: 0.08,
      transparent: true,
      opacity: 0.32,
      clearcoat: 1.0,
      ior: 1.49,
      side: THREE.DoubleSide,
    }),
    linen: new THREE.MeshStandardMaterial({ color: 0xf7f3eb, roughness: 0.9 }),
    sofa: new THREE.MeshStandardMaterial({ color: 0xebe3d5, roughness: 0.88 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.06 }),
    terracottaCloth: new THREE.MeshStandardMaterial({ color: 0xb55939, roughness: 0.86 }),
    sageCloth: new THREE.MeshStandardMaterial({ color: 0x4b705e, roughness: 0.86 }),
    solarCell: new THREE.MeshPhysicalMaterial({
      color: 0x0d2140,
      roughness: 0.14,
      metalness: 0.65,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    }),
    solarFrame: new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.35, metalness: 0.78 }),
    foliageDark: new THREE.MeshStandardMaterial({ color: 0x1f4d2d, roughness: 0.76, side: THREE.DoubleSide }),
    foliageMid: new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.72, side: THREE.DoubleSide }),
    foliageBright: new THREE.MeshStandardMaterial({ color: 0x4d8c46, roughness: 0.66, side: THREE.DoubleSide }),
    bark: new THREE.MeshStandardMaterial({ color: 0x5c4b3c, roughness: 0.94 }),
    neighborWall: new THREE.MeshStandardMaterial({
      map: concMap,
      color: 0xbcb3a4,
      roughness: 0.92,
      metalness: 0.02,
    }),
  };
}
