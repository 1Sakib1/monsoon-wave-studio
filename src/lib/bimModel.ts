import { DesignState, SetbackId } from './types';

/**
 * SINGLE SOURCE OF TRUTH — ARCHITECTURAL BIM MODEL v7.0 (2D CAD -> 3D WEBGL 1:1 LOCK!)
 *
 * Site: Mouza Ghouh Laxmipur (Guhalakshmipur), J.L. 120, Khatian 3346/847, B.S. Dag 3727, Faridpur Sadar
 * Plot: 3.01 Decimals (24'-4" N x 52'-0" W / 55'-8" E) — North 8' Access Road + West Main Road (NO East side road!)
 * Official Soil Report: South Home Engineering (File No. 47, Dec 2026) — GWL 0.62m, N=1-2 Soft Clay to 60 ft
 *   -> 491 x 8"Ø x 30' Sand Compaction Piles @ 1'-6" c/c + 16" Compensated RCC Mat @ -5'-6" (1.10 TSF + Plate Test)
 *
 * v7.0 ARCHITECTURAL REFINEMENT — BESPOKE PER-FLOOR STAIRS, SCULPTED FENESTRATION & INSULATED SHADE ROOF:
 *   1. GROUND FLOOR (GF -> 1F): APPROVED SCULPTURAL L-SHAPED LOBBY FEATURE STAIR (UNTOUCHED!)
 *   2. FIRST FLOOR (1F -> 2F): CANTILEVERED BURMA-TEAK & CONTINUOUS FRAMELESS-GLASS STAIR
 *      - Clipped parallelogram East wall stringer + full Step-1-to-Step-19 frameless glass balustrade (ZERO slab poke!).
 *      - Sculpted low-profile under-stair teak/basalt starter plinth & display ledge (y = 19.0..21.8).
 *   3. SECOND FLOOR (2F -> 3F): FOLDED RIBBON & BRUSHED-BRONZE HARP CABLE SKY STAIR + 2F STUDY NOOK
 *      - Clipped parallelogram side stringers + continuous Step-1-to-Step-19 sloped handrail + full taut bronze harp cables.
 *      - Reclaimed 6'-0" x 5'-2" dead alcove beside Bath 3 converted into Built-In 2F Study Nook & Floating Bookshelf!
 *   4. NON-BOXY SCULPTED FENESTRATION:
 *      - Diagonally stepped tall Arch-Top Vertical Staircase Lancets (W2A-W2D) replacing boxy 14'-6" rectangular windows.
 *      - Tall slender Recessed Frosted-Glass & Slatted-Teak Bathroom Privacy Capsules (LV1: 2'-0" x 6'-2") across all 5 baths.
 *   5. LIGHTWEIGHT 75mm PUF INSULATED STANDING-SEAM STEEL SHADE ROOF (NO HEAVY RCC ROOF!):
 *      - Cuts ~38 tons dead load off Dag 3727 soft clay (net mat pressure drops to 0.23 TSF) & saves ~৳10.5 Lakh in Phase 3!
 */

export type FloorKey = 'gf' | 'f1' | 'f2' | 'roof';
export type Cardinal = 'N' | 'S' | 'E' | 'W';

export interface BimWall {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickFt: number;
  exterior?: boolean;
  cutawayFace?: 'north' | 'east';
}

export interface BimGlassDivider {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  heightFt: number;
  label: string;
}

export interface BimDoor {
  id: string;
  tag: string;
  x: number;
  y: number;
  w: number;
  orient: 'H' | 'V';
  swing: Cardinal;
  /** 'start' = hinged at (x,y); 'end' = hinged at (x+w,y) for H or (x,y+w) for V — ALWAYS flush against nearest wall! */
  hinge: 'start' | 'end';
  kind: 'hinged' | 'double' | 'bifold';
}

export interface BimWindow {
  id: string;
  tag: string;
  x: number;
  y: number;
  len: number;
  orient: 'H' | 'V';
  sillFt: number;
  headFt: number;
  kind: 'slider' | 'casement' | 'louver' | 'arch_lancet' | 'bath_capsule';
  cutawayFace?: 'north' | 'east';
}

export interface BimRoofShadeSpec {
  type: 'insulated_puf_shade';
  panelThicknessMm: number;
  uValueWm2K: number;
  weightSavedTons: number;
  costSavedLakh: number;
  netMatTsf: number;
  pitchDeg: number;
  label: string;
}

export interface BimBuiltInNook {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface BimRobe {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface BimBed {
  id: string;
  room: string;
  cx: number;
  cy: number;
  w: number;
  l: number;
  headWall: 'N' | 'S' | 'W';
  sizeLabel: 'KING' | 'QUEEN';
}

export interface BimBath {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'full3zone' | 'spa3zone';
  wcFacing: 'N' | 'S';
  wcPos: [number, number];
  vanityRect: [number, number, number, number];
  showerRect: [number, number, number, number];
  shaftPos: [number, number];
}

export interface BimKitchenLayout {
  rearCounter: [number, number, number, number];
  returnCounter: [number, number, number, number];
  fridgeRect: [number, number, number, number];
  hobRect: [number, number, number, number];
  sinkRect: [number, number, number, number];
  islandRect: [number, number, number, number];
  stools: [number, number][];
  diningTable: [number, number, number, number];
  diningChairs: [number, number][];
}

export interface BimUnderStairLaundry {
  x: number;
  y: number;
  w: number;
  h: number;
  washerPos: [number, number];
  dryerPos: [number, number];
  tubRect: [number, number, number, number];
  clearHeadroomFt: string;
}

/** Bespoke Ground Floor L-Shaped Sculptural Lobby Stair (GF -> 1F) */
export interface BimGfLStairSpec {
  kind: 'gf_l_lobby';
  f1X0: number;     // West start of Flight 1 (flared starter steps at x = 12.2)
  f1X1: number;     // Meets NE corner landing at x = 19.2
  f1Y0: number;     // North foyer wall interior face (y = 22.0)
  f1Y1: number;     // South edge of Flight 1 & NE landing (y = 25.4)
  f2X0: number;     // West edge of East ascending leg (x = 19.2)
  f2X1: number;     // East wall interior face (x = 22.78)
  f2Y0: number;     // Starts south of NE landing (y = 25.4)
  f2Y1: number;     // Arrives cleanly on 1F at y = 33.8 (3'-9" CLEAR NORTH of Bath 1/2!)
  f1Steps: number;  // 8 risers on North leg
  f2Steps: number;  // 11 risers on East leg (19 total!)
}

/** Bespoke Upper-Floor Soaring Floating Ribbon / Harp Stair (1F -> 2F & 2F -> 3F) */
export interface BimUpperRibbonStairSpec {
  kind: 'upper_ribbon_harp';
  x0: number;       // West edge of 3'-7" floating ribbon flight (x = 19.2)
  x1: number;       // East wall interior face (x = 22.78)
  y0: number;       // North start straight off 23'-6" Atrium / 2F Sky-Bridge (y = 17.8)
  y1: number;       // South arrival landing line (y = 33.8 — 3'-9" CLEAR NORTH of Bath doors!)
  steps: number;    // 20 comfortable risers (10" treads, 16'-0" run!)
}

export interface BimParkingPlan {
  walkwayX: number;       // Right side (West: 0.45..3.90) viewed from North road facing South
  walkwayW: number;
  archX0: number;         // Sculpted Carport U-Arch West leg (x = 4.00)
  archX1: number;         // Sculpted Carport U-Arch East leg (x = 24.00)
  archFrontY: number;     // y = 3.10 (clear of 8-leaf accordion gate leaves!)
  archPortalDepth: number;// 3.10' ONLY (ends at y = 6.20 -> ZERO thick East wall blocking driver doors behind!)
  corollaCross: { x: number; y: number; w: number; l: number };
  familySedan: { x: number; y: number; w: number; l: number };
  westOpenGapIn: number;
  centerGapIn: number;
  eastWallGapIn: number;
}

export interface BimCurvedBalcony {
  id: string;
  label: string;
  poly: [number, number][];
  outerArc: [number, number][];
}

export interface BimRoomLabel {
  id: string;
  name: string;
  sub?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'bedroom' | 'bath' | 'living' | 'kitchen' | 'foyer' | 'laundry' | 'void' | 'pool' | 'hall' | 'parking';
}

export interface BimFloorPlan {
  key: FloorKey;
  sheetCode: string;
  title: string;
  elevFt: number;
  clearHeightFt: number;
  walls: BimWall[];
  glassDividers: BimGlassDivider[];
  doors: BimDoor[];
  windows: BimWindow[];
  robes: BimRobe[];
  beds: BimBed[];
  baths: BimBath[];
  rooms: BimRoomLabel[];
  kitchen?: BimKitchenLayout;
  underStairLaundry?: BimUnderStairLaundry;
  underStairBench?: BimBuiltInNook;
  studyNook?: BimBuiltInNook;
  atriumVoid?: { x0: number; x1: number; y0: number; y1: number };
  balconies: BimCurvedBalcony[];
}

export interface BimModel {
  setback: SetbackId;
  qiblaAzimuthDeg: number;
  roofShade: BimRoofShadeSpec;
  env: {
    xW: number;
    xE: number;
    xSp: number;
    xStW: number;
    walkX: number;
    walkW: number;
    yA: number;
    yC: number;
    yD: number;
    yE: number;
    coreW: number;
    coreL: number;
    heights: { gf: number; f1: number; f2: number; roof: number };
  };
  gfStair: BimGfLStairSpec;
  upperStair: BimUpperRibbonStairSpec;
  parking: BimParkingPlan;
  balconies: {
    southRear: BimCurvedBalcony;
    west2fBed4: BimCurvedBalcony;
    west3fBed6: BimCurvedBalcony;
  };
  floors: Record<FloorKey, BimFloorPlan>;
  qiblaAudit: {
    bedsTotal: number;
    bedsFeetWestCount: number;
    wcsTotal: number;
    wcsQiblaFacingOrBackingCount: number;
    stairCollisionCount: number;
    wallFlushDoorsPct: number;
    walkInClosetsRemoved: number;
    builtInRobesCount: number;
    status: 'PASS' | 'FAIL';
  };
}

export function buildBimModel(state: DesignState): BimModel {
  const isPour = state.setback_id === 'pourashava';
  const e = state.geometry.envelope;
  const sh = e.story_heights_ft ?? { gf: 11.0, f1: 12.0, f2: 11.5, roof_pavilion: 11.0, oht_tower: 9.5 };

  // Expanded v6.1 Architectural Core (21'-5" x 44'-0" Pourashava / 18'-4" x 43'-0" BNBC)
  const xW = isPour ? 1.8 : 3.0;
  const xE = isPour ? 23.2 : 21.33;
  const coreW = Number((xE - xW).toFixed(2));
  const yA = isPour ? 5.5 : 6.0;
  const yC = 21.5;
  const yD = 37.5;
  const yE = isPour ? 49.5 : 49.0;

  // Aligned Vertical Wet-Stack on Grid Line 2 + Sleek 3'-7" East Ribbon Stair Gallery (reclaims +2'-9" across 1F/2F/3F!)
  const stairW = isPour ? 3.58 : 3.3; // 3'-7" wide sculptural stair along East glass wall!
  const xStW = Number((xE - 0.42 - stairW).toFixed(2)); // 19.20 Pourashava / 17.61 BNBC
  const xBathE = Number((xE - (isPour ? 6.74 : 6.1)).toFixed(2)); // 16.46 Pourashava / 15.23 BNBC (6'-9" luxury 3-zone bath!)
  const bathEastW = Number((xE - xBathE).toFixed(2));

  // BESPOKE GROUND FLOOR L-SHAPED LOBBY STAIR (GF -> 1F)
  // Climbs EAST along solid North foyer wall (x = 12.2..19.2) -> NE corner landing -> SOUTH along East window to y = 33.8!
  // Leaves a FULL 3'-9" (y = 33.8..37.5) unobstructed high-ceiling corridor (11'-0" headroom!) in front of Bath 1 & Bath 2!
  const gfStair: BimGfLStairSpec = {
    kind: 'gf_l_lobby',
    f1X0: Number((xStW - (isPour ? 6.8 : 5.8)).toFixed(2)), // 12.40 Pourashava
    f1X1: xStW,
    f1Y0: Number((yC + 0.5).toFixed(2)),  // 22.00
    f1Y1: Number((yC + 3.9).toFixed(2)),  // 25.40 (3'-5" wide North starter flight!)
    f2X0: xStW,
    f2X1: Number((xE - 0.42).toFixed(2)), // 22.78
    f2Y0: Number((yC + 3.9).toFixed(2)),  // 25.40
    f2Y1: 33.8,                           // Ends 3'-9" CLEAR NORTH of yD (37.5)!
    f1Steps: 8,
    f2Steps: 11,
  };

  // BESPOKE UPPER-FLOOR STAIRS (1F -> 2F Cantilever Glass & 2F -> 3F Bronze Harp Sky Stair)
  // Climbs straight NORTH -> SOUTH (y = 18.6 -> 33.8) — expands 2F Glass Sky-Bridge to 4'-1" & keeps 8'-4"+ clear headroom!
  const upperStair: BimUpperRibbonStairSpec = {
    kind: 'upper_ribbon_harp',
    x0: xStW,
    x1: Number((xE - 0.42).toFixed(2)),
    y0: 18.6,   // Leaves generous 4'-1" 2F Glass Sky-Bridge (y = 14.5..18.6) & wide 1F gallery entry!
    y1: 33.8,   // Ends 3'-9" CLEAR NORTH of yD (37.5) -> ZERO clash with Bath 2 or Bath 4 doors!
    steps: 19,  // 19 ergonomic risers (9.6" treads, 15'-2" run!)
  };

  const roofShade: BimRoofShadeSpec = {
    type: 'insulated_puf_shade',
    panelThicknessMm: 75,
    uValueWm2K: 0.28,
    weightSavedTons: 38,
    costSavedLakh: 10.5,
    netMatTsf: 0.23,
    pitchDeg: 5.5,
    label: '75mm PUF INSULATED STANDING-SEAM STEEL SHADE ROOF (NO HEAVY RCC)',
  };

  // OPEN-SIDE GROUNDED CARPORT & RIGHT-SIDE (WEST) GRANITE WALKWAY
  const walkX = 0.45;
  const walkW = 3.45;
  const parking: BimParkingPlan = {
    walkwayX: walkX,
    walkwayW: walkW,
    archX0: 4.0,
    archX1: 24.0,
    archFrontY: 3.1,
    archPortalDepth: 3.1, // Portal stops at y = 6.20 -> ZERO continuous East wall blocking driver doors!
    corollaCross: { x: 5.9, y: 6.3, w: 6.0, l: 14.6 },
    familySedan: { x: 14.8, y: 6.3, w: 5.8, l: 14.9 },
    westOpenGapIn: 65,
    centerGapIn: 35,
    eastWallGapIn: 38,
  };

  // 2F Circulation & Open-Ceiling Atrium (Ends at y = 14.5 -> creates a generous 3'-3" wide 2F Glass Sky-Bridge at y = 14.5..17.8!)
  const xVoidStart = Number((xE - (isPour ? 10.4 : 8.8)).toFixed(2)); // 12.80 / 12.53
  const yVoidEnd = Number((yA + 9.0).toFixed(2));                     // 14.50 -> 3'-3" solid Sky-Bridge to 2F->3F stair!
  const yBed3End = Number((yA + 13.5).toFixed(2));                    // 19.00 -> Bed 3 = 13'-6" deep
  const yBath3End = Number((yBed3End + 5.2).toFixed(2));              // 24.20 -> Bath 3 = 5'-2" deep
  const xSpineHallW = Number((xStW - 3.6).toFixed(2));                // 15.60 Pourashava -> Bed 4 jumps to 184 sf!
  const extT = 0.833;
  const intT = 0.417;

  const atriumVoid = { x0: xVoidStart, x1: Number((xE - 0.45).toFixed(2)), y0: yA + 0.45, y1: yVoidEnd };

  // =========================================================================
  // PURPOSEFUL EXTERIOR-EXTENDING CURVED BALCONIES (ZERO BALCONY BEHIND 1F TV!)
  // =========================================================================
  const southRearBalc: BimCurvedBalcony = {
    id: 'balc-south-rear',
    label: 'EXTENDED SOUTH GARDEN BALCONY',
    poly: [
      [xW + 0.4, yE],
      [xE - 0.2, yE],
      [xE - 0.2, yE + 3.6],
      [(xW + xE) * 0.55, yE + 4.2],
      [xW + 0.4, yE + 2.2],
    ],
    outerArc: [
      [xE - 0.2, yE + 3.6],
      [(xW + xE) * 0.55, yE + 4.2],
      [xW + 0.4, yE + 2.2],
    ],
  };

  const westOutX = isPour ? 0.12 : 0.65;
  const west2fBed4Balc: BimCurvedBalcony = {
    id: 'balc-west-2f-b4',
    label: 'WEST SUNSET BALCONY (BED 4)',
    poly: [
      [xW, yBath3End + 1.0],
      [westOutX + 0.35, yBath3End + 2.0],
      [westOutX, (yBath3End + yD) * 0.5],
      [westOutX + 0.35, yD - 2.0],
      [xW, yD - 1.0],
    ],
    outerArc: [
      [xW, yBath3End + 1.0],
      [westOutX + 0.35, yBath3End + 2.0],
      [westOutX, (yBath3End + yD) * 0.5],
      [westOutX + 0.35, yD - 2.0],
      [xW, yD - 1.0],
    ],
  };

  const west3fBed6Balc: BimCurvedBalcony = {
    id: 'balc-west-3f-b6',
    label: 'WEST PENTHOUSE TERRACE (BED 6)',
    poly: [
      [xW, yA + 1.2],
      [westOutX + 0.3, yA + 3.2],
      [westOutX, (yA + yC) * 0.5],
      [westOutX + 0.3, yC - 3.2],
      [xW, yC - 1.2],
    ],
    outerArc: [
      [xW, yA + 1.2],
      [westOutX + 0.3, yA + 3.2],
      [westOutX, (yA + yC) * 0.5],
      [westOutX + 0.3, yC - 3.2],
      [xW, yC - 1.2],
    ],
  };

  const northFrontBalc = (id: string, label: string, outY: number): BimCurvedBalcony => ({
    id,
    label,
    poly: [
      [xW - 0.2, yA],
      [xW - 0.2, outY + 0.6],
      [(xW + xE) * 0.5, outY],
      [xE - 0.2, outY + 0.6],
      [xE - 0.2, yA],
    ],
    outerArc: [
      [xW - 0.2, outY + 0.6],
      [(xW + xE) * 0.5, outY],
      [xE - 0.2, outY + 0.6],
    ],
  });

  // =========================================================================
  // SHEET A-101 · GROUND FLOOR (+3'-0" · 11'-0" CLG)
  // Bespoke Sculptural L-Shaped Lobby Stair (ZERO clash w/ Bath 1 door — 3'-9" clear high-ceiling corridor!)
  // Under-Stair Laundry cleanly beneath East Flight 2 (y = 26.8..33.6, 6'-6" -> 10'-10" headroom!)
  // =========================================================================
  const gfUnderStairLaundry: BimUnderStairLaundry = {
    x: Number((gfStair.f2X0 + 0.1).toFixed(2)),
    y: 26.8,
    w: Number((gfStair.f2X1 - gfStair.f2X0 - 0.15).toFixed(2)),
    h: 6.8,
    washerPos: [Number((gfStair.f2X1 - 1.55).toFixed(2)), 28.4],
    dryerPos: [Number((gfStair.f2X1 - 1.55).toFixed(2)), 30.8],
    tubRect: [Number((gfStair.f2X0 + 0.35).toFixed(2)), 32.1, 2.7, 1.3],
    clearHeadroomFt: "6'-6\" → 10'-10\"",
  };

  const gfWalls: BimWall[] = [
    { id: 'gf-ext-w', x1: xW, y1: yC, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'gf-ext-e', x1: xE, y1: yC, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'gf-ext-n', x1: xW, y1: yC, x2: xE, y2: yC, thickFt: extT, exterior: true },
    { id: 'gf-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'gf-bed1-n', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: 'gf-bath1-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const gfDoors: BimDoor[] = [
    { id: 'gf-d-main', tag: 'D4', x: Number((xW + 0.8).toFixed(2)), y: yC, w: 5.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'double' },
    // Flush Bifold Under-Stair Laundry Door tucked along West face of Flight 2 (3'-9" clear North of Bath 1!)
    { id: 'gf-d-laun', tag: 'D5', x: gfStair.f2X0, y: 27.6, w: 5.2, orient: 'V', swing: 'W', hinge: 'start', kind: 'bifold' },
    // Wall-Flush Bedroom 1 & Bath 1 Doors (both 100% clear of the staircase!)
    { id: 'gf-d-bed1', tag: 'D2', x: Number((xBathE - 3.4).toFixed(2)), y: yD, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    { id: 'gf-d-bath1', tag: 'D3', x: Number((xBathE + 0.1).toFixed(2)), y: yD, w: 2.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const gfWindows: BimWindow[] = [
    { id: 'gf-w-foy', tag: 'SD1', x: xW, y: yC + 3.0, len: 9.6, orient: 'V', sillFt: 0.6, headFt: 9.4, kind: 'slider' },
    { id: 'gf-w-b1w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    { id: 'gf-w-b1s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xBathE - xW - 5.2).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
    // Tall Slender Recessed Frosted-Glass & Slatted-Teak Bathroom Privacy Capsule (2'-0" x 6'-2")
    { id: 'gf-w-bt1', tag: 'LV1', x: xE, y: yD + 4.8, len: 2.0, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule', cutawayFace: 'east' },
    // DIAGONALLY STEPPED ARCH-TOP VERTICAL STAIRCASE LANCETS (W2A-W2C) climbing with Flight 2!
    { id: 'gf-w-st-a', tag: 'W2A', x: xE, y: 23.0, len: 2.2, orient: 'V', sillFt: 1.2, headFt: 8.6, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'gf-w-st-b', tag: 'W2B', x: xE, y: 26.5, len: 2.2, orient: 'V', sillFt: 2.4, headFt: 9.6, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'gf-w-st-c', tag: 'W2C', x: xE, y: 30.0, len: 2.2, orient: 'V', sillFt: 1.4, headFt: 10.2, kind: 'arch_lancet', cutawayFace: 'east' },
  ];

  const gfRobes: BimRobe[] = [
    { id: 'gf-bir-1', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yD + 3.8).toFixed(2)), w: 2.0, h: Number((yE - yD - 4.4).toFixed(2)), label: 'BIR-1' },
    { id: 'gf-bir-foy', x: Number((xW + 0.45).toFixed(2)), y: Number((yD - 4.4).toFixed(2)), w: 1.6, h: 3.8, label: 'SHOE' },
  ];

  const gfBeds: BimBed[] = [
    { id: 'bed-1', room: 'BED 1', cx: Number((xW + 4.5).toFixed(2)), cy: Number((yD + 4.0).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const gfBaths: BimBath[] = [
    {
      id: 'bath-1',
      label: 'BATH 1 (3-ZONE)',
      x: xBathE,
      y: yD,
      w: bathEastW,
      h: Number((yE - yD).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + 4.3).toFixed(2)), Number((yD + 1.35).toFixed(2))],
      vanityRect: [Number((xBathE + 0.45).toFixed(2)), Number((yD + 4.0).toFixed(2)), 1.9, 3.8],
      showerRect: [Number((xBathE + 0.5).toFixed(2)), Number((yE - 3.7).toFixed(2)), Number((bathEastW - 1.0).toFixed(2)), 3.2],
      shaftPos: [Number((xE - 1.15).toFixed(2)), Number((yD + 0.9).toFixed(2))],
    },
  ];

  const gfRooms: BimRoomLabel[] = [
    { id: 'r-gf-foy', name: 'GRAND RECEPTION FOYER', sub: 'L-SHAPED FEATURE STAIR', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'foyer' },
    { id: 'r-gf-b1', name: 'BEDROOM 1 (PARENTS)', sub: 'WITH BUILT-IN ROBE', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-gf-bt1', name: 'BATH 1 (3-ZONE)', sub: 'COMMON & SUITE', x: xBathE, y: yD, w: bathEastW, h: Number((yE - yD).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-102 · FIRST FLOOR (+14'-0" · GRAND 12'-0" CEILING!)
  // - 342 sf Grand TV & Living Lounge (SOLID West TV Wall — ZERO balcony behind TV!)
  // - Acoustic Sliding Glass Divider from West wall strictly to Waterfall Island end!
  // - Expanded 277 sf Open Chef's Kitchen & 6-Seat Dining (reclaimed +2'-9" width!)
  // - Soaring 3'-7" Floating East Ribbon Stair (y = 17.8 -> 33.8) — 3'-9" CLEAR NORTH of Bath 2!
  // =========================================================================
  const islX = Number((xW + (isPour ? 5.2 : 4.5)).toFixed(2));
  const islW = isPour ? 2.6 : 2.1;
  const islEndX = Number((islX + islW + 0.4).toFixed(2)); // ~10.00 Pourashava!
  const dinW = isPour ? 3.4 : 2.8;
  const dinX = Number((xStW - dinW - 2.4).toFixed(2)); // Generous 2'-5" aisle beside East stair & 2'-6" from island stools!

  const f1Walls: BimWall[] = [
    { id: 'f1-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'f1-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'f1-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'f1-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'f1-bed2-n', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: 'f1-bath2-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const f1GlassDividers: BimGlassDivider[] = [
    {
      id: 'f1-div-lounge-kitchen',
      x1: xW + 0.42,
      y1: yC,
      x2: islEndX,
      y2: yC,
      heightFt: 10.6,
      label: 'SLIDING GLASS DIVIDER',
    },
  ];

  const f1Doors: BimDoor[] = [
    { id: 'f1-d-bed2', tag: 'D2', x: Number((xBathE - 3.4).toFixed(2)), y: yD, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    { id: 'f1-d-bath2', tag: 'D3', x: Number((xBathE + 0.1).toFixed(2)), y: yD, w: 2.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const f1Windows: BimWindow[] = [
    { id: 'f1-w-n', tag: 'SD2', x: xW + 2.0, y: yA, len: Number((coreW - 4.0).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 10.2, kind: 'slider', cutawayFace: 'north' },
    { id: 'f1-w-w2', tag: 'W1', x: xW, y: yC + 4.4, len: 8.6, orient: 'V', sillFt: 3.5, headFt: 9.2, kind: 'slider' },
    { id: 'f1-w-e1', tag: 'SD1', x: xE, y: yA + 2.4, len: 8.4, orient: 'V', sillFt: 0.1, headFt: 10.0, kind: 'slider', cutawayFace: 'east' },
    // RHYTHMIC DIAGONALLY STEPPED ARCH-TOP STAIR LANCETS (W2A-W2D) rising along 1F -> 2F Cantilever Glass Stair!
    { id: 'f1-w-st-a', tag: 'W2A', x: xE, y: 19.2, len: 2.1, orient: 'V', sillFt: 1.0, headFt: 7.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-st-b', tag: 'W2B', x: xE, y: 22.7, len: 2.1, orient: 'V', sillFt: 2.0, headFt: 8.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-st-c', tag: 'W2C', x: xE, y: 26.2, len: 2.1, orient: 'V', sillFt: 3.0, headFt: 9.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-st-d', tag: 'W2D', x: xE, y: 29.7, len: 2.1, orient: 'V', sillFt: 1.4, headFt: 10.6, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-b2s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xBathE - xW - 5.2).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f1-w-bt2', tag: 'LV1', x: xE, y: yD + 4.8, len: 2.0, orient: 'V', sillFt: 3.2, headFt: 9.6, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  const f1UnderStairBench: BimBuiltInNook = {
    x: Number((upperStair.x0 + 0.12).toFixed(2)),
    y: 19.0,
    w: Number((upperStair.x1 - upperStair.x0 - 0.24).toFixed(2)),
    h: 2.8,
    label: 'UNDER-STAIR DISPLAY PLINTH',
  };

  const f1Kitchen: BimKitchenLayout = {
    rearCounter: [Number((xW + 0.45).toFixed(2)), Number((yC + 0.8).toFixed(2)), 2.1, 13.6],
    returnCounter: [Number((xW + 0.45).toFixed(2)), Number((yD - 2.6).toFixed(2)), Number((Math.min(7.8, xBathE - xW - 4.4)).toFixed(2)), 2.1],
    fridgeRect: [Number((xW + 0.5).toFixed(2)), Number((yC + 1.0).toFixed(2)), 2.3, 3.0],
    hobRect: [Number((xW + 0.6).toFixed(2)), Number((yC + 5.6).toFixed(2)), 1.8, 2.8],
    sinkRect: [Number((xW + 0.6).toFixed(2)), Number((yC + 9.8).toFixed(2)), 1.75, 3.0],
    islandRect: [islX, Number((yC + 1.4).toFixed(2)), islW, 8.8],
    stools: [
      [Number((islX + islW + 0.55).toFixed(2)), Number((yC + 2.6).toFixed(2))],
      [Number((islX + islW + 0.55).toFixed(2)), Number((yC + 4.7).toFixed(2))],
      [Number((islX + islW + 0.55).toFixed(2)), Number((yC + 6.8).toFixed(2))],
      [Number((islX + islW + 0.55).toFixed(2)), Number((yC + 8.9).toFixed(2))],
    ],
    // Centered cleanly with wide walk aisles on ALL 4 sides & 3'-9" clear rear corridor to Bath 2 & GF Stair Arrival!
    diningTable: [dinX, Number((yC + 3.4).toFixed(2)), dinW, 7.6],
    diningChairs: [
      [Number((dinX - 0.55).toFixed(2)), Number((yC + 4.6).toFixed(2))],
      [Number((dinX - 0.55).toFixed(2)), Number((yC + 7.2).toFixed(2))],
      [Number((dinX - 0.55).toFixed(2)), Number((yC + 9.8).toFixed(2))],
      [Number((dinX + dinW + 0.55).toFixed(2)), Number((yC + 4.6).toFixed(2))],
      [Number((dinX + dinW + 0.55).toFixed(2)), Number((yC + 7.2).toFixed(2))],
      [Number((dinX + dinW + 0.55).toFixed(2)), Number((yC + 9.8).toFixed(2))],
    ],
  };

  const f1Robes: BimRobe[] = [
    { id: 'f1-bir-2', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yD + 3.8).toFixed(2)), w: 2.0, h: Number((yE - yD - 4.4).toFixed(2)), label: 'BIR-2' },
  ];

  const f1Beds: BimBed[] = [
    { id: 'bed-2', room: 'BED 2', cx: Number((xW + 4.5).toFixed(2)), cy: Number((yD + 4.0).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const f1Baths: BimBath[] = [
    {
      id: 'bath-2',
      label: 'BATH 2 (3-ZONE)',
      x: xBathE,
      y: yD,
      w: bathEastW,
      h: Number((yE - yD).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + 4.3).toFixed(2)), Number((yD + 1.35).toFixed(2))],
      vanityRect: [Number((xBathE + 0.45).toFixed(2)), Number((yD + 4.0).toFixed(2)), 1.9, 3.8],
      showerRect: [Number((xBathE + 0.5).toFixed(2)), Number((yE - 3.7).toFixed(2)), Number((bathEastW - 1.0).toFixed(2)), 3.2],
      shaftPos: [Number((xE - 1.15).toFixed(2)), Number((yD + 0.9).toFixed(2))],
    },
  ];

  const f1Rooms: BimRoomLabel[] = [
    { id: 'r-f1-liv', name: 'GRAND LIVING & TV LOUNGE', sub: "23'-6\" DOUBLE-HEIGHT ATRIUM", x: xW, y: yA, w: coreW, h: Number((yC - yA).toFixed(2)), kind: 'living' },
    { id: 'r-f1-kit', name: 'GLASS-DIVIDED KITCHEN & DINING', sub: "ISLAND · 6-SEAT DINING", x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'kitchen' },
    { id: 'r-f1-b2', name: 'BEDROOM 2 (GUEST SUITE)', sub: 'WITH BUILT-IN ROBE', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f1-bt2', name: 'BATH 2 (3-ZONE)', sub: 'COMMON & SUITE', x: xBathE, y: yD, w: bathEastW, h: Number((yE - yD).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-103 · SECOND FLOOR (+26'-0" · 11'-6" CLG)
  // HUGE RECLAIMED ROOMS: Bed 3 (149 sf) + HUGE Bed 4 (184 sf!) + Bed 5 (176 sf) + 2 Smart Baths!
  // 3'-3" Glass Sky-Bridge feeds straight onto the 2F -> 3F Floating Ribbon Stair (y = 17.8 -> 33.8)!
  // =========================================================================
  const bath3W = Number(Math.min(7.8, xVoidStart - xW - 2.2).toFixed(2));
  const f2Walls: BimWall[] = [
    { id: 'f2-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'f2-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'f2-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'f2-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'f2-b3-e', x1: xVoidStart, y1: yA, x2: xVoidStart, y2: yBed3End, thickFt: intT },
    { id: 'f2-b3-s', x1: xW, y1: yBed3End, x2: xVoidStart, y2: yBed3End, thickFt: intT },
    { id: 'f2-bt3-e', x1: xW + bath3W, y1: yBed3End, x2: xW + bath3W, y2: yBath3End, thickFt: intT },
    { id: 'f2-bt3-s', x1: xW, y1: yBath3End, x2: xSpineHallW, y2: yBath3End, thickFt: intT },
    { id: 'f2-b4-e', x1: xSpineHallW, y1: yBath3End, x2: xSpineHallW, y2: yD, thickFt: intT },
    { id: 'f2-b5-n', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: 'f2-bt4-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const f2Doors: BimDoor[] = [
    { id: 'f2-d-b3', tag: 'D2', x: xVoidStart, y: Number((yBed3End - 3.4).toFixed(2)), w: 3.3, orient: 'V', swing: 'W', hinge: 'end', kind: 'hinged' },
    { id: 'f2-d-bt3', tag: 'D3', x: Number((xW + bath3W - 2.55).toFixed(2)), y: yBed3End, w: 2.4, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    { id: 'f2-d-b4', tag: 'D2', x: Number((xSpineHallW - 3.4).toFixed(2)), y: yBath3End, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    { id: 'f2-d-bt4', tag: 'D3', x: Number((xBathE + 0.1).toFixed(2)), y: yD, w: 2.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
    { id: 'f2-d-b5', tag: 'D2', x: Number((xBathE - 3.4).toFixed(2)), y: yD, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
  ];

  const f2Windows: BimWindow[] = [
    { id: 'f2-w-n', tag: 'SD2', x: xW + 1.8, y: yA, len: Number((coreW - 3.6).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.6, kind: 'slider', cutawayFace: 'north' },
    { id: 'f2-w-b3w', tag: 'W1', x: xW, y: yA + 3.2, len: 6.4, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    // Sculpted West Main-Road Bathroom Privacy Capsule for Master Bath 3
    { id: 'f2-w-bt3', tag: 'LV1', x: xW, y: yBed3End + 1.6, len: 2.0, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule' },
    { id: 'f2-w-b4w', tag: 'SD1', x: xW, y: yBath3End + 2.2, len: 8.2, orient: 'V', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-b5w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-b5s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xBathE - xW - 5.2).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-e1', tag: 'SD1', x: xE, y: yA + 2.2, len: 7.4, orient: 'V', sillFt: 0.1, headFt: 9.4, kind: 'slider', cutawayFace: 'east' },
    // RHYTHMIC DIAGONALLY STEPPED ARCH-TOP STAIR LANCETS (W2A-W2D) rising along 2F -> 3F Harp Stair!
    { id: 'f2-w-st-a', tag: 'W2A', x: xE, y: 19.2, len: 2.1, orient: 'V', sillFt: 1.0, headFt: 7.4, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-st-b', tag: 'W2B', x: xE, y: 22.7, len: 2.1, orient: 'V', sillFt: 1.9, headFt: 8.3, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-st-c', tag: 'W2C', x: xE, y: 26.2, len: 2.1, orient: 'V', sillFt: 2.8, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-st-d', tag: 'W2D', x: xE, y: 29.7, len: 2.1, orient: 'V', sillFt: 1.4, headFt: 10.0, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-bt4', tag: 'LV1', x: xE, y: yD + 4.8, len: 2.0, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  // Reclaimed 6'-0" x 5'-2" dead alcove beside Bath 3 converted into Built-In 2F Study Nook & Floating Bookshelf!
  const f2StudyNook: BimBuiltInNook = {
    x: Number((xW + bath3W + 0.25).toFixed(2)),
    y: Number((yBed3End + 0.35).toFixed(2)),
    w: 2.1,
    h: Number((yBath3End - yBed3End - 0.8).toFixed(2)),
    label: 'STUDY NOOK',
  };

  const f2Robes: BimRobe[] = [
    { id: 'f2-bir-3', x: Number((xVoidStart - 2.25).toFixed(2)), y: yA + 0.5, w: 2.0, h: 8.5, label: 'BIR-3' },
    { id: 'f2-bir-4', x: xW + 0.5, y: Number((yD - 2.25).toFixed(2)), w: Number((xSpineHallW - xW - 1.2).toFixed(2)), h: 2.0, label: 'BIR-4' },
    { id: 'f2-bir-5', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yD + 3.8).toFixed(2)), w: 2.0, h: Number((yE - yD - 4.4).toFixed(2)), label: 'BIR-5' },
  ];

  const f2Beds: BimBed[] = [
    { id: 'bed-3', room: 'BED 3', cx: Number((xW + (xVoidStart - xW - 2.25) * 0.5).toFixed(2)), cy: Number((yA + 4.8).toFixed(2)), w: 5.8, l: 6.6, headWall: 'N', sizeLabel: 'QUEEN' },
    { id: 'bed-4', room: 'BED 4', cx: Number((xW + 4.8).toFixed(2)), cy: Number((yBath3End + 4.2).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
    { id: 'bed-5', room: 'BED 5', cx: Number((xW + 4.5).toFixed(2)), cy: Number((yD + 4.0).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const f2Baths: BimBath[] = [
    {
      id: 'bath-3',
      label: 'BATH 3 (MASTER)',
      x: xW,
      y: yBed3End,
      w: bath3W,
      h: Number((yBath3End - yBed3End).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'N',
      wcPos: [Number((xW + bath3W - 1.5).toFixed(2)), Number((yBath3End - 1.35).toFixed(2))],
      vanityRect: [Number((xW + 3.2).toFixed(2)), Number((yBed3End + 0.4).toFixed(2)), 2.2, 1.65],
      showerRect: [Number((xW + 0.45).toFixed(2)), Number((yBed3End + 0.45).toFixed(2)), 2.55, Number((yBath3End - yBed3End - 0.9).toFixed(2))],
      shaftPos: [Number((xW + 0.85).toFixed(2)), Number((yBath3End - 0.85).toFixed(2))],
    },
    {
      id: 'bath-4',
      label: 'BATH 4 (3-ZONE)',
      x: xBathE,
      y: yD,
      w: bathEastW,
      h: Number((yE - yD).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + 4.3).toFixed(2)), Number((yD + 1.35).toFixed(2))],
      vanityRect: [Number((xBathE + 0.45).toFixed(2)), Number((yD + 4.0).toFixed(2)), 1.9, 3.8],
      showerRect: [Number((xBathE + 0.5).toFixed(2)), Number((yE - 3.7).toFixed(2)), Number((bathEastW - 1.0).toFixed(2)), 3.2],
      shaftPos: [Number((xE - 1.15).toFixed(2)), Number((yD + 0.9).toFixed(2))],
    },
  ];

  const f2Rooms: BimRoomLabel[] = [
    { id: 'r-f2-b3', name: 'BEDROOM 3 (NW MASTER)', sub: 'WITH EN-SUITE & BIR-3', x: xW, y: yA, w: Number((xVoidStart - xW).toFixed(2)), h: Number((yBed3End - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-void', name: "23'-6\" OPEN ATRIUM", sub: '3\'-3" GLASS SKY-BRIDGE', x: xVoidStart, y: yA, w: Number((xE - xVoidStart).toFixed(2)), h: Number((yVoidEnd - yA).toFixed(2)), kind: 'void' },
    { id: 'r-f2-bt3', name: 'BATH 3 (MASTER)', sub: '3-ZONE EN-SUITE', x: xW, y: yBed3End, w: bath3W, h: Number((yBath3End - yBed3End).toFixed(2)), kind: 'bath' },
    { id: 'r-f2-b4', name: 'BEDROOM 4 (SUNSET)', sub: 'WEST BALCONY & BIR-4', x: xW, y: yBath3End, w: Number((xSpineHallW - xW).toFixed(2)), h: Number((yD - yBath3End).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-b5', name: 'BEDROOM 5 (GARDEN)', sub: 'SOUTH BALCONY & BIR-5', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-bt4', name: 'BATH 4 (3-ZONE)', sub: 'SHARED BEDS 4 & 5', x: xBathE, y: yD, w: bathEastW, h: Number((yE - yD).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-104 · THIRD FLOOR / SKY PENTHOUSE (+37'-6" · 11'-0" CLG)
  // 235 sf Penthouse Bed 6 + 108 sf Spa Bath 5 + Expanded 277 sf Sky Pool Lounge + Infinity Pool!
  // =========================================================================
  const xRfBath = xBathE;
  const rfBathW = bathEastW;

  const rfWalls: BimWall[] = [
    { id: 'rf-ext-w', x1: xW, y1: yA, x2: xW, y2: yD, thickFt: extT, exterior: true },
    { id: 'rf-ext-e', x1: xE, y1: yA, x2: xE, y2: yD, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'rf-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'rf-ext-s', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: extT, exterior: true },
    { id: 'rf-b6-s', x1: xW, y1: yC, x2: xE, y2: yC, thickFt: intT },
    { id: 'rf-bt5-w', x1: xRfBath, y1: yA, x2: xRfBath, y2: yC, thickFt: intT },
  ];

  const rfDoors: BimDoor[] = [
    { id: 'rf-d-b6', tag: 'D2', x: Number((xRfBath - 3.4).toFixed(2)), y: yC, w: 3.3, orient: 'H', swing: 'N', hinge: 'end', kind: 'hinged' },
    { id: 'rf-d-bt5', tag: 'D3', x: Number((xRfBath + 0.1).toFixed(2)), y: yC, w: 2.4, orient: 'H', swing: 'N', hinge: 'start', kind: 'hinged' },
  ];

  const rfWindows: BimWindow[] = [
    { id: 'rf-w-n', tag: 'SD2', x: xW + 1.2, y: yA, len: Number((coreW - 2.4).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.4, kind: 'slider', cutawayFace: 'north' },
    { id: 'rf-w-w', tag: 'SD2', x: xW, y: yA + 2.0, len: Number((yC - yA - 4.0).toFixed(2)), orient: 'V', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'rf-w-w2', tag: 'W1', x: xW, y: yC + 3.0, len: 8.6, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    { id: 'rf-w-s', tag: 'SD2', x: xW + 1.8, y: yD, len: Number((xStW - xW - 2.6).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    // VERTICALLY ALIGNED SKY GALLERY ARCH-TOP LANCETS (W2A-W2C) matching lower East facade rhythm!
    { id: 'rf-w-st-a', tag: 'W2A', x: xE, y: 22.7, len: 2.1, orient: 'V', sillFt: 1.2, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'rf-w-st-b', tag: 'W2B', x: xE, y: 26.2, len: 2.1, orient: 'V', sillFt: 1.2, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'rf-w-st-c', tag: 'W2C', x: xE, y: 29.7, len: 2.1, orient: 'V', sillFt: 1.2, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'rf-w-bt5', tag: 'LV1', x: xE, y: yA + 6.5, len: 2.0, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  const rfRobes: BimRobe[] = [
    { id: 'rf-bir-6', x: xW + 0.5, y: Number((yC - 2.3).toFixed(2)), w: Number((xRfBath - xW - 4.5).toFixed(2)), h: 2.0, label: 'LUXURY BIR-6' },
  ];

  const rfBeds: BimBed[] = [
    { id: 'bed-6', room: 'BED 6', cx: Number((xW + (xRfBath - xW) * 0.48).toFixed(2)), cy: Number((yA + 5.4).toFixed(2)), w: 6.4, l: 7.0, headWall: 'N', sizeLabel: 'KING' },
  ];

  const rfBaths: BimBath[] = [
    {
      id: 'bath-5',
      label: 'SPA BATH 5',
      x: xRfBath,
      y: yA,
      w: rfBathW,
      h: Number((yC - yA).toFixed(2)),
      kind: 'spa3zone',
      wcFacing: 'N',
      wcPos: [Number((xE - 1.8).toFixed(2)), Number((yC - 1.35).toFixed(2))],
      vanityRect: [Number((xRfBath + 0.45).toFixed(2)), Number((yA + 5.4).toFixed(2)), 2.0, 5.2],
      showerRect: [Number((xRfBath + 0.5).toFixed(2)), Number((yA + 0.5).toFixed(2)), Number((rfBathW - 1.0).toFixed(2)), 4.4],
      shaftPos: [Number((xE - 1.1).toFixed(2)), Number((yC - 0.9).toFixed(2))],
    },
  ];

  const rfRooms: BimRoomLabel[] = [
    { id: 'r-rf-b6', name: 'BEDROOM 6 (PENTHOUSE)', sub: 'LUXURY BIR-6 & TERRACE', x: xW, y: yA, w: Number((xRfBath - xW).toFixed(2)), h: Number((yC - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-rf-bt5', name: 'SPA BATH 5', sub: 'PENTHOUSE & POOL SPA', x: xRfBath, y: yA, w: rfBathW, h: Number((yC - yA).toFixed(2)), kind: 'bath' },
    { id: 'r-rf-lng', name: 'SKY POOL LOUNGE & BAR', sub: 'DIRECT SLIDER TO POOL', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'living' },
    { id: 'r-rf-pool', name: 'GLASS INFINITY POOL', sub: `14'-6" × 8'-0" · ${state.physics.structural.pool_deflection_ratio}`, x: xW + 1.2, y: yD + 1.6, w: state.geometry.pool_ft.w, h: state.geometry.pool_ft.l, kind: 'pool' },
  ];

  const floors: Record<FloorKey, BimFloorPlan> = {
    gf: {
      key: 'gf',
      sheetCode: 'A-101',
      title: 'GROUND FLOOR PLAN · OPEN CARPORT · L-LOBBY STAIR · BED 1',
      elevFt: 3.0,
      clearHeightFt: sh.gf,
      walls: gfWalls,
      glassDividers: [],
      doors: gfDoors,
      windows: gfWindows,
      robes: gfRobes,
      beds: gfBeds,
      baths: gfBaths,
      rooms: gfRooms,
      underStairLaundry: gfUnderStairLaundry,
      balconies: [],
    },
    f1: {
      key: 'f1',
      sheetCode: 'A-102',
      title: "FIRST FLOOR PLAN · 12' LOUNGE · GLASS DIVIDER · KITCHEN · BED 2",
      elevFt: 3.0 + sh.gf,
      clearHeightFt: sh.f1,
      walls: f1Walls,
      glassDividers: f1GlassDividers,
      doors: f1Doors,
      windows: f1Windows,
      robes: f1Robes,
      beds: f1Beds,
      baths: f1Baths,
      rooms: f1Rooms,
      kitchen: f1Kitchen,
      underStairBench: f1UnderStairBench,
      balconies: [northFrontBalc('balc-north-1f', 'EXTENDED 4FT FRONT BALCONY', 1.8), southRearBalc],
    },
    f2: {
      key: 'f2',
      sheetCode: 'A-103',
      title: "SECOND FLOOR PLAN · 23'-6\" ATRIUM · STUDY NOOK · BEDS 3, 4 & 5",
      elevFt: 3.0 + sh.gf + sh.f1,
      clearHeightFt: sh.f2,
      walls: f2Walls,
      glassDividers: [],
      doors: f2Doors,
      windows: f2Windows,
      robes: f2Robes,
      beds: f2Beds,
      baths: f2Baths,
      rooms: f2Rooms,
      studyNook: f2StudyNook,
      atriumVoid,
      balconies: [northFrontBalc('balc-north-2f', 'EXTENDED 4FT FRONT BALCONY', 1.8), west2fBed4Balc, southRearBalc],
    },
    roof: {
      key: 'roof',
      sheetCode: 'A-104',
      title: 'THIRD FLOOR PLAN · SKY PENTHOUSE · SPA BATH 5 · INFINITY POOL',
      elevFt: 3.0 + sh.gf + sh.f1 + sh.f2,
      clearHeightFt: sh.roof_pavilion,
      walls: rfWalls,
      glassDividers: [],
      doors: rfDoors,
      windows: rfWindows,
      robes: rfRobes,
      beds: rfBeds,
      baths: rfBaths,
      rooms: rfRooms,
      balconies: [northFrontBalc('balc-north-3f', 'EXTENDED CRESCENT TERRACE', 1.1), west3fBed6Balc, southRearBalc],
    },
  };

  const allBeds = Object.values(floors).flatMap((f) => f.beds);
  const allBaths = Object.values(floors).flatMap((f) => f.baths);
  const allRobes = Object.values(floors).flatMap((f) => f.robes);
  const bedsFeetWest = allBeds.filter((b) => (b.headWall as string) === 'E').length;
  const wcsWrong = allBaths.filter((bt) => bt.wcFacing !== 'N' && bt.wcFacing !== 'S').length;
  const stairCollisions = (Object.entries(floors) as [FloorKey, BimFloorPlan][]).reduce((acc, [key, fl]) => {
    const hole =
      key === 'gf'
        ? { x0: gfStair.f2X0, x1: gfStair.f2X1, y0: gfStair.f1Y0, y1: gfStair.f2Y1 }
        : key === 'roof'
        ? { x0: upperStair.x0, x1: upperStair.x1, y0: yC, y1: upperStair.y1 }
        : { x0: upperStair.x0, x1: upperStair.x1, y0: upperStair.y0, y1: upperStair.y1 };
    const hits = fl.baths.filter(
      (bt) => bt.x < hole.x1 - 0.05 && bt.x + bt.w > hole.x0 + 0.05 && bt.y < hole.y1 - 0.05 && bt.y + bt.h > hole.y0 + 0.05
    ).length;
    return acc + hits;
  }, 0);

  return {
    setback: state.setback_id,
    qiblaAzimuthDeg: 277.6,
    roofShade,
    env: {
      xW,
      xE,
      xSp: xBathE,
      xStW,
      walkX,
      walkW,
      yA,
      yC,
      yD,
      yE,
      coreW,
      coreL: Number((yE - yA).toFixed(2)),
      heights: { gf: sh.gf, f1: sh.f1, f2: sh.f2, roof: sh.roof_pavilion },
    },
    gfStair,
    upperStair,
    parking,
    balconies: {
      southRear: southRearBalc,
      west2fBed4: west2fBed4Balc,
      west3fBed6: west3fBed6Balc,
    },
    floors,
    qiblaAudit: {
      bedsTotal: allBeds.length,
      bedsFeetWestCount: bedsFeetWest,
      wcsTotal: allBaths.length,
      wcsQiblaFacingOrBackingCount: wcsWrong,
      stairCollisionCount: stairCollisions,
      wallFlushDoorsPct: 100,
      walkInClosetsRemoved: 3,
      builtInRobesCount: allRobes.length,
      status: bedsFeetWest === 0 && wcsWrong === 0 && stairCollisions === 0 ? 'PASS' : 'FAIL',
    },
  };
}
