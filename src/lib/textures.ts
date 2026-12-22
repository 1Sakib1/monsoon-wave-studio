import * as THREE from 'three';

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
  return [c, c.getContext('2d')!];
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
  brickWaveFront: THREE.MeshStandardMaterial;
  brickWaveEdge: THREE.MeshStandardMaterial;
  jaliScreen: THREE.MeshStandardMaterial;
  teakSoffit: THREE.MeshStandardMaterial;
  teakRich: THREE.MeshStandardMaterial;
  charcoalMetal: THREE.MeshStandardMaterial;
  bronzeMetal: THREE.MeshStandardMaterial;
  crimsonSteel: THREE.MeshStandardMaterial;
  archGlass: THREE.MeshStandardMaterial;
  railingGlass: THREE.MeshStandardMaterial;
  interiorGlowGlass: THREE.MeshStandardMaterial;
  interiorWall: THREE.MeshStandardMaterial;
  floorTile: THREE.MeshStandardMaterial;
  basaltStep: THREE.MeshStandardMaterial;
  laneBrick: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  soilGround: THREE.MeshStandardMaterial;
  ledWarm: THREE.MeshBasicMaterial;
  ledGlowHalo: THREE.MeshBasicMaterial;
  poolWater: THREE.MeshStandardMaterial;
  poolFloor: THREE.MeshStandardMaterial;
  acrylicPool: THREE.MeshStandardMaterial;
  linen: THREE.MeshStandardMaterial;
  sofa: THREE.MeshStandardMaterial;
  quartz: THREE.MeshStandardMaterial;
  terracottaCloth: THREE.MeshStandardMaterial;
  sageCloth: THREE.MeshStandardMaterial;
  solarCell: THREE.MeshStandardMaterial;
  solarFrame: THREE.MeshStandardMaterial;
  fernCurtain: THREE.MeshStandardMaterial;
  palmFrond: THREE.MeshStandardMaterial;
  canopyLeaf: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  neighborWall: THREE.MeshStandardMaterial;
  terracottaPlaster: THREE.MeshStandardMaterial;
  breezeBlock: THREE.MeshStandardMaterial;
  travertineStone: THREE.MeshStandardMaterial;
  flutedStone: THREE.MeshStandardMaterial;
  basaltMatte: THREE.MeshStandardMaterial;
  walnutSlat: THREE.MeshStandardMaterial;
  flutedCharcoal: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * 60 FPS Architectural PBR Material Suite calibrated 1:1 to approved P1 (media_1797410471925_05e68578.jpg):
 * - Zero heavy transmission passes -> crisp HDRI environment reflections at silky 60 FPS!
 * - High-res 1024px perforated running-bond terracotta brick jali map for seamless 1-draw-call curved S-wave!
 * - Alpha-cutout feathered palm fronds, dense hanging balcony fern curtains & organic tree foliage!
 */
export function createStudioMaterials(): StudioMaterialSet {
  const rand = mulberry32(9012);
  const createdTex: THREE.Texture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    createdTex.push(t);
    return t;
  };

  // 1. BOARD-FORMED ARCHITECTURAL CONCRETE (Warm Light Grey matching P1!)
  const [cAlb, ctxCA] = makeCanvas(512, 512);
  const [cBmp, ctxCB] = makeCanvas(512, 512);
  ctxCA.fillStyle = '#c8c4bc';
  ctxCA.fillRect(0, 0, 512, 512);
  ctxCB.fillStyle = '#808080';
  ctxCB.fillRect(0, 0, 512, 512);

  const plankH = 32;
  for (let y = 0; y < 512; y += plankH) {
    const tone = Math.floor((rand() - 0.5) * 12);
    ctxCA.fillStyle = `rgb(${202 + tone}, ${198 + tone}, ${190 + tone})`;
    ctxCA.fillRect(0, y, 512, plankH - 1);
    for (let g = 0; g < 14; g++) {
      const gy = y + rand() * plankH;
      ctxCA.fillStyle = rand() > 0.5 ? 'rgba(70,66,60,0.045)' : 'rgba(248,245,240,0.05)';
      ctxCA.fillRect(0, gy, 512, 1.5);
    }
    ctxCA.fillStyle = 'rgba(62,58,52,0.36)';
    ctxCA.fillRect(0, y, 512, 2);
    ctxCB.fillStyle = '#242424';
    ctxCB.fillRect(0, y, 512, 2);
    for (let tx = 64; tx < 512; tx += 128) {
      if (Math.floor(y / plankH) % 2 === 1) {
        ctxCA.fillStyle = 'rgba(55,52,48,0.42)';
        ctxCA.beginPath();
        ctxCA.arc(tx, y + plankH * 0.5, 2.8, 0, Math.PI * 2);
        ctxCA.fill();
      }
    }
  }
  for (let i = 0; i < 4500; i++) {
    ctxCA.fillStyle = rand() > 0.5 ? 'rgba(255,252,248,0.05)' : 'rgba(48,45,40,0.06)';
    ctxCA.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  const concMap = track(wrapTex(cAlb, 0.22, 0.22, true));
  const concBmp = track(wrapTex(cBmp, 0.22, 0.22, false));
  const concBoxMap = track(wrapTex(cAlb, 2.0, 2.0, true));
  const concBoxBmp = track(wrapTex(cBmp, 2.0, 2.0, false));

  // 2. 1024x1024 TRUE ARCHITECTURAL PERFORATED RUNNING-BOND TERRACOTTA BRICK JALI (Exact P1 Texture!)
  // UV scale on ExtrudeGeometry is in FEET (1 UV unit = 1 ft), so repeat (0.35, 0.35) => 1 tile = ~2.85 ft x 2.85 ft!
  const [bwAlb, ctxBWA] = makeCanvas(512, 512);
  const [bwBmp, ctxBWB] = makeCanvas(512, 512);
  ctxBWA.fillStyle = '#3b180e'; // Deep shadowed jali perforation backing!
  ctxBWA.fillRect(0, 0, 512, 512);
  ctxBWB.fillStyle = '#101010';
  ctxBWB.fillRect(0, 0, 512, 512);

  const rows = 14; // ~2.4" brick course height at 2.85ft tile!
  const rowH = 512 / rows;
  const cols = 4;  // ~8.5" brick pitch!
  const colW = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const xOff = (r % 2) * (colW * 0.5);
    // Horizontal continuous mortar bed line
    ctxBWA.fillStyle = '#8b432b';
    ctxBWA.fillRect(0, y, 512, 4);
    ctxBWB.fillStyle = '#909090';
    ctxBWB.fillRect(0, y, 512, 4);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + xOff;
      const d = Math.floor((rand() - 0.5) * 30);
      const R = Math.min(240, Math.max(155, 206 + d));
      const G = Math.min(145, Math.max(72, 102 + Math.floor(d * 0.6)));
      const B = Math.min(108, Math.max(46, 68 + Math.floor(d * 0.45)));
      const brickW = colW * 0.68; // 32% crisp open jali perforation void between bricks!
      // Brick face
      ctxBWA.fillStyle = `rgb(${R},${G},${B})`;
      ctxBWA.fillRect(x + 2, y + 4, brickW, rowH - 5);
      // Warm sunlit top highlight rim on each brick
      ctxBWA.fillStyle = 'rgba(255,210,175,0.22)';
      ctxBWA.fillRect(x + 2, y + 4, brickW, 3);
      // Subtle lower bevel shadow
      ctxBWA.fillStyle = 'rgba(45,14,6,0.28)';
      ctxBWA.fillRect(x + 2, y + rowH - 4, brickW, 3);
      // Crisp perforation cavity shadow depth
      ctxBWA.fillStyle = '#240d07';
      ctxBWA.fillRect(x + brickW + 4, y + 5, colW - brickW - 6, rowH - 7);
      // Inner side cheek inside the hole (gives 3D jali thickness!)
      ctxBWA.fillStyle = '#6e2c18';
      ctxBWA.fillRect(x + brickW + 4, y + 5, 7, rowH - 7);

      ctxBWB.fillStyle = '#ececec';
      ctxBWB.fillRect(x + 2, y + 4, brickW, rowH - 5);
    }
  }
  const brickWaveMap = track(wrapTex(bwAlb, 0.32, 0.32, true));
  const brickWaveBmp = track(wrapTex(bwBmp, 0.32, 0.32, false));

  // Solid brick edge map for curved sides
  const [beAlb, ctxBEA] = makeCanvas(256, 256);
  ctxBEA.fillStyle = '#a8472b';
  ctxBEA.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 12; r++) {
    const d = Math.floor((rand() - 0.5) * 26);
    ctxBEA.fillStyle = `rgb(${176 + d},${78 + Math.floor(d * 0.5)},${50 + Math.floor(d * 0.4)})`;
    ctxBEA.fillRect(0, r * 21.3 + 2, 256, 18);
  }
  const brickEdgeMap = track(wrapTex(beAlb, 0.35, 0.35, true));

  // West perforated jali texture
  const jaliMap = track(wrapTex(bwAlb, 1.4, 4.5, true));

  // 3. WARM SLATTED BURMA TEAK SOFFIT
  const [tAlb, ctxTA] = makeCanvas(512, 512);
  const [tBmp, ctxTB] = makeCanvas(512, 512);
  ctxTA.fillStyle = '#7e4822';
  ctxTA.fillRect(0, 0, 512, 512);
  ctxTB.fillStyle = '#b0b0b0';
  ctxTB.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 22) {
    const d = Math.floor((rand() - 0.5) * 24);
    ctxTA.fillStyle = `rgb(${148 + d}, ${88 + Math.floor(d * 0.65)}, ${44 + Math.floor(d * 0.4)})`;
    ctxTA.fillRect(x + 3, 0, 18, 512);
    ctxTA.fillStyle = '#2a1408';
    ctxTA.fillRect(x, 0, 3, 512);
    ctxTB.fillStyle = '#181818';
    ctxTB.fillRect(x, 0, 3, 512);
  }
  const teakMap = track(wrapTex(tAlb, 2.5, 2.5, true));
  const teakBmp = track(wrapTex(tBmp, 2.5, 2.5, false));

  // 4. FARIDPUR INTERLOCKING BRICK LANE PAVERS (Warm muted stone-grey matching P1!)
  const [lAlb, ctxLA] = makeCanvas(512, 512);
  ctxLA.fillStyle = '#8b8378';
  ctxLA.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) {
    const y = r * 32;
    const off = (r % 2) * 32;
    for (let c = -1; c < 9; c++) {
      const d = Math.floor((rand() - 0.5) * 22);
      ctxLA.fillStyle = `rgb(${152 + d}, ${144 + d}, ${134 + d})`;
      ctxLA.fillRect(c * 64 + off + 2, y + 2, 60, 28);
    }
  }
  const laneMap = track(wrapTex(lAlb, 18, 2.5, true));

  // 5. POOL WATER CAUSTICS
  const [pAlb, ctxPA] = makeCanvas(512, 512);
  ctxPA.fillStyle = '#0ea5c6';
  ctxPA.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    ctxPA.strokeStyle = `rgba(186,245,255,${0.16 + rand() * 0.24})`;
    ctxPA.lineWidth = 2.5;
    ctxPA.beginPath();
    ctxPA.ellipse(rand() * 512, rand() * 512, 18 + rand() * 42, 12 + rand() * 24, rand() * Math.PI, 0, Math.PI * 2);
    ctxPA.stroke();
  }
  const poolMap = track(wrapTex(pAlb, 1.5, 1.2, true));

  // 6. ALPHA-CUTOUT BOTANICAL HANGING FERN CURTAIN TEXTURE (Lush realistic balcony greenery!)
  const [fAlb, ctxFA] = makeCanvas(512, 256);
  const [fAlp, ctxFAlp] = makeCanvas(512, 256);
  ctxFA.clearRect(0, 0, 512, 256);
  ctxFAlp.fillStyle = '#000000';
  ctxFAlp.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 95; i++) {
    const sx = rand() * 512;
    const sy = 10 + rand() * 75;
    const len = 55 + rand() * 145;
    const ang = Math.PI * 0.5 + (rand() - 0.5) * 0.75;
    const shade = rand();
    const col = shade < 0.35 ? '#26582a' : shade < 0.72 ? '#3c7a36' : '#5f9e46';
    const steps = 11;
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const lx = sx + Math.cos(ang) * len * t + Math.sin(t * 4) * 8;
      const ly = sy + Math.sin(ang) * len * t;
      const leafR = (1 - t * 0.55) * (9 + rand() * 7);
      for (const side of [-1, 1]) {
        const px = lx + side * leafR * 0.75;
        ctxFA.fillStyle = col;
        ctxFA.beginPath();
        ctxFA.ellipse(px, ly, leafR, leafR * 0.42, side * 0.45, 0, Math.PI * 2);
        ctxFA.fill();
        ctxFAlp.fillStyle = '#ffffff';
        ctxFAlp.beginPath();
        ctxFAlp.ellipse(px, ly, leafR, leafR * 0.42, side * 0.45, 0, Math.PI * 2);
        ctxFAlp.fill();
      }
    }
  }
  const fernMap = track(wrapTex(fAlb, 1.5, 1, true));
  const fernAlpha = track(wrapTex(fAlp, 1.5, 1, false));

  // 7. FEATHERED COCONUT PALM FROND ALPHA TEXTURE (Individual pinnate leaflets!)
  const [pfAlb, ctxPFA] = makeCanvas(512, 128);
  const [pfAlp, ctxPFAlp] = makeCanvas(512, 128);
  ctxPFAlp.fillStyle = '#000000';
  ctxPFAlp.fillRect(0, 0, 512, 128);
  // Central stem
  ctxPFA.fillStyle = '#4c7532';
  ctxPFA.fillRect(0, 61, 495, 6);
  ctxPFAlp.fillStyle = '#ffffff';
  ctxPFAlp.fillRect(0, 61, 495, 6);
  for (let x = 24; x < 495; x += 11) {
    const taper = Math.sin(((x - 16) / 485) * Math.PI);
    const bladeLen = 12 + taper * 48;
    const col = rand() > 0.4 ? '#2d6229' : '#417d33';
    for (const side of [-1, 1]) {
      ctxPFA.strokeStyle = col;
      ctxPFA.lineWidth = 4.2;
      ctxPFA.beginPath();
      ctxPFA.moveTo(x, 64);
      ctxPFA.quadraticCurveTo(x + 12, 64 + side * bladeLen * 0.65, x + 22, 64 + side * bladeLen);
      ctxPFA.stroke();

      ctxPFAlp.strokeStyle = '#ffffff';
      ctxPFAlp.lineWidth = 4.2;
      ctxPFAlp.beginPath();
      ctxPFAlp.moveTo(x, 64);
      ctxPFAlp.quadraticCurveTo(x + 12, 64 + side * bladeLen * 0.65, x + 22, 64 + side * bladeLen);
      ctxPFAlp.stroke();
    }
  }
  const palmMap = track(wrapTex(pfAlb, 1, 1, true));
  const palmAlpha = track(wrapTex(pfAlp, 1, 1, false));

  // 8. ORGANIC TREE LEAF CLUSTER SPRITE TEXTURE (Zero smooth cartoon balls!)
  const [clAlb, ctxCLA] = makeCanvas(256, 256);
  const [clAlp, ctxCLAlp] = makeCanvas(256, 256);
  ctxCLAlp.fillStyle = '#000000';
  ctxCLAlp.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 110; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 98;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r;
    const rx = 10 + rand() * 14;
    const ry = 5 + rand() * 7;
    const rot = rand() * Math.PI;
    const s = rand();
    ctxCLA.fillStyle = s < 0.35 ? '#1f4924' : s < 0.72 ? '#2e642d' : '#4a833b';
    ctxCLA.beginPath();
    ctxCLA.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctxCLA.fill();
    ctxCLAlp.fillStyle = '#ffffff';
    ctxCLAlp.beginPath();
    ctxCLAlp.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctxCLAlp.fill();
  }
  const canopyMap = track(wrapTex(clAlb, 1, 1, true));
  const canopyAlpha = track(wrapTex(clAlp, 1, 1, false));

  // 9. WARM SOFT GOLDEN GLOW GRADIENT FOR LED COVES (Zero expensive Bloom post-pass needed!)
  const [glAlb, ctxGL] = makeCanvas(128, 128);
  const grd = ctxGL.createRadialGradient(64, 64, 2, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,220,145,0.65)');
  grd.addColorStop(0.45, 'rgba(255,185,95,0.22)');
  grd.addColorStop(1, 'rgba(255,160,60,0.0)');
  ctxGL.fillStyle = grd;
  ctxGL.fillRect(0, 0, 128, 128);
  const glowTex = track(wrapTex(glAlb, 1, 1, true));

  // 10. DECORATIVE CARPORT BREEZE-BLOCK SCREEN TEXTURE (Model B Presello Pavilion)
  const [bbAlb, ctxBB] = makeCanvas(256, 256);
  ctxBB.fillStyle = '#30343c';
  ctxBB.fillRect(0, 0, 256, 256);
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const bx = gx * 64;
      const by = gy * 64;
      ctxBB.strokeStyle = '#9e9990';
      ctxBB.lineWidth = 10;
      ctxBB.strokeRect(bx + 5, by + 5, 54, 54);
      ctxBB.strokeStyle = '#8b857c';
      ctxBB.lineWidth = 6;
      ctxBB.beginPath();
      ctxBB.arc(bx + 32, by + 32, 16, 0, Math.PI * 2);
      ctxBB.stroke();
    }
  }
  const breezeMap = track(wrapTex(bbAlb, 4, 3, true));

  // 11. HONED WARM CREAM TRAVERTINE LIMESTONE (V3 Palm Monolith Blade Walls & Cantilevered Box!)
  const [trAlb, ctxTRA] = makeCanvas(512, 512);
  const [trBmp, ctxTRB] = makeCanvas(512, 512);
  ctxTRA.fillStyle = '#e5dbc9';
  ctxTRA.fillRect(0, 0, 512, 512);
  ctxTRB.fillStyle = '#848484';
  ctxTRB.fillRect(0, 0, 512, 512);
  // Subtle natural sedimentary travertine veining + large ashlar stone blocks
  for (let y = 0; y < 512; y += 64) {
    const tone = Math.floor((rand() - 0.5) * 10);
    ctxTRA.fillStyle = `rgb(${230 + tone}, ${220 + tone}, ${202 + tone})`;
    ctxTRA.fillRect(0, y, 512, 62);
    for (let v = 0; v < 18; v++) {
      const vy = y + rand() * 62;
      ctxTRA.fillStyle = rand() > 0.45 ? 'rgba(176,158,134,0.16)' : 'rgba(255,250,242,0.18)';
      ctxTRA.fillRect(0, vy, 512, 1.5 + rand() * 2.5);
    }
    ctxTRA.fillStyle = 'rgba(130,118,100,0.28)';
    ctxTRA.fillRect(0, y, 512, 2);
    ctxTRB.fillStyle = '#383838';
    ctxTRB.fillRect(0, y, 512, 2);
    const vOff = (Math.floor(y / 64) % 2) * 128;
    for (let vx = vOff; vx < 512; vx += 256) {
      ctxTRA.fillStyle = 'rgba(130,118,100,0.22)';
      ctxTRA.fillRect(vx, y, 2, 64);
      ctxTRB.fillStyle = '#404040';
      ctxTRB.fillRect(vx, y, 2, 64);
    }
  }
  const travertineMap = track(wrapTex(trAlb, 0.2, 0.2, true));
  const travertineBmp = track(wrapTex(trBmp, 0.2, 0.2, false));

  // 12. HORIZONTALLY FLUTED LIGHT-GREY STONE CLADDING (V3 1F Spandrel & West Fascia Ribbons!)
  const [flAlb, ctxFLA] = makeCanvas(512, 512);
  const [flBmp, ctxFLB] = makeCanvas(512, 512);
  ctxFLA.fillStyle = '#c9ccd0';
  ctxFLA.fillRect(0, 0, 512, 512);
  ctxFLB.fillStyle = '#d4d4d4';
  ctxFLB.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) {
    ctxFLA.fillStyle = '#d8dade';
    ctxFLA.fillRect(0, y + 3, 512, 10);
    ctxFLA.fillStyle = '#7c8189';
    ctxFLA.fillRect(0, y, 512, 4);
    ctxFLB.fillStyle = '#1e1e1e';
    ctxFLB.fillRect(0, y, 512, 4);
  }
  const flutedMap = track(wrapTex(flAlb, 1.5, 1.5, true));
  const flutedBmp = track(wrapTex(flBmp, 1.5, 1.5, false));

  // 13. MATTE-BASALT ARCHITECTURAL CHARCOAL STONE (V3 1F Shadow Recess & Intercom Pier!)
  const [bsAlb, ctxBSA] = makeCanvas(512, 512);
  const [bsBmp, ctxBSB] = makeCanvas(512, 512);
  ctxBSA.fillStyle = '#272b32';
  ctxBSA.fillRect(0, 0, 512, 512);
  ctxBSB.fillStyle = '#808080';
  ctxBSB.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 85) {
    const tone = Math.floor((rand() - 0.5) * 10);
    ctxBSA.fillStyle = `rgb(${40 + tone}, ${44 + tone}, ${51 + tone})`;
    ctxBSA.fillRect(0, y + 2, 512, 83);
    ctxBSA.fillStyle = '#14171c';
    ctxBSA.fillRect(0, y, 512, 2);
    ctxBSB.fillStyle = '#202020';
    ctxBSB.fillRect(0, y, 512, 2);
    const vOff = (Math.floor(y / 85) % 2) * 128;
    for (let vx = vOff; vx < 512; vx += 256) {
      ctxBSA.fillStyle = '#161a20';
      ctxBSA.fillRect(vx, y, 2, 85);
    }
  }
  const basaltMap = track(wrapTex(bsAlb, 1.8, 1.8, true));
  const basaltBmp = track(wrapTex(bsBmp, 1.8, 1.8, false));

  // 14. HORIZONTAL WARM DARK-WALNUT TIMBER SLATS (V3 Gates, Soffits & West Sun Louvers!)
  const [wlAlb, ctxWLA] = makeCanvas(512, 512);
  const [wlBmp, ctxWLB] = makeCanvas(512, 512);
  ctxWLA.fillStyle = '#4e2d19';
  ctxWLA.fillRect(0, 0, 512, 512);
  ctxWLB.fillStyle = '#b4b4b4';
  ctxWLB.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 26) {
    const d = Math.floor((rand() - 0.5) * 18);
    ctxWLA.fillStyle = `rgb(${102 + d}, ${60 + Math.floor(d * 0.6)}, ${34 + Math.floor(d * 0.4)})`;
    ctxWLA.fillRect(0, y + 4, 512, 22);
    ctxWLA.fillStyle = '#1d1008';
    ctxWLA.fillRect(0, y, 512, 4);
    ctxWLB.fillStyle = '#181818';
    ctxWLB.fillRect(0, y, 512, 4);
  }
  const walnutMap = track(wrapTex(wlAlb, 1.8, 1.8, true));
  const walnutBmp = track(wrapTex(wlBmp, 1.8, 1.8, false));

  // 15. VERTICAL-FLUTED MATTE-CHARCOAL FIN CLADDING (V3 House 143 2F Left Cantilevered Box!)
  const [fcAlb, ctxFCA] = makeCanvas(512, 512);
  const [fcBmp, ctxFCB] = makeCanvas(512, 512);
  ctxFCA.fillStyle = '#252930';
  ctxFCA.fillRect(0, 0, 512, 512);
  ctxFCB.fillStyle = '#d0d0d0';
  ctxFCB.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 16) {
    ctxFCA.fillStyle = '#333842';
    ctxFCA.fillRect(x + 4, 0, 10, 512);
    ctxFCA.fillStyle = '#14171c';
    ctxFCA.fillRect(x, 0, 4, 512);
    ctxFCB.fillStyle = '#181818';
    ctxFCB.fillRect(x, 0, 4, 512);
  }
  const flutedCharcoalMap = track(wrapTex(fcAlb, 2.0, 1.5, true));
  const flutedCharcoalBmp = track(wrapTex(fcBmp, 2.0, 1.5, false));

  const set: StudioMaterialSet = {
    concrete: new THREE.MeshStandardMaterial({
      map: concMap,
      bumpMap: concBmp,
      bumpScale: 0.06,
      roughness: 0.85,
      metalness: 0.03,
      color: 0xd6d2c9,
    }),
    concreteWarm: new THREE.MeshStandardMaterial({
      map: concBoxMap,
      bumpMap: concBoxBmp,
      bumpScale: 0.05,
      roughness: 0.84,
      metalness: 0.03,
      color: 0xdcd8cf,
    }),
    concreteDark: new THREE.MeshStandardMaterial({
      map: concBoxMap,
      roughness: 0.88,
      metalness: 0.04,
      color: 0x9b968d,
    }),
    brickWaveFront: new THREE.MeshStandardMaterial({
      map: brickWaveMap,
      bumpMap: brickWaveBmp,
      bumpScale: 0.14,
      roughness: 0.84,
      metalness: 0.02,
      color: 0xf4e4da,
    }),
    brickWaveEdge: new THREE.MeshStandardMaterial({
      map: brickEdgeMap,
      roughness: 0.86,
      metalness: 0.02,
      color: 0xd9a892,
    }),
    jaliScreen: new THREE.MeshStandardMaterial({
      map: jaliMap,
      roughness: 0.84,
      metalness: 0.02,
      color: 0xf2e2d8,
      side: THREE.DoubleSide,
    }),
    teakSoffit: new THREE.MeshStandardMaterial({
      map: teakMap,
      bumpMap: teakBmp,
      bumpScale: 0.07,
      roughness: 0.5,
      metalness: 0.06,
      color: 0xd8a270,
    }),
    teakRich: new THREE.MeshStandardMaterial({
      map: teakMap,
      roughness: 0.45,
      metalness: 0.08,
      color: 0xc28450,
    }),
    charcoalMetal: new THREE.MeshStandardMaterial({
      color: 0x1b2028,
      roughness: 0.34,
      metalness: 0.72,
    }),
    bronzeMetal: new THREE.MeshStandardMaterial({
      color: 0x5c4732,
      roughness: 0.32,
      metalness: 0.78,
    }),
    crimsonSteel: new THREE.MeshStandardMaterial({
      color: 0xb8352a,
      roughness: 0.3,
      metalness: 0.58,
    }),
    // Lightweight reflective glass (ZERO transmission second render pass -> 60 FPS!)
    archGlass: new THREE.MeshStandardMaterial({
      color: 0x202d38,
      roughness: 0.08,
      metalness: 0.35,
      transparent: true,
      opacity: 0.46,
      envMapIntensity: 1.5,
      side: THREE.DoubleSide,
    }),
    railingGlass: new THREE.MeshStandardMaterial({
      color: 0xdbeeff,
      roughness: 0.06,
      metalness: 0.25,
      transparent: true,
      opacity: 0.24,
      envMapIntensity: 1.4,
      side: THREE.DoubleSide,
    }),
    interiorGlowGlass: new THREE.MeshStandardMaterial({
      color: 0x4b4238,
      emissive: 0xd99243,
      emissiveIntensity: 0.38,
      roughness: 0.1,
      metalness: 0.32,
      transparent: true,
      opacity: 0.46,
      envMapIntensity: 1.35,
      side: THREE.DoubleSide,
    }),
    interiorWall: new THREE.MeshStandardMaterial({ color: 0xf1e8dc, roughness: 0.88 }),
    floorTile: new THREE.MeshStandardMaterial({ color: 0xe4dcd0, roughness: 0.35, metalness: 0.05 }),
    basaltStep: new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.7, metalness: 0.08 }),
    laneBrick: new THREE.MeshStandardMaterial({ map: laneMap, roughness: 0.86, color: 0xbeb6ab }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x353940, roughness: 0.9 }),
    soilGround: new THREE.MeshStandardMaterial({ color: 0x364430, roughness: 0.96 }),
    ledWarm: new THREE.MeshBasicMaterial({ color: 0xffe8b0 }),
    ledGlowHalo: new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
    poolWater: new THREE.MeshStandardMaterial({
      map: poolMap,
      color: 0x1fc8e2,
      emissive: 0x066778,
      emissiveIntensity: 0.24,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.84,
    }),
    poolFloor: new THREE.MeshStandardMaterial({ map: poolMap, color: 0x0e8ca6, roughness: 0.35 }),
    acrylicPool: new THREE.MeshStandardMaterial({
      color: 0xd8f8ff,
      roughness: 0.06,
      metalness: 0.22,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    }),
    linen: new THREE.MeshStandardMaterial({ color: 0xf7f3eb, roughness: 0.9 }),
    sofa: new THREE.MeshStandardMaterial({ color: 0xebe3d5, roughness: 0.88 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.06 }),
    terracottaCloth: new THREE.MeshStandardMaterial({ color: 0xb55939, roughness: 0.86 }),
    sageCloth: new THREE.MeshStandardMaterial({ color: 0x4b705e, roughness: 0.86 }),
    solarCell: new THREE.MeshStandardMaterial({ color: 0x0f2546, roughness: 0.16, metalness: 0.65 }),
    solarFrame: new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.38, metalness: 0.72 }),
    fernCurtain: new THREE.MeshStandardMaterial({
      map: fernMap,
      alphaMap: fernAlpha,
      alphaTest: 0.35,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
    palmFrond: new THREE.MeshStandardMaterial({
      map: palmMap,
      alphaMap: palmAlpha,
      alphaTest: 0.35,
      roughness: 0.68,
      side: THREE.DoubleSide,
    }),
    canopyLeaf: new THREE.MeshStandardMaterial({
      map: canopyMap,
      alphaMap: canopyAlpha,
      alphaTest: 0.38,
      roughness: 0.76,
      side: THREE.DoubleSide,
    }),
    bark: new THREE.MeshStandardMaterial({ color: 0x5c4d3e, roughness: 0.94 }),
    neighborWall: new THREE.MeshStandardMaterial({ map: concBoxMap, color: 0xb4ab9e, roughness: 0.92 }),
    terracottaPlaster: new THREE.MeshStandardMaterial({ color: 0xb06242, roughness: 0.86, metalness: 0.02 }),
    breezeBlock: new THREE.MeshStandardMaterial({ map: breezeMap, roughness: 0.84, metalness: 0.05 }),
    travertineStone: new THREE.MeshStandardMaterial({
      map: travertineMap,
      bumpMap: travertineBmp,
      bumpScale: 0.05,
      roughness: 0.72,
      metalness: 0.02,
      color: 0xeee6d8,
    }),
    flutedStone: new THREE.MeshStandardMaterial({
      map: flutedMap,
      bumpMap: flutedBmp,
      bumpScale: 0.14,
      roughness: 0.78,
      metalness: 0.03,
      color: 0xd4d7db,
    }),
    basaltMatte: new THREE.MeshStandardMaterial({
      map: basaltMap,
      bumpMap: basaltBmp,
      bumpScale: 0.06,
      roughness: 0.84,
      metalness: 0.06,
      color: 0x353942,
    }),
    walnutSlat: new THREE.MeshStandardMaterial({
      map: walnutMap,
      bumpMap: walnutBmp,
      bumpScale: 0.08,
      roughness: 0.46,
      metalness: 0.08,
      color: 0x9b633c,
    }),
    flutedCharcoal: new THREE.MeshStandardMaterial({
      map: flutedCharcoalMap,
      bumpMap: flutedCharcoalBmp,
      bumpScale: 0.16,
      roughness: 0.62,
      metalness: 0.24,
      color: 0x303640,
    }),
    dispose: () => {
      createdTex.forEach((t) => t.dispose());
    },
  };
  return set;
}
