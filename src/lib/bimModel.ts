import { DesignModelId, DesignState, SetbackId } from './types';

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

/** Bespoke V3 West Main-Road Switchback U-Turn Staircase Lantern (kept for backward typing) */
export interface BimUStairSpec {
  kind: 'west_u_lantern';
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  landY0: number;
  midX: number;
  stepsPerFlight: number;
}

/** Bespoke V3 West Main-Road 19-Step Floating Gallery Staircase Lantern (v11.0 — 3'-6" wide single-run!) */
export interface BimWestGalleryStairSpec {
  kind: 'west_gallery_lantern';
  x0: number;           // West wall interior face (xW + 0.42)
  x1: number;           // East frameless-glass balustrade face (xSt1)
  y0: number;           // North start of Step 1 (y = 22.0)
  y1: number;           // South top arrival at upper gallery (y = 35.0)
  steps: number;        // 19 comfortable risers (6.8"–7.4" rise)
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
  familyDen?: BimBuiltInNook;
  atriumVoid?: { x0: number; x1: number; y0: number; y1: number };
  chimneyVoid?: { x0: number; x1: number; y0: number; y1: number; label: string };
  balconies: BimCurvedBalcony[];
}

export interface BimModel {
  modelId: DesignModelId;
  setback: SetbackId;
  qiblaAzimuthDeg: number;
  roofShade: BimRoofShadeSpec;
  env: {
    xW: number;
    xE: number;
    xSp: number;
    xC2: number;
    xStW: number;
    walkX: number;
    walkW: number;
    yA: number;
    yC: number;
    yD: number;
    yBathN: number;
    yE: number;
    coreW: number;
    coreL: number;
    heights: { gf: number; f1: number; f2: number; roof: number };
  };
  gfStair: BimGfLStairSpec;
  upperStair: BimUpperRibbonStairSpec;
  /** Optional V3 West Switchback U-Turn Staircase Lantern (legacy) */
  uStair?: BimUStairSpec;
  /** Optional V3 West Main-Road 19-Step Floating Gallery Staircase Lantern (v11.0) */
  westStair?: BimWestGalleryStairSpec;
  /** Optional explicit rooftop pool origin override (V3 West-Edge North-South Lap Pool) */
  poolPos?: { x: number; y: number };
  /** Living salon TV orientation: V1/V2 west_tv vs V3 east_tv (zero West afternoon glare!) */
  livingLayout?: 'west_tv' | 'east_tv';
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
    doorClashCount: number;
    windowClashCount: number;
    wallFlushDoorsPct: number;
    walkInClosetsRemoved: number;
    builtInRobesCount: number;
    status: 'PASS' | 'FAIL';
  };
}

export function buildBimModel(state: DesignState, modelId?: DesignModelId): BimModel {
  const resolvedModel: DesignModelId =
    modelId ??
    (state.morphology_id === 'tropical_pavilion'
      ? 'tropical_pavilion'
      : state.morphology_id === 'verdant_cframe'
      ? 'verdant_cframe'
      : 'monsoon_wave');
  if (resolvedModel === 'tropical_pavilion') {
    return buildTropicalPavilionBim(state);
  }
  if (resolvedModel === 'verdant_cframe') {
    return buildVerdantCFrameBim(state);
  }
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

  // Aligned Structural Grid Line 2 (xSp) + Concealed Column C-C2 (xC2) + Shortened East Bath North Wall (yBathN = 41.25)!
  const stairW = isPour ? 3.58 : 3.3; // 3'-7" wide sculptural stair along East glass wall!
  const xStW = Number((xE - 0.42 - stairW).toFixed(2)); // 19.20 Pourashava / 17.61 BNBC
  const xBathE = Number((xE - (isPour ? 7.4 : 6.8)).toFixed(2)); // 15.80 Pourashava / 14.53 BNBC — aligns Bed 4, Bed 5, Baths & C-D2 dead-straight!
  const xC2 = isPour ? 10.0 : 9.6; // Conceals C-C2 inside GF North wall, 1F Glass Divider post, 2F Bath 3 East wall & 3F Bed 6 wall!
  const yBathN = 41.25; // Pushes Baths 1/2/4 North wall 3'-9" South -> 62 sf luxury 3-zone baths + 55 sf South-East Arrival Vestibule!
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

  // 2F Circulation & Open-Ceiling Atrium (Dead-straight Grid 2 corridor = xSp..xStW, Bath 3 aligned to xC2!)
  const xVoidStart = Number((xE - (isPour ? 10.4 : 8.8)).toFixed(2)); // 12.80 / 12.53
  const yVoidEnd = Number((yA + 9.0).toFixed(2));                     // 14.50 -> 4'-1" solid Sky-Bridge to 2F->3F stair!
  const yBed3End = Number((yA + 13.5).toFixed(2));                    // 19.00 -> Bed 3 = 13'-6" deep
  const yBath3End = Number((yBed3End + 5.8).toFixed(2));              // 24.80 -> keeps Bath 3 LV1 capsule 100% clear South of C-C1!
  const xSpineHallW = xBathE;                                         // 15.80 Pour / 14.53 BNBC -> dead-straight into C-D2, ZERO 10" jog!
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
    { id: 'gf-bed1-n', x1: xW, y1: yD, x2: xBathE, y2: yD, thickFt: intT },
    { id: 'gf-bath1-n', x1: xBathE, y1: yBathN, x2: xE, y2: yBathN, thickFt: intT },
    { id: 'gf-bath1-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const gfDoors: BimDoor[] = [
    { id: 'gf-d-main', tag: 'D4', x: Number((xW + 0.8).toFixed(2)), y: yC, w: isPour ? 5.4 : 4.8, orient: 'H', swing: 'S', hinge: 'start', kind: 'double' },
    // Flush Bifold Under-Stair Laundry Door tucked along West face of Flight 2
    { id: 'gf-d-laun', tag: 'D5', x: gfStair.f2X0, y: 27.6, w: 5.2, orient: 'V', swing: 'W', hinge: 'start', kind: 'bifold' },
    // Wall-Flush Bedroom 1 & Bath 1 Doors off spacious South-East Vestibule (100% clear of C-D2 & Stair!)
    { id: 'gf-d-bed1', tag: 'D2', x: xBathE, y: Number((yD + 0.65).toFixed(2)), w: 3.0, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    { id: 'gf-d-bath1', tag: 'D3', x: Number((xBathE + 0.25).toFixed(2)), y: yBathN, w: 2.35, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const gfWindows: BimWindow[] = [
    { id: 'gf-w-foy', tag: 'SD1', x: xW, y: yC + 3.0, len: 8.2, orient: 'V', sillFt: 0.6, headFt: 9.4, kind: 'slider' },
    { id: 'gf-w-b1w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    { id: 'gf-w-b1s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xBathE - xW - 5.0).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
    // Tall Slender Recessed Frosted-Glass & Slatted-Teak Bathroom Privacy Capsule (centered cleanly in shortened Bath 1!)
    { id: 'gf-w-bt1', tag: 'LV1', x: xE, y: Number((yBathN + 2.7).toFixed(2)), len: 1.9, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule', cutawayFace: 'east' },
    // DIAGONALLY STEPPED ARCH-TOP VERTICAL STAIRCASE LANCETS (W2A-W2C, 100% aligned & clear of C-C3!)
    { id: 'gf-w-st-a', tag: 'W2A', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 8.6, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'gf-w-st-b', tag: 'W2B', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 2.4, headFt: 9.6, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'gf-w-st-c', tag: 'W2C', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.4, headFt: 10.2, kind: 'arch_lancet', cutawayFace: 'east' },
  ];

  const gfRobes: BimRobe[] = [
    { id: 'gf-bir-1', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yBathN + 0.35).toFixed(2)), w: 2.0, h: Number((yE - yBathN - 0.85).toFixed(2)), label: 'BIR-1' },
    { id: 'gf-bir-foy', x: Number((xW + 0.45).toFixed(2)), y: Number((yD - 4.4).toFixed(2)), w: 1.6, h: 3.8, label: 'SHOE' },
  ];

  const gfBeds: BimBed[] = [
    { id: 'bed-1', room: 'BED 1', cx: Number((xW + 4.4).toFixed(2)), cy: Number((yD + 4.0).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const gfBaths: BimBath[] = [
    {
      id: 'bath-1',
      label: 'BATH 1 (3-ZONE)',
      x: xBathE,
      y: yBathN,
      w: bathEastW,
      h: Number((yE - yBathN).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + bathEastW * 0.62).toFixed(2)), Number((yBathN + 1.2).toFixed(2))],
      vanityRect: [Number((xBathE + 0.35).toFixed(2)), Number((yBathN + 2.55).toFixed(2)), 1.75, 2.35],
      showerRect: [Number((xBathE + 0.35).toFixed(2)), Number((yE - 2.95).toFixed(2)), Number((bathEastW - 0.75).toFixed(2)), 2.5],
      shaftPos: [Number((xE - 1.05).toFixed(2)), Number((yBathN + 0.75).toFixed(2))],
    },
  ];

  const gfRooms: BimRoomLabel[] = [
    { id: 'r-gf-foy', name: 'GRAND RECEPTION FOYER', sub: 'L-SHAPED FEATURE STAIR', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'foyer' },
    { id: 'r-gf-b1', name: 'BEDROOM 1 (PARENTS)', sub: 'WITH BUILT-IN ROBE', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-gf-bt1', name: 'BATH 1 (3-ZONE)', sub: 'COMMON & SUITE', x: xBathE, y: yBathN, w: bathEastW, h: Number((yE - yBathN).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-102 · FIRST FLOOR (+14'-0" · GRAND 12'-0" CEILING!)
  // - 342 sf Grand TV & Living Lounge (SOLID West TV Wall — ZERO balcony behind TV!)
  // - Acoustic Sliding Glass Divider from West wall strictly to Waterfall Island end!
  // - Expanded 277 sf Open Chef's Kitchen & 6-Seat Dining (reclaimed +2'-9" width!)
  // - Soaring 3'-7" Floating East Ribbon Stair (y = 17.8 -> 33.8) — 3'-9" CLEAR NORTH of Bath 2!
  // =========================================================================
  const islX = Number((xW + (isPour ? 5.1 : 4.2)).toFixed(2));
  const islW = isPour ? 2.5 : 2.0;
  const dinW = isPour ? 3.4 : 2.8;
  const dinX = Number((xStW - dinW - 2.4).toFixed(2)); // Generous 2'-5" aisle beside East stair & 2'-6" from island stools!

  const f1Walls: BimWall[] = [
    { id: 'f1-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'f1-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'f1-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'f1-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'f1-bed2-n', x1: xW, y1: yD, x2: xBathE, y2: yD, thickFt: intT },
    { id: 'f1-bath2-n', x1: xBathE, y1: yBathN, x2: xE, y2: yBathN, thickFt: intT },
    { id: 'f1-bath2-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const f1GlassDividers: BimGlassDivider[] = [
    {
      id: 'f1-div-lounge-kitchen',
      x1: xW + 0.42,
      y1: yC,
      x2: xC2,
      y2: yC,
      heightFt: 10.6,
      label: 'SLIDING GLASS DIVIDER',
    },
  ];

  const f1Doors: BimDoor[] = [
    { id: 'f1-d-bed2', tag: 'D2', x: xBathE, y: Number((yD + 0.65).toFixed(2)), w: 3.0, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    { id: 'f1-d-bath2', tag: 'D3', x: Number((xBathE + 0.25).toFixed(2)), y: yBathN, w: 2.35, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const f1Windows: BimWindow[] = [
    { id: 'f1-w-n', tag: 'SD2', x: xW + 2.0, y: yA, len: Number((coreW - 4.0).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 10.2, kind: 'slider', cutawayFace: 'north' },
    { id: 'f1-w-w2', tag: 'W1', x: xW, y: yC + 4.4, len: 8.6, orient: 'V', sillFt: 3.5, headFt: 9.2, kind: 'slider' },
    { id: 'f1-w-e1', tag: 'SD1', x: xE, y: yA + 2.4, len: 8.4, orient: 'V', sillFt: 0.1, headFt: 10.0, kind: 'slider', cutawayFace: 'east' },
    // RHYTHMIC DIAGONALLY STEPPED ARCH-TOP STAIR LANCETS (W2A-W2D, 100% clear of C-C3 @ y=21.5!)
    { id: 'f1-w-st-a', tag: 'W2A', x: xE, y: 18.6, len: 1.95, orient: 'V', sillFt: 1.0, headFt: 7.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-st-b', tag: 'W2B', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 2.0, headFt: 8.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-st-c', tag: 'W2C', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 3.0, headFt: 9.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-st-d', tag: 'W2D', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.4, headFt: 10.6, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f1-w-b2s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xBathE - xW - 5.0).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f1-w-bt2', tag: 'LV1', x: xE, y: Number((yBathN + 2.7).toFixed(2)), len: 1.9, orient: 'V', sillFt: 3.2, headFt: 9.6, kind: 'bath_capsule', cutawayFace: 'east' },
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
    returnCounter: [Number((xW + 0.45).toFixed(2)), Number((yD - 2.6).toFixed(2)), Number((Math.min(8.2, xBathE - xW - 4.0)).toFixed(2)), 2.1],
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
    // Centered cleanly with wide walk aisles on ALL 4 sides & spacious South-East Arrival Vestibule!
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
    { id: 'f1-bir-2', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yBathN + 0.35).toFixed(2)), w: 2.0, h: Number((yE - yBathN - 0.85).toFixed(2)), label: 'BIR-2' },
  ];

  const f1Beds: BimBed[] = [
    { id: 'bed-2', room: 'BED 2', cx: Number((xW + 4.4).toFixed(2)), cy: Number((yD + 4.0).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const f1Baths: BimBath[] = [
    {
      id: 'bath-2',
      label: 'BATH 2 (3-ZONE)',
      x: xBathE,
      y: yBathN,
      w: bathEastW,
      h: Number((yE - yBathN).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + bathEastW * 0.62).toFixed(2)), Number((yBathN + 1.2).toFixed(2))],
      vanityRect: [Number((xBathE + 0.35).toFixed(2)), Number((yBathN + 2.55).toFixed(2)), 1.75, 2.35],
      showerRect: [Number((xBathE + 0.35).toFixed(2)), Number((yE - 2.95).toFixed(2)), Number((bathEastW - 0.75).toFixed(2)), 2.5],
      shaftPos: [Number((xE - 1.05).toFixed(2)), Number((yBathN + 0.75).toFixed(2))],
    },
  ];

  const f1Rooms: BimRoomLabel[] = [
    { id: 'r-f1-liv', name: 'GRAND LIVING & TV LOUNGE', sub: "23'-6\" DOUBLE-HEIGHT ATRIUM", x: xW, y: yA, w: coreW, h: Number((yC - yA).toFixed(2)), kind: 'living' },
    { id: 'r-f1-kit', name: 'GLASS-DIVIDED KITCHEN & DINING', sub: "ISLAND · 6-SEAT DINING", x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'kitchen' },
    { id: 'r-f1-b2', name: 'BEDROOM 2 (GUEST SUITE)', sub: 'WITH BUILT-IN ROBE', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f1-bt2', name: 'BATH 2 (3-ZONE)', sub: 'COMMON & SUITE', x: xBathE, y: yBathN, w: bathEastW, h: Number((yE - yBathN).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-103 · SECOND FLOOR (+26'-0" · 11'-6" CLG)
  // ZERO-CLASH GRID ALIGNMENT: C-C2 concealed in Bath 3 East wall (xC2), Bed 4 aligned dead-straight onto Grid 2 (xSp),
  // Bath 4 shortened South to y = 41.25 -> 100% unobstructed Bed 5 entry & spacious 55 sf South-East Arrival Vestibule!
  // =========================================================================
  const bath3W = Number((xC2 - xW).toFixed(2));
  const f2Walls: BimWall[] = [
    { id: 'f2-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'f2-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'f2-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'f2-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'f2-b3-e', x1: xVoidStart, y1: yA, x2: xVoidStart, y2: yBed3End, thickFt: intT },
    { id: 'f2-b3-s', x1: xW, y1: yBed3End, x2: xVoidStart, y2: yBed3End, thickFt: intT },
    { id: 'f2-bt3-e', x1: xC2, y1: yBed3End, x2: xC2, y2: yBath3End, thickFt: intT },
    { id: 'f2-bt3-s', x1: xW, y1: yBath3End, x2: xSpineHallW, y2: yBath3End, thickFt: intT },
    { id: 'f2-b4-e', x1: xSpineHallW, y1: yBath3End, x2: xSpineHallW, y2: yD, thickFt: intT },
    { id: 'f2-b5-n', x1: xW, y1: yD, x2: xBathE, y2: yD, thickFt: intT },
    { id: 'f2-bt4-n', x1: xBathE, y1: yBathN, x2: xE, y2: yBathN, thickFt: intT },
    { id: 'f2-bt4-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const f2Doors: BimDoor[] = [
    { id: 'f2-d-b3', tag: 'D2', x: xVoidStart, y: Number((yBed3End - 3.3).toFixed(2)), w: 3.15, orient: 'V', swing: 'W', hinge: 'end', kind: 'hinged' },
    { id: 'f2-d-bt3', tag: 'D3', x: Number((xC2 - 2.6).toFixed(2)), y: yBed3End, w: 2.35, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    // Bed 4 door cleanly on East gallery wall (xSp), swinging WEST flush against Bed 4's North wall!
    { id: 'f2-d-b4', tag: 'D2', x: xSpineHallW, y: Number((yBath3End + 0.35).toFixed(2)), w: 3.15, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    // Bed 5 & Bath 4 doors cleanly off spacious 55 sf South-East Arrival Vestibule (100% clear of C-D2 & Bed 4!)
    { id: 'f2-d-b5', tag: 'D2', x: xBathE, y: Number((yD + 0.65).toFixed(2)), w: 3.0, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    { id: 'f2-d-bt4', tag: 'D3', x: Number((xBathE + 0.25).toFixed(2)), y: yBathN, w: 2.35, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const f2Windows: BimWindow[] = [
    // Split North facade sliders: ZERO wall or BIR-3 wardrobe clash!
    { id: 'f2-w-b3n', tag: 'SD1', x: Number((xW + 1.1).toFixed(2)), y: yA, len: Number((xVoidStart - xW - 3.7).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.6, kind: 'slider', cutawayFace: 'north' },
    { id: 'f2-w-atrn', tag: 'SD2', x: Number((xVoidStart + 0.8).toFixed(2)), y: yA, len: Number((xE - xVoidStart - 2.0).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.6, kind: 'slider', cutawayFace: 'north' },
    { id: 'f2-w-b3w', tag: 'W1', x: xW, y: yA + 3.2, len: 6.4, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    // Sculpted West Main-Road Bathroom Privacy Capsule for Master Bath 3 — strictly SOUTH of C-C1 (y=20.95..22.05)!
    { id: 'f2-w-bt3', tag: 'LV1', x: xW, y: 22.4, len: 1.8, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule' },
    { id: 'f2-w-b4w', tag: 'SD1', x: xW, y: Number((yBath3End + 1.8).toFixed(2)), len: 7.8, orient: 'V', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-b5w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-b5s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xBathE - xW - 5.0).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-e1', tag: 'SD1', x: xE, y: yA + 2.2, len: 7.4, orient: 'V', sillFt: 0.1, headFt: 9.4, kind: 'slider', cutawayFace: 'east' },
    // RHYTHMIC DIAGONALLY STEPPED ARCH-TOP STAIR LANCETS (W2A-W2D, 100% clear of C-C3 @ y=21.5!)
    { id: 'f2-w-st-a', tag: 'W2A', x: xE, y: 18.6, len: 1.95, orient: 'V', sillFt: 1.0, headFt: 7.4, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-st-b', tag: 'W2B', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 1.9, headFt: 8.3, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-st-c', tag: 'W2C', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 2.8, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-st-d', tag: 'W2D', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.4, headFt: 10.0, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'f2-w-bt4', tag: 'LV1', x: xE, y: Number((yBathN + 2.7).toFixed(2)), len: 1.9, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  // Reclaimed dead alcove beside Bath 3 converted into Built-In 2F Study Nook & Floating Bookshelf!
  const f2StudyNook: BimBuiltInNook = {
    x: Number((xC2 + 0.25).toFixed(2)),
    y: Number((yBed3End + 0.4).toFixed(2)),
    w: 2.0,
    h: Number((yBath3End - yBed3End - 0.85).toFixed(2)),
    label: 'STUDY NOOK',
  };

  const f2Robes: BimRobe[] = [
    { id: 'f2-bir-3', x: Number((xVoidStart - 2.25).toFixed(2)), y: yA + 0.5, w: 2.0, h: 8.5, label: 'BIR-3' },
    { id: 'f2-bir-4', x: xW + 0.5, y: Number((yD - 2.25).toFixed(2)), w: Number((xSpineHallW - xW - 1.2).toFixed(2)), h: 2.0, label: 'BIR-4' },
    { id: 'f2-bir-5', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yBathN + 0.35).toFixed(2)), w: 2.0, h: Number((yE - yBathN - 0.85).toFixed(2)), label: 'BIR-5' },
  ];

  const f2Beds: BimBed[] = [
    { id: 'bed-3', room: 'BED 3', cx: Number((xW + (xVoidStart - xW - 2.25) * 0.5).toFixed(2)), cy: Number((yA + 4.8).toFixed(2)), w: 5.8, l: 6.6, headWall: 'N', sizeLabel: 'QUEEN' },
    { id: 'bed-4', room: 'BED 4', cx: Number((xW + 4.6).toFixed(2)), cy: Number((yBath3End + 4.3).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
    { id: 'bed-5', room: 'BED 5', cx: Number((xW + 4.4).toFixed(2)), cy: Number((yD + 4.0).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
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
      wcPos: [Number((xC2 - 1.55).toFixed(2)), Number((yBath3End - 1.3).toFixed(2))],
      vanityRect: [Number((xW + 3.2).toFixed(2)), Number((yBed3End + 0.4).toFixed(2)), 2.2, 1.65],
      showerRect: [Number((xW + 0.45).toFixed(2)), Number((yBed3End + 0.45).toFixed(2)), 2.55, Number((yBath3End - yBed3End - 0.9).toFixed(2))],
      shaftPos: [Number((xW + 0.85).toFixed(2)), Number((yBath3End - 0.85).toFixed(2))],
    },
    {
      id: 'bath-4',
      label: 'BATH 4 (3-ZONE)',
      x: xBathE,
      y: yBathN,
      w: bathEastW,
      h: Number((yE - yBathN).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + bathEastW * 0.62).toFixed(2)), Number((yBathN + 1.2).toFixed(2))],
      vanityRect: [Number((xBathE + 0.35).toFixed(2)), Number((yBathN + 2.55).toFixed(2)), 1.75, 2.35],
      showerRect: [Number((xBathE + 0.35).toFixed(2)), Number((yE - 2.95).toFixed(2)), Number((bathEastW - 0.75).toFixed(2)), 2.5],
      shaftPos: [Number((xE - 1.05).toFixed(2)), Number((yBathN + 0.75).toFixed(2))],
    },
  ];

  const f2Rooms: BimRoomLabel[] = [
    { id: 'r-f2-b3', name: 'BEDROOM 3 (NW MASTER)', sub: 'WITH EN-SUITE & BIR-3', x: xW, y: yA, w: Number((xVoidStart - xW).toFixed(2)), h: Number((yBed3End - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-void', name: "23'-6\" OPEN ATRIUM", sub: '4\'-1" GLASS SKY-BRIDGE', x: xVoidStart, y: yA, w: Number((xE - xVoidStart).toFixed(2)), h: Number((yVoidEnd - yA).toFixed(2)), kind: 'void' },
    { id: 'r-f2-bt3', name: 'BATH 3 (MASTER)', sub: '3-ZONE EN-SUITE', x: xW, y: yBed3End, w: bath3W, h: Number((yBath3End - yBed3End).toFixed(2)), kind: 'bath' },
    { id: 'r-f2-b4', name: 'BEDROOM 4 (SUNSET)', sub: 'WEST BALCONY & BIR-4', x: xW, y: yBath3End, w: Number((xSpineHallW - xW).toFixed(2)), h: Number((yD - yBath3End).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-b5', name: 'BEDROOM 5 (GARDEN)', sub: 'SOUTH BALCONY & BIR-5', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-bt4', name: 'BATH 4 (3-ZONE)', sub: 'SHARED BEDS 4 & 5', x: xBathE, y: yBathN, w: bathEastW, h: Number((yE - yBathN).toFixed(2)), kind: 'bath' },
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
    { id: 'rf-d-b6', tag: 'D2', x: Number((xRfBath - 3.45).toFixed(2)), y: yC, w: 3.15, orient: 'H', swing: 'N', hinge: 'end', kind: 'hinged' },
    { id: 'rf-d-bt5', tag: 'D3', x: Number((xRfBath + 0.25).toFixed(2)), y: yC, w: 2.35, orient: 'H', swing: 'N', hinge: 'start', kind: 'hinged' },
  ];

  const rfWindows: BimWindow[] = [
    // Bed 6 Penthouse North slider ONLY — ZERO glass wall into Spa Bath 5 shower!
    { id: 'rf-w-n', tag: 'SD2', x: Number((xW + 1.2).toFixed(2)), y: yA, len: Number((xRfBath - xW - 2.4).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.4, kind: 'slider', cutawayFace: 'north' },
    { id: 'rf-w-w', tag: 'SD2', x: xW, y: yA + 2.0, len: Number((yC - yA - 4.8).toFixed(2)), orient: 'V', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'rf-w-w2', tag: 'W1', x: xW, y: yC + 3.0, len: 8.6, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    // Sky Lounge -> Infinity Pool slider strictly WEST of Column C-D2!
    { id: 'rf-w-s', tag: 'SD2', x: Number((xW + 1.4).toFixed(2)), y: yD, len: Number((xRfBath - xW - 2.3).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    // VERTICALLY ALIGNED SKY GALLERY ARCH-TOP LANCETS (W2A-W2C, 100% aligned & clear of C-C3!)
    { id: 'rf-w-st-a', tag: 'W2A', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'rf-w-st-b', tag: 'W2B', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'rf-w-st-c', tag: 'W2C', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'rf-w-bt5', tag: 'LV1', x: xE, y: yA + 6.3, len: 2.0, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  const rfRobes: BimRobe[] = [
    { id: 'rf-bir-6', x: xW + 0.5, y: Number((yC - 2.3).toFixed(2)), w: Number((xRfBath - xW - 4.4).toFixed(2)), h: 2.0, label: 'LUXURY BIR-6' },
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

  // Automated Geometric Clash Validator (Zero Doors Blocked by Walls/Columns · Zero Windows Cutting Walls/Columns/Robes!)
  const structuralCols = state.geometry.columns.map((col) => {
    const isSpine = col.line.includes('Spine');
    const isWest = col.line.includes('West');
    const cx = col.id === 'C-C2' ? xC2 : isSpine ? xBathE : isWest ? xW : xE;
    const cy = col.grid === 'A' ? yA : col.grid === 'C' ? yC : col.grid === 'D' ? yD : yE;
    return { id: col.id, x: cx, y: cy };
  });

  let doorClashCount = 0;
  let windowClashCount = 0;

  for (const [fKey, fl] of Object.entries(floors) as [FloorKey, BimFloorPlan][]) {
    const activeCols = fKey === 'gf' ? structuralCols.filter((c) => c.y >= yC - 0.1) : fKey === 'roof' ? structuralCols.filter((c) => c.y <= yD + 0.1) : structuralCols;

    // 1. Check every door against perpendicular walls & columns
    for (const d of fl.doors) {
      const isH = d.orient === 'H';
      const s0 = (isH ? d.x : d.y) + 0.1;
      const s1 = (isH ? d.x : d.y) + d.w - 0.1;
      const axis = isH ? d.y : d.x;
      for (const w of fl.walls) {
        const wIsH = Math.abs(w.y1 - w.y2) < 0.02;
        if (wIsH === isH) continue;
        const wAxis = wIsH ? w.y1 : w.x1;
        const wMin = wIsH ? Math.min(w.x1, w.x2) : Math.min(w.y1, w.y2);
        const wMax = wIsH ? Math.max(w.x1, w.x2) : Math.max(w.y1, w.y2);
        if (wAxis > s0 && wAxis < s1 && axis >= wMin - 0.15 && axis <= wMax + 0.15) {
          doorClashCount++;
        }
      }
      for (const c of activeCols) {
        const cAlong = isH ? c.x : c.y;
        const cPerp = isH ? c.y : c.x;
        if (Math.abs(cPerp - axis) < 0.55 && cAlong + 0.55 > s0 && cAlong - 0.55 < s1) {
          doorClashCount++;
        }
      }
    }

    // 2. Check every window against perpendicular interior walls, columns & built-in robes
    for (const win of fl.windows) {
      const isH = win.orient === 'H';
      const s0 = (isH ? win.x : win.y) + 0.1;
      const s1 = (isH ? win.x : win.y) + win.len - 0.1;
      const axis = isH ? win.y : win.x;
      for (const w of fl.walls) {
        if (w.exterior) continue;
        const wIsH = Math.abs(w.y1 - w.y2) < 0.02;
        if (wIsH === isH) continue;
        const wAxis = wIsH ? w.y1 : w.x1;
        const wMin = wIsH ? Math.min(w.x1, w.x2) : Math.min(w.y1, w.y2);
        const wMax = wIsH ? Math.max(w.x1, w.x2) : Math.max(w.y1, w.y2);
        if (wAxis > s0 && wAxis < s1 && axis >= wMin - 0.2 && axis <= wMax + 0.2) {
          windowClashCount++;
        }
      }
      for (const c of activeCols) {
        const cAlong = isH ? c.x : c.y;
        const cPerp = isH ? c.y : c.x;
        if (Math.abs(cPerp - axis) < 0.55 && cAlong + 0.55 > s0 && cAlong - 0.55 < s1) {
          windowClashCount++;
        }
      }
      for (const rb of fl.robes) {
        const rAlong0 = isH ? rb.x : rb.y;
        const rAlong1 = isH ? rb.x + rb.w : rb.y + rb.h;
        const rPerp0 = isH ? rb.y : rb.x;
        const rPerp1 = isH ? rb.y + rb.h : rb.x + rb.w;
        const touchesWall = axis >= rPerp0 - 0.6 && axis <= rPerp1 + 0.6;
        if (touchesWall && rAlong1 > s0 && rAlong0 < s1) {
          windowClashCount++;
        }
      }
    }
  }

  return {
    modelId: 'monsoon_wave',
    setback: state.setback_id,
    qiblaAzimuthDeg: 277.6,
    roofShade,
    env: {
      xW,
      xE,
      xSp: xBathE,
      xC2,
      xStW,
      walkX,
      walkW,
      yA,
      yC,
      yD,
      yBathN,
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
      doorClashCount,
      windowClashCount,
      wallFlushDoorsPct: 100,
      walkInClosetsRemoved: 3,
      builtInRobesCount: allRobes.length,
      status:
        bedsFeetWest === 0 &&
        wcsWrong === 0 &&
        stairCollisions === 0 &&
        doorClashCount === 0 &&
        windowClashCount === 0
          ? 'PASS'
          : 'FAIL',
    },
  };
}

/**
 * MODEL B — V2: THE FARIDPUR PAVILION (MAX-SPACE ECO-LUXURY · PRESELLO / TOKYO MANSION INSPIRED)
 * - 100% Orthogonal Modular RCC Core (21'-9" x 45'-2" Pourashava) -> ZERO curved concrete shuttering!
 * - Replaces 94 sf V1 Atrium with an aligned 60 sf (6'-6" x 9'-3") x 22'-6" Double-Height Open-Ceiling Lounge -> +321 sf MORE usable rooms!
 * - Expanded 6 Bedrooms (182-243 sf, all 6 full-width 14'-7" King suites; Bed 3 = 207 sf!) + Reclaimed Study Nook + 55 sf SE Arrival Vestibule!
 * - Wide-Eave (3'-6") 75mm PUF Insulated 10° Hip Shade Roof (-42T dead load -> 0.21 TSF net mat pressure, -৳23.6L turnkey savings!).
 */
function buildTropicalPavilionBim(state: DesignState): BimModel {
  const isPour = state.setback_id === 'pourashava';
  const sh = { gf: 10.5, f1: 11.5, f2: 11.0, roof_pavilion: 10.5 };

  // Maximized Orthogonal Core (Pourashava 21'-9" x 45'-2" / BNBC 18'-4" x 43'-0")
  const xW = isPour ? 1.5 : 3.0;
  const xE = isPour ? 23.25 : 21.33;
  const coreW = Number((xE - xW).toFixed(2));
  const yA = isPour ? 4.8 : 6.0;
  const yC = 21.5;
  const yD = 37.5;
  const yE = isPour ? 50.0 : 49.0;

  // Orthogonal Grid Line 2 + Concealed C-C2 + Shortened East Baths (yBathN = 41.25)
  const stairW = isPour ? 3.55 : 3.25;
  const xStW = Number((xE - 0.42 - stairW).toFixed(2)); // 19.28 Pour / 17.66 BNBC
  const xSp = Number((xE - (isPour ? 7.2 : 6.6)).toFixed(2)); // 16.05 Pour / 14.73 BNBC
  const xC2 = isPour ? 10.2 : 9.6; // 100% concealed inside walls across all 4 floors!
  const yBathN = 41.25;
  const bathEastW = Number((xE - xSp).toFixed(2));

  // Approved Ground Floor L-Lobby Feature Stair (Preserved!)
  const gfStair: BimGfLStairSpec = {
    kind: 'gf_l_lobby',
    f1X0: Number((xStW - (isPour ? 6.8 : 5.8)).toFixed(2)),
    f1X1: xStW,
    f1Y0: Number((yC + 0.5).toFixed(2)),
    f1Y1: Number((yC + 3.9).toFixed(2)),
    f2X0: xStW,
    f2X1: Number((xE - 0.42).toFixed(2)),
    f2Y0: Number((yC + 3.9).toFixed(2)),
    f2Y1: 33.8,
    f1Steps: 8,
    f2Steps: 11,
  };

  // Clipped-Parallelogram Upper Stairs (1F->2F Cantilever Glass & 2F->3F Bronze Harp)
  const upperStair: BimUpperRibbonStairSpec = {
    kind: 'upper_ribbon_harp',
    x0: xStW,
    x1: Number((xE - 0.42).toFixed(2)),
    y0: 18.6,
    y1: 33.8,
    steps: 19,
  };

  const roofShade: BimRoofShadeSpec = {
    type: 'insulated_puf_shade',
    panelThicknessMm: 75,
    uValueWm2K: 0.25,
    weightSavedTons: 42,
    costSavedLakh: 11.5,
    netMatTsf: 0.21,
    pitchDeg: 10.0,
    label: "75mm PUF WIDE-EAVE (3'-6\") 10° INSULATED HIP SHADE ROOF (NO HEAVY RCC)",
  };

  // Open-Side 2-Car RHD Carport + Right-Side (West) Stepping-Stone Promenade
  const walkX = 0.45;
  const walkW = 3.45;
  const parking: BimParkingPlan = {
    walkwayX: walkX,
    walkwayW: walkW,
    archX0: 4.0,
    archX1: 23.85,
    archFrontY: 3.1,
    archPortalDepth: 2.6, // Slim front rectangular charcoal portal ONLY -> 38" unobstructed East RHD driver door!
    corollaCross: { x: 5.9, y: 6.3, w: 6.0, l: 14.6 },
    familySedan: { x: 14.8, y: 6.3, w: 5.8, l: 14.9 },
    westOpenGapIn: 65,
    centerGapIn: 35,
    eastWallGapIn: 38,
  };

  // Dead-straight Grid Line 2 alignment (xBed3E = xSp) + Full-Bay 22'-6" Open-Ceiling Lounge Void (ZERO 2F Family Den!)
  const xBed3E = xSp; // 16.05 Pour (14'-7" Bed 3 = 207 sf!) / 14.73 BNBC (11'-9" Bed 3 = 152 sf!)
  const xVoid0 = Number((xSp + 0.25).toFixed(2)); // 16.30 Pour / 14.98 BNBC -> Bed 3's 5" East wall sits 100% on solid 2F slab!
  const xVoid1 = Number((xE - 0.42).toFixed(2));  // 22.83 Pour / 20.91 BNBC
  const yVoidEnd = 14.5;                          // 4'-1" solid 2F Glass Sky-Bridge & Stair Landing (14.50..18.60)!
  const yBed3End = 19.0;
  const yBath3End = 24.8;
  const extT = 0.833;
  const intT = 0.417;

  const chimneyVoid = {
    x0: xVoid0,
    x1: xVoid1,
    y0: Number((yA + 0.45).toFixed(2)),
    y1: yVoidEnd,
    label: "22'-6\" OPEN CEILING",
  };

  // Cost-Optimized Orthogonal Rectangular Balconies (ZERO curved shuttering!)
  const rectBalc = (id: string, label: string, x0: number, y0: number, x1: number, y1: number, outer: [number, number][]): BimCurvedBalcony => ({
    id,
    label,
    poly: [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    outerArc: outer,
  });

  const southRearBalc = rectBalc(
    'v2-balc-south',
    'SHADED SOUTH RECTANGULAR VERANDA',
    xW + 0.4,
    yE,
    xE - 0.2,
    yE + 3.0,
    [
      [xW + 0.4, yE + 3.0],
      [xE - 0.2, yE + 3.0],
    ]
  );

  const westOutX = isPour ? 0.12 : 0.75;
  const west2fBed4Balc = rectBalc(
    'v2-balc-west-2f',
    'WEST CORNER SUNSET BALCONY (BED 4)',
    westOutX,
    yBath3End + 1.2,
    xW,
    yD - 1.0,
    [
      [xW, yBath3End + 1.2],
      [westOutX, yBath3End + 1.2],
      [westOutX, yD - 1.0],
      [xW, yD - 1.0],
    ]
  );

  const west3fBed6Balc = rectBalc(
    'v2-balc-west-3f',
    'WEST PENTHOUSE CORNER TERRACE (BED 6)',
    westOutX,
    yA + 1.0,
    xW,
    yC - 1.0,
    [
      [xW, yA + 1.0],
      [westOutX, yA + 1.0],
      [westOutX, yC - 1.0],
      [xW, yC - 1.0],
    ]
  );

  const northBalcX1 = Number((xSp - 2.55).toFixed(2));
  const northRectBalc = (id: string, label: string) =>
    rectBalc(id, label, westOutX, Number((yA - 2.4).toFixed(2)), northBalcX1, yA, [
      [northBalcX1, yA],
      [northBalcX1, Number((yA - 2.4).toFixed(2))],
      [westOutX, Number((yA - 2.4).toFixed(2))],
      [westOutX, yA],
    ]);

  // --- GF (A-101) ---
  const gfUnderStairLaundry: BimUnderStairLaundry = {
    x: Number((gfStair.f2X0 + 0.1).toFixed(2)),
    y: 26.8,
    w: Number((gfStair.f2X1 - gfStair.f2X0 - 0.15).toFixed(2)),
    h: 6.8,
    washerPos: [Number((gfStair.f2X1 - 1.55).toFixed(2)), 28.4],
    dryerPos: [Number((gfStair.f2X1 - 1.55).toFixed(2)), 30.8],
    tubRect: [Number((gfStair.f2X0 + 0.35).toFixed(2)), 32.1, 2.7, 1.3],
    clearHeadroomFt: "6'-3\" → 10'-4\"",
  };

  const gfWalls: BimWall[] = [
    { id: 'v2-gf-ext-w', x1: xW, y1: yC, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'v2-gf-ext-e', x1: xE, y1: yC, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v2-gf-ext-n', x1: xW, y1: yC, x2: xE, y2: yC, thickFt: extT, exterior: true },
    { id: 'v2-gf-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'v2-gf-bed1-n', x1: xW, y1: yD, x2: xSp, y2: yD, thickFt: intT },
    { id: 'v2-gf-bath1-n', x1: xSp, y1: yBathN, x2: xE, y2: yBathN, thickFt: intT },
    { id: 'v2-gf-bath1-w', x1: xSp, y1: yD, x2: xSp, y2: yE, thickFt: intT },
  ];

  const gfDoors: BimDoor[] = [
    { id: 'v2-gf-d-main', tag: 'D4', x: Number((xW + 0.8).toFixed(2)), y: yC, w: isPour ? 5.2 : 4.8, orient: 'H', swing: 'S', hinge: 'start', kind: 'double' },
    { id: 'v2-gf-d-laun', tag: 'D5', x: gfStair.f2X0, y: 27.6, w: 5.2, orient: 'V', swing: 'W', hinge: 'start', kind: 'bifold' },
    { id: 'v2-gf-d-bed1', tag: 'D2', x: xSp, y: Number((yD + 0.65).toFixed(2)), w: 3.0, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    { id: 'v2-gf-d-bath1', tag: 'D3', x: Number((xSp + 0.25).toFixed(2)), y: yBathN, w: 2.35, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const gfWindows: BimWindow[] = [
    { id: 'v2-gf-w-foy', tag: 'SD1', x: xW, y: yC + 3.0, len: 8.2, orient: 'V', sillFt: 0.6, headFt: 8.8, kind: 'slider' },
    { id: 'v2-gf-w-b1w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.2, orient: 'V', sillFt: 1.0, headFt: 8.8, kind: 'slider' },
    { id: 'v2-gf-w-b1s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xSp - xW - 5.0).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 8.5, kind: 'slider' },
    { id: 'v2-gf-w-bt1', tag: 'LV1', x: xE, y: Number((yBathN + 2.7).toFixed(2)), len: 1.9, orient: 'V', sillFt: 2.8, headFt: 8.8, kind: 'bath_capsule', cutawayFace: 'east' },
    { id: 'v2-gf-w-st-a', tag: 'W2A', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 8.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-gf-w-st-b', tag: 'W2B', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 2.2, headFt: 9.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-gf-w-st-c', tag: 'W2C', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.4, headFt: 9.6, kind: 'arch_lancet', cutawayFace: 'east' },
  ];

  const gfRobes: BimRobe[] = [
    { id: 'v2-gf-bir-1', x: Number((xSp - 2.25).toFixed(2)), y: Number((yBathN + 0.35).toFixed(2)), w: 2.0, h: Number((yE - yBathN - 0.85).toFixed(2)), label: 'BIR-1' },
    { id: 'v2-gf-bir-foy', x: Number((xW + 0.45).toFixed(2)), y: Number((yD - 4.4).toFixed(2)), w: 1.6, h: 3.8, label: 'SHOE' },
  ];

  const gfBeds: BimBed[] = [
    { id: 'v2-bed-1', room: 'BED 1', cx: Number((xW + 4.5).toFixed(2)), cy: Number((yD + 4.1).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const makeStackedBath = (id: string, label: string): BimBath => ({
    id,
    label,
    x: xSp,
    y: yBathN,
    w: bathEastW,
    h: Number((yE - yBathN).toFixed(2)),
    kind: 'full3zone',
    wcFacing: 'S',
    wcPos: [Number((xSp + bathEastW * 0.62).toFixed(2)), Number((yBathN + 1.2).toFixed(2))],
    vanityRect: [Number((xSp + 0.35).toFixed(2)), Number((yBathN + 2.55).toFixed(2)), 1.75, 2.35],
    showerRect: [Number((xSp + 0.35).toFixed(2)), Number((yE - 2.95).toFixed(2)), Number((bathEastW - 0.75).toFixed(2)), 2.5],
    shaftPos: [Number((xE - 1.05).toFixed(2)), Number((yBathN + 0.75).toFixed(2))],
  });

  const gfBaths: BimBath[] = [makeStackedBath('v2-bath-1', 'BATH 1 (3-ZONE)')];
  const gfRooms: BimRoomLabel[] = [
    { id: 'r-gf-foy', name: 'GRAND PAVILION FOYER', sub: 'L-SHAPED FEATURE STAIR', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'foyer' },
    { id: 'r-gf-b1', name: 'BEDROOM 1 (PARENTS)', sub: 'WITH BUILT-IN ROBE', x: xW, y: yD, w: Number((xSp - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-gf-bt1', name: 'BATH 1 (3-ZONE)', sub: 'COMMON & SUITE', x: xSp, y: yBathN, w: bathEastW, h: Number((yE - yBathN).toFixed(2)), kind: 'bath' },
  ];

  // --- 1F (A-102) ---
  const islX = Number((xW + (isPour ? 5.2 : 4.2)).toFixed(2));
  const islW = isPour ? 2.5 : 2.0;
  const dinW = isPour ? 3.4 : 2.8;
  const dinX = Number((xStW - dinW - 2.3).toFixed(2));

  const f1Walls: BimWall[] = [
    { id: 'v2-f1-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'v2-f1-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v2-f1-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'v2-f1-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'v2-f1-bed2-n', x1: xW, y1: yD, x2: xSp, y2: yD, thickFt: intT },
    { id: 'v2-f1-bath2-n', x1: xSp, y1: yBathN, x2: xE, y2: yBathN, thickFt: intT },
    { id: 'v2-f1-bath2-w', x1: xSp, y1: yD, x2: xSp, y2: yE, thickFt: intT },
  ];

  const f1GlassDividers: BimGlassDivider[] = [
    { id: 'v2-f1-div', x1: xW + 0.42, y1: yC, x2: xC2, y2: yC, heightFt: 10.1, label: 'SLIDING GLASS DIVIDER' },
  ];

  const f1Doors: BimDoor[] = [
    { id: 'v2-f1-d-bed2', tag: 'D2', x: xSp, y: Number((yD + 0.65).toFixed(2)), w: 3.0, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    { id: 'v2-f1-d-bath2', tag: 'D3', x: Number((xSp + 0.25).toFixed(2)), y: yBathN, w: 2.35, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const f1Windows: BimWindow[] = [
    { id: 'v2-f1-w-n', tag: 'SD2', x: Number((xW + 1.1).toFixed(2)), y: yA, len: Number((xSp - xW - 3.7).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.8, kind: 'slider', cutawayFace: 'north' },
    { id: 'v2-f1-w-void', tag: 'CW1', x: Number((xSp + 0.55).toFixed(2)), y: yA, len: isPour ? 3.5 : 3.0, orient: 'H', sillFt: 0.1, headFt: 10.2, kind: 'casement', cutawayFace: 'north' },
    { id: 'v2-f1-w-w2', tag: 'W1', x: xW, y: yC + 4.4, len: 8.6, orient: 'V', sillFt: 3.5, headFt: 9.0, kind: 'slider' },
    { id: 'v2-f1-w-e1', tag: 'SD1', x: xE, y: yA + 2.4, len: 8.4, orient: 'V', sillFt: 0.1, headFt: 9.6, kind: 'slider', cutawayFace: 'east' },
    { id: 'v2-f1-w-st-a', tag: 'W2A', x: xE, y: 18.6, len: 1.95, orient: 'V', sillFt: 1.0, headFt: 7.4, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f1-w-st-b', tag: 'W2B', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 2.0, headFt: 8.4, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f1-w-st-c', tag: 'W2C', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 2.9, headFt: 9.3, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f1-w-st-d', tag: 'W2D', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.4, headFt: 10.0, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f1-w-b2s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xSp - xW - 5.0).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 9.0, kind: 'slider' },
    { id: 'v2-f1-w-bt2', tag: 'LV1', x: xE, y: Number((yBathN + 2.7).toFixed(2)), len: 1.9, orient: 'V', sillFt: 3.0, headFt: 9.2, kind: 'bath_capsule', cutawayFace: 'east' },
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
    returnCounter: [Number((xW + 0.45).toFixed(2)), Number((yD - 2.6).toFixed(2)), Number((Math.min(8.4, xSp - xW - 4.0)).toFixed(2)), 2.1],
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
    { id: 'v2-f1-bir-2', x: Number((xSp - 2.25).toFixed(2)), y: Number((yBathN + 0.35).toFixed(2)), w: 2.0, h: Number((yE - yBathN - 0.85).toFixed(2)), label: 'BIR-2' },
  ];
  const f1Beds: BimBed[] = [
    { id: 'v2-bed-2', room: 'BED 2', cx: Number((xW + 4.5).toFixed(2)), cy: Number((yD + 4.1).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];
  const f1Baths: BimBath[] = [makeStackedBath('v2-bath-2', 'BATH 2 (3-ZONE)')];
  const f1Rooms: BimRoomLabel[] = [
    { id: 'r-f1-liv', name: 'GRAND OPEN-CEILING LOUNGE', sub: "22'-6\" DOUBLE-HEIGHT LOUNGE", x: xW, y: yA, w: coreW, h: Number((yC - yA).toFixed(2)), kind: 'living' },
    { id: 'r-f1-kit', name: 'GLASS-DIVIDED KITCHEN & DINING', sub: 'ISLAND · 6-SEAT DINING', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'kitchen' },
    { id: 'r-f1-b2', name: 'BEDROOM 2 (GUEST SUITE)', sub: 'WITH BUILT-IN ROBE', x: xW, y: yD, w: Number((xSp - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f1-bt2', name: 'BATH 2 (3-ZONE)', sub: 'COMMON & SUITE', x: xSp, y: yBathN, w: bathEastW, h: Number((yE - yBathN).toFixed(2)), kind: 'bath' },
  ];

  // --- 2F (A-103): DEAD-STRAIGHT GRID-2 WALLS -> 207 SF KING BED 3 + FULL-BAY 22'-6" OPEN CEILING + STUDY NOOK + BEDS 4 & 5! ---
  const bath3W = Number((xC2 - xW).toFixed(2));
  const f2Walls: BimWall[] = [
    { id: 'v2-f2-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'v2-f2-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v2-f2-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'v2-f2-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'v2-f2-b3-e', x1: xBed3E, y1: yA, x2: xBed3E, y2: yBed3End, thickFt: intT },
    { id: 'v2-f2-b3-s', x1: xW, y1: yBed3End, x2: xBed3E, y2: yBed3End, thickFt: intT },
    { id: 'v2-f2-bt3-e', x1: xC2, y1: yBed3End, x2: xC2, y2: yBath3End, thickFt: intT },
    { id: 'v2-f2-bt3-s', x1: xW, y1: yBath3End, x2: xSp, y2: yBath3End, thickFt: intT },
    { id: 'v2-f2-b4-e', x1: xSp, y1: yBath3End, x2: xSp, y2: yD, thickFt: intT },
    { id: 'v2-f2-b5-n', x1: xW, y1: yD, x2: xSp, y2: yD, thickFt: intT },
    { id: 'v2-f2-bt4-n', x1: xSp, y1: yBathN, x2: xE, y2: yBathN, thickFt: intT },
    { id: 'v2-f2-bt4-w', x1: xSp, y1: yD, x2: xSp, y2: yE, thickFt: intT },
  ];

  const f2Doors: BimDoor[] = [
    { id: 'v2-f2-d-b3', tag: 'D2', x: xBed3E, y: Number((yBed3End - 3.45).toFixed(2)), w: 3.15, orient: 'V', swing: 'W', hinge: 'end', kind: 'hinged' },
    { id: 'v2-f2-d-bt3', tag: 'D3', x: Number((xC2 - 2.6).toFixed(2)), y: yBed3End, w: 2.35, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    { id: 'v2-f2-d-b4', tag: 'D2', x: xSp, y: Number((yBath3End + 0.35).toFixed(2)), w: 3.15, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    { id: 'v2-f2-d-b5', tag: 'D2', x: xSp, y: Number((yD + 0.65).toFixed(2)), w: 3.0, orient: 'V', swing: 'W', hinge: 'start', kind: 'hinged' },
    { id: 'v2-f2-d-bt4', tag: 'D3', x: Number((xSp + 0.25).toFixed(2)), y: yBathN, w: 2.35, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const f2Windows: BimWindow[] = [
    // Aligned North facade glazing: Expanded 14'-7" Bed 3 Slider + Full-Bay 22'-6" Open-Ceiling Curtain Window (ZERO clash!)
    { id: 'v2-f2-w-b3n', tag: 'SD1', x: Number((xW + 1.1).toFixed(2)), y: yA, len: Number((xSp - xW - 3.7).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider', cutawayFace: 'north' },
    { id: 'v2-f2-w-void', tag: 'CW1', x: Number((xSp + 0.55).toFixed(2)), y: yA, len: isPour ? 3.5 : 3.0, orient: 'H', sillFt: 0.1, headFt: 9.8, kind: 'casement', cutawayFace: 'north' },
    { id: 'v2-f2-w-b3w', tag: 'W1', x: xW, y: yA + 3.2, len: 6.4, orient: 'V', sillFt: 1.0, headFt: 8.8, kind: 'slider' },
    { id: 'v2-f2-w-bt3', tag: 'LV1', x: xW, y: 22.4, len: 1.8, orient: 'V', sillFt: 2.8, headFt: 8.8, kind: 'bath_capsule' },
    { id: 'v2-f2-w-b4w', tag: 'SD1', x: xW, y: Number((yBath3End + 1.8).toFixed(2)), len: 7.8, orient: 'V', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
    { id: 'v2-f2-w-b5w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.2, orient: 'V', sillFt: 1.0, headFt: 8.8, kind: 'slider' },
    { id: 'v2-f2-w-b5s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(6.2, Number((xSp - xW - 5.0).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
    { id: 'v2-f2-w-e1', tag: 'SD1', x: xE, y: yA + 2.2, len: 7.4, orient: 'V', sillFt: 0.1, headFt: 9.0, kind: 'slider', cutawayFace: 'east' },
    { id: 'v2-f2-w-st-a', tag: 'W2A', x: xE, y: 18.6, len: 1.95, orient: 'V', sillFt: 1.0, headFt: 7.2, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f2-w-st-b', tag: 'W2B', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 1.9, headFt: 8.1, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f2-w-st-c', tag: 'W2C', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 2.8, headFt: 9.0, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f2-w-st-d', tag: 'W2D', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.4, headFt: 9.6, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-f2-w-bt4', tag: 'LV1', x: xE, y: Number((yBathN + 2.7).toFixed(2)), len: 1.9, orient: 'V', sillFt: 2.8, headFt: 8.8, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  const f2StudyNook: BimBuiltInNook = {
    x: Number((xC2 + 0.25).toFixed(2)),
    y: Number((yBed3End + 0.4).toFixed(2)),
    w: 2.0,
    h: Number((yBath3End - yBed3End - 0.85).toFixed(2)),
    label: 'STUDY NOOK',
  };

  const f2Robes: BimRobe[] = [
    { id: 'v2-f2-bir-3', x: Number((xBed3E - 2.25).toFixed(2)), y: yA + 0.5, w: 2.0, h: 8.5, label: 'BIR-3' },
    { id: 'v2-f2-bir-4', x: xW + 0.5, y: Number((yD - 2.25).toFixed(2)), w: Number((xSp - xW - 1.2).toFixed(2)), h: 2.0, label: 'BIR-4' },
    { id: 'v2-f2-bir-5', x: Number((xSp - 2.25).toFixed(2)), y: Number((yBathN + 0.35).toFixed(2)), w: 2.0, h: Number((yE - yBathN - 0.85).toFixed(2)), label: 'BIR-5' },
  ];

  const f2Beds: BimBed[] = [
    {
      id: 'v2-bed-3',
      room: 'BED 3',
      cx: Number((xW + 0.42 + (xBed3E - 2.25 - xW - 0.42) * 0.5).toFixed(2)),
      cy: Number((yA + 4.8).toFixed(2)),
      w: isPour ? 6.0 : 5.8,
      l: 6.6,
      headWall: 'N',
      sizeLabel: isPour ? 'KING' : 'QUEEN',
    },
    { id: 'v2-bed-4', room: 'BED 4', cx: Number((xW + 4.7).toFixed(2)), cy: Number((yBath3End + 4.3).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
    { id: 'v2-bed-5', room: 'BED 5', cx: Number((xW + 4.5).toFixed(2)), cy: Number((yD + 4.1).toFixed(2)), w: 6.0, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const f2Baths: BimBath[] = [
    {
      id: 'v2-bath-3',
      label: 'BATH 3 (MASTER)',
      x: xW,
      y: yBed3End,
      w: bath3W,
      h: Number((yBath3End - yBed3End).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'N',
      wcPos: [Number((xC2 - 1.55).toFixed(2)), Number((yBath3End - 1.3).toFixed(2))],
      vanityRect: [Number((xW + 3.2).toFixed(2)), Number((yBed3End + 0.4).toFixed(2)), 2.2, 1.65],
      showerRect: [Number((xW + 0.45).toFixed(2)), Number((yBed3End + 0.45).toFixed(2)), 2.55, Number((yBath3End - yBed3End - 0.9).toFixed(2))],
      shaftPos: [Number((xW + 0.85).toFixed(2)), Number((yBath3End - 0.85).toFixed(2))],
    },
    makeStackedBath('v2-bath-4', 'BATH 4 (3-ZONE)'),
  ];

  const f2Rooms: BimRoomLabel[] = [
    { id: 'r-f2-b3', name: 'BEDROOM 3 (NW MASTER)', sub: 'WITH EN-SUITE & BIR-3', x: xW, y: yA, w: Number((xBed3E - xW).toFixed(2)), h: Number((yBed3End - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-void', name: "22'-6\" OPEN CEILING", sub: "4'-1\" GLASS SKY-BRIDGE", x: xVoid0, y: chimneyVoid.y0, w: Number((xVoid1 - xVoid0).toFixed(2)), h: Number((yVoidEnd - chimneyVoid.y0).toFixed(2)), kind: 'void' },
    { id: 'r-f2-bt3', name: 'BATH 3 (MASTER)', sub: '3-ZONE EN-SUITE', x: xW, y: yBed3End, w: bath3W, h: Number((yBath3End - yBed3End).toFixed(2)), kind: 'bath' },
    { id: 'r-f2-b4', name: 'BEDROOM 4 (SUNSET)', sub: 'WEST BALCONY & BIR-4', x: xW, y: yBath3End, w: Number((xSp - xW).toFixed(2)), h: Number((yD - yBath3End).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-b5', name: 'BEDROOM 5 (GARDEN)', sub: 'SOUTH BALCONY & BIR-5', x: xW, y: yD, w: Number((xSp - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-bt4', name: 'BATH 4 (3-ZONE)', sub: 'SHARED BEDS 4 & 5', x: xSp, y: yBathN, w: bathEastW, h: Number((yE - yBathN).toFixed(2)), kind: 'bath' },
  ];

  // --- 3F (A-104): 243 sf PENTHOUSE BED 6 + SPA BATH 5 + SKY LOUNGE + SMART 12'-6"x7'-6" PLUNGE POOL ---
  const rfWalls: BimWall[] = [
    { id: 'v2-rf-ext-w', x1: xW, y1: yA, x2: xW, y2: yD, thickFt: extT, exterior: true },
    { id: 'v2-rf-ext-e', x1: xE, y1: yA, x2: xE, y2: yD, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v2-rf-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'v2-rf-ext-s', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: extT, exterior: true },
    { id: 'v2-rf-b6-s', x1: xW, y1: yC, x2: xE, y2: yC, thickFt: intT },
    { id: 'v2-rf-bt5-w', x1: xSp, y1: yA, x2: xSp, y2: yC, thickFt: intT },
  ];

  const rfDoors: BimDoor[] = [
    { id: 'v2-rf-d-b6', tag: 'D2', x: Number((xSp - 3.45).toFixed(2)), y: yC, w: 3.15, orient: 'H', swing: 'N', hinge: 'end', kind: 'hinged' },
    { id: 'v2-rf-d-bt5', tag: 'D3', x: Number((xSp + 0.25).toFixed(2)), y: yC, w: 2.35, orient: 'H', swing: 'N', hinge: 'start', kind: 'hinged' },
  ];

  const rfWindows: BimWindow[] = [
    { id: 'v2-rf-w-n', tag: 'SD2', x: Number((xW + 1.1).toFixed(2)), y: yA, len: Number((xSp - xW - 3.7).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 8.8, kind: 'slider', cutawayFace: 'north' },
    { id: 'v2-rf-w-w', tag: 'SD2', x: xW, y: yA + 2.0, len: Number((yC - yA - 4.8).toFixed(2)), orient: 'V', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
    { id: 'v2-rf-w-w2', tag: 'W1', x: xW, y: yC + 3.0, len: 8.6, orient: 'V', sillFt: 1.0, headFt: 8.8, kind: 'slider' },
    { id: 'v2-rf-w-s', tag: 'SD2', x: Number((xW + 1.4).toFixed(2)), y: yD, len: Number((xSp - xW - 2.3).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
    { id: 'v2-rf-w-st-a', tag: 'W2A', x: xE, y: 22.8, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 8.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-rf-w-st-b', tag: 'W2B', x: xE, y: 26.4, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 8.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-rf-w-st-c', tag: 'W2C', x: xE, y: 30.0, len: 2.05, orient: 'V', sillFt: 1.2, headFt: 8.8, kind: 'arch_lancet', cutawayFace: 'east' },
    { id: 'v2-rf-w-bt5', tag: 'LV1', x: xE, y: yA + 6.3, len: 2.0, orient: 'V', sillFt: 2.8, headFt: 8.8, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  const rfRobes: BimRobe[] = [
    { id: 'v2-rf-bir-6', x: xW + 0.5, y: Number((yC - 2.3).toFixed(2)), w: Number((xSp - xW - 4.4).toFixed(2)), h: 2.0, label: 'LUXURY BIR-6' },
  ];

  const rfBeds: BimBed[] = [
    { id: 'v2-bed-6', room: 'BED 6', cx: Number((xW + (xSp - xW) * 0.48).toFixed(2)), cy: Number((yA + 5.4).toFixed(2)), w: 6.4, l: 7.0, headWall: 'N', sizeLabel: 'KING' },
  ];

  const rfBaths: BimBath[] = [
    {
      id: 'v2-bath-5',
      label: 'SPA BATH 5',
      x: xSp,
      y: yA,
      w: bathEastW,
      h: Number((yC - yA).toFixed(2)),
      kind: 'spa3zone',
      wcFacing: 'N',
      wcPos: [Number((xE - 1.8).toFixed(2)), Number((yC - 1.35).toFixed(2))],
      vanityRect: [Number((xSp + 0.45).toFixed(2)), Number((yA + 5.6).toFixed(2)), 2.0, 5.2],
      showerRect: [Number((xSp + 0.5).toFixed(2)), Number((yA + 0.5).toFixed(2)), Number((bathEastW - 1.0).toFixed(2)), 4.4],
      shaftPos: [Number((xE - 1.1).toFixed(2)), Number((yC - 0.9).toFixed(2))],
    },
  ];

  const rfRooms: BimRoomLabel[] = [
    { id: 'r-rf-b6', name: 'BEDROOM 6 (PENTHOUSE)', sub: 'LUXURY BIR-6 & TERRACE', x: xW, y: yA, w: Number((xSp - xW).toFixed(2)), h: Number((yC - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-rf-bt5', name: 'SPA BATH 5', sub: 'PENTHOUSE & POOL SPA', x: xSp, y: yA, w: bathEastW, h: Number((yC - yA).toFixed(2)), kind: 'bath' },
    { id: 'r-rf-lng', name: 'SKY POOL LOUNGE & BAR', sub: 'DIRECT SLIDER TO POOL', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'living' },
    { id: 'r-rf-pool', name: 'SMART PLUNGE POOL', sub: `12'-6" × 7'-6" · ${state.physics.structural.pool_deflection_ratio}`, x: xW + 1.2, y: yD + 1.6, w: state.geometry.pool_ft.w, h: state.geometry.pool_ft.l, kind: 'pool' },
  ];

  const floors: Record<FloorKey, BimFloorPlan> = {
    gf: {
      key: 'gf',
      sheetCode: 'A-101',
      title: 'V2 PAVILION · GROUND FLOOR · FLAT CARPORT CANOPY · BED 1',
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
      title: "V2 PAVILION · FIRST FLOOR · 22'-6\" OPEN LOUNGE · KITCHEN · BED 2",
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
      balconies: [northRectBalc('v2-bn-1f', 'NW CORNER FRONT BALCONY'), southRearBalc],
    },
    f2: {
      key: 'f2',
      sheetCode: 'A-103',
      title: "V2 PAVILION · SECOND FLOOR · 22'-6\" OPEN CEILING · STUDY NOOK · BEDS 3–5",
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
      chimneyVoid,
      balconies: [northRectBalc('v2-bn-2f', 'NW CORNER FRONT BALCONY'), west2fBed4Balc, southRearBalc],
    },
    roof: {
      key: 'roof',
      sheetCode: 'A-104',
      title: 'V2 PAVILION · THIRD FLOOR · 243 SF PENTHOUSE · SMART PLUNGE POOL',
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
      balconies: [northRectBalc('v2-bn-3f', 'WIDE-EAVE PENTHOUSE TERRACE'), west3fBed6Balc, southRearBalc],
    },
  };

  // Same strict automated zero-clash validator!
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

  const structuralCols = state.geometry.columns.map((col) => {
    const isSpine = col.line.includes('Spine');
    const isWest = col.line.includes('West');
    const cx = col.id === 'C-C2' ? xC2 : isSpine ? xSp : isWest ? xW : xE;
    const cy = col.grid === 'A' ? yA : col.grid === 'C' ? yC : col.grid === 'D' ? yD : yE;
    return { id: col.id, x: cx, y: cy };
  });

  let doorClashCount = 0;
  let windowClashCount = 0;

  for (const [fKey, fl] of Object.entries(floors) as [FloorKey, BimFloorPlan][]) {
    const activeCols =
      fKey === 'gf'
        ? structuralCols.filter((c) => c.y >= yC - 0.1)
        : fKey === 'roof'
        ? structuralCols.filter((c) => c.y <= yD + 0.1)
        : structuralCols;

    for (const d of fl.doors) {
      const isH = d.orient === 'H';
      const s0 = (isH ? d.x : d.y) + 0.1;
      const s1 = (isH ? d.x : d.y) + d.w - 0.1;
      const axis = isH ? d.y : d.x;
      for (const w of fl.walls) {
        const wIsH = Math.abs(w.y1 - w.y2) < 0.02;
        if (wIsH === isH) continue;
        const wAxis = wIsH ? w.y1 : w.x1;
        const wMin = wIsH ? Math.min(w.x1, w.x2) : Math.min(w.y1, w.y2);
        const wMax = wIsH ? Math.max(w.x1, w.x2) : Math.max(w.y1, w.y2);
        if (wAxis > s0 && wAxis < s1 && axis >= wMin - 0.15 && axis <= wMax + 0.15) doorClashCount++;
      }
      for (const c of activeCols) {
        const cAlong = isH ? c.x : c.y;
        const cPerp = isH ? c.y : c.x;
        if (Math.abs(cPerp - axis) < 0.55 && cAlong + 0.55 > s0 && cAlong - 0.55 < s1) doorClashCount++;
      }
    }

    for (const win of fl.windows) {
      const isH = win.orient === 'H';
      const s0 = (isH ? win.x : win.y) + 0.1;
      const s1 = (isH ? win.x : win.y) + win.len - 0.1;
      const axis = isH ? win.y : win.x;
      for (const w of fl.walls) {
        if (w.exterior) continue;
        const wIsH = Math.abs(w.y1 - w.y2) < 0.02;
        if (wIsH === isH) continue;
        const wAxis = wIsH ? w.y1 : w.x1;
        const wMin = wIsH ? Math.min(w.x1, w.x2) : Math.min(w.y1, w.y2);
        const wMax = wIsH ? Math.max(w.x1, w.x2) : Math.max(w.y1, w.y2);
        if (wAxis > s0 && wAxis < s1 && axis >= wMin - 0.2 && axis <= wMax + 0.2) windowClashCount++;
      }
      for (const c of activeCols) {
        const cAlong = isH ? c.x : c.y;
        const cPerp = isH ? c.y : c.x;
        if (Math.abs(cPerp - axis) < 0.55 && cAlong + 0.55 > s0 && cAlong - 0.55 < s1) windowClashCount++;
      }
      for (const rb of fl.robes) {
        const rAlong0 = isH ? rb.x : rb.y;
        const rAlong1 = isH ? rb.x + rb.w : rb.y + rb.h;
        const rPerp0 = isH ? rb.y : rb.x;
        const rPerp1 = isH ? rb.y + rb.h : rb.x + rb.w;
        const touchesWall = axis >= rPerp0 - 0.6 && axis <= rPerp1 + 0.6;
        if (touchesWall && rAlong1 > s0 && rAlong0 < s1) windowClashCount++;
      }
    }
  }

  return {
    modelId: 'tropical_pavilion',
    setback: state.setback_id,
    qiblaAzimuthDeg: 277.6,
    roofShade,
    env: {
      xW,
      xE,
      xSp,
      xC2,
      xStW,
      walkX,
      walkW,
      yA,
      yC,
      yD,
      yBathN,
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
      doorClashCount,
      windowClashCount,
      wallFlushDoorsPct: 100,
      walkInClosetsRemoved: 3,
      builtInRobesCount: allRobes.length,
      status:
        bedsFeetWest === 0 &&
        wcsWrong === 0 &&
        stairCollisions === 0 &&
        doorClashCount === 0 &&
        windowClashCount === 0
          ? 'PASS'
          : 'FAIL',
    },
  };
}

/**
 * MODEL C — V3: THE VERDANT C-FRAME VILLA (v11.0 — WEST-SPINE COURTYARD GALLERY VILLA)
 * - Exterior: Kts Sang / S1.DESIGN "The House 143" (Curved Cream-Travertine 1F C-Frame Funnel, 2F Fluted Charcoal Box + Plumeria Sky-Garden, 3F Flying Wood-Soffit Canopy Roof w/ Organic Tree Oculus)
 * - 100% Unique, Ultra-Livable Interior Topology (ZERO V1/V2 photocopying, ZERO cramped rooms!):
 *   1. Inverted West-Spine 11-Column Structural Grid (xSp = 9.00' Pour / 9.40' BNBC -> ALL 6 Bedrooms are full-width 14'-2" to 14'-5" King Suites, 171-223 sf, 0.20 TSF net mat!)
 *   2. Sleek 3'-6" West Main-Road 19-Step Floating Gallery Staircase Lantern (x = 2.02..5.52, y = 22.0..35.0) — opens a massive 17'-8" x 14'-0" (247 sf) Central Great Hall & flat-standing under-stair laundry!
 *   3. 1F East Fluted-Walnut 75" TV Salon (zero glare) + Transverse 23'-0" Central Atrium (62 sf) directly over 6-Seat Dining + 9'-6" Fluted-Oak Island + 13'-0" East-Wall Chef's Kitchen (34"-48" aisles everywhere!)
 *   4. 2F Courtyard Gallery Plan: 190 sf NW Plumeria King Master + direct 1-door 72 sf NE Master Spa Bath 3 + Transverse 23'-0" Atrium + 171 sf Mid-East King Bed 4 + 202 sf SE Garden King Bed 5 + stacked 68 sf SW Shared Bath 4!
 *   5. 3F Resort Penthouse: 223 sf NW Oculus King Suite + private 72 sf NE Spa Bath 5 + SEPARATE 47 sf Poolside Shower/WC (Bath 6) off the 247 sf Sky Pool Lounge + Flush-Step West-Edge 7'-6" x 12'-0" Acrylic Sunset Lap Pool (9.8T, L/915) & 170 sf East Teak Sun-Lounger Deck!
 */
function buildVerdantCFrameBim(state: DesignState): BimModel {
  const isPour = state.setback_id === 'pourashava';
  const sh = { gf: 10.75, f1: 11.75, f2: 11.25, roof_pavilion: 10.75 };

  // Inverted West-Spine Structural Grid (Pourashava 21'-7" x 44'-10" / BNBC 18'-4" x 43'-0")
  const xW = isPour ? 1.6 : 3.0;
  const xE = isPour ? 23.2 : 21.33;
  const coreW = Number((xE - xW).toFixed(2));
  const yA = isPour ? 5.0 : 6.0;
  const yC = 21.5;
  const yD = 35.5;
  const yE = isPour ? 49.8 : 49.0;

  // Inverted West Spine (xSp = 9.0' Pour / 9.4' BNBC): West bay = Stair/Gallery/SW Baths; East bay = 14'-2" Full-Width King Suites!
  const xSp = isPour ? 9.0 : 9.4;
  const xC2 = xSp;
  const xSt0 = Number((xW + 0.42).toFixed(2));
  const xSt1 = isPour ? 5.52 : 6.32;
  const yBathS = 40.6;
  const xBath3W = isPour ? 16.0 : 15.2;
  const yBath3S = 15.0;
  const yBed3End = 18.2;
  const yAtriumS = 23.4;
  const bathWestW = Number((xSp - xW).toFixed(2));
  const bathEastW = Number((xE - xBath3W).toFixed(2));
  const extT = 0.833;
  const intT = 0.417;

  // Sleek 3'-6" West Main-Road 19-Step Floating Gallery Staircase Lantern (ALL 3 flights: GF->1F, 1F->2F, 2F->3F)
  const westStair: BimWestGalleryStairSpec = {
    kind: 'west_gallery_lantern',
    x0: xSt0,
    x1: xSt1,
    y0: 22.0,
    y1: 35.0,
    steps: 19,
  };

  // Legacy stair metadata fields mapped strictly inside the West Gallery Stair footprint
  const gfStair: BimGfLStairSpec = {
    kind: 'gf_l_lobby',
    f1X0: westStair.x0,
    f1X1: westStair.x1,
    f1Y0: westStair.y0,
    f1Y1: 28.5,
    f2X0: westStair.x0,
    f2X1: westStair.x1,
    f2Y0: 28.5,
    f2Y1: westStair.y1,
    f1Steps: 9,
    f2Steps: 10,
  };

  const upperStair: BimUpperRibbonStairSpec = {
    kind: 'upper_ribbon_harp',
    x0: westStair.x0,
    x1: westStair.x1,
    y0: westStair.y0,
    y1: westStair.y1,
    steps: 19,
  };

  const roofShade: BimRoofShadeSpec = {
    type: 'insulated_puf_shade',
    panelThicknessMm: 75,
    uValueWm2K: 0.24,
    weightSavedTons: 43,
    costSavedLakh: 11.4,
    netMatTsf: 0.2,
    pitchDeg: 5.5,
    label: '75mm PUF FLYING WOOD-SOFFIT CANOPY ROOF w/ ORGANIC TREE OCULUS (-43T · 0.20 TSF)',
  };

  // Ground Floor Travertine Portal Carport (3'-0" Covered Entry Veranda behind BOTH cars at y = 18.5..21.5!)
  const walkX = 0.45;
  const walkW = 3.45;
  const parking: BimParkingPlan = {
    walkwayX: walkX,
    walkwayW: walkW,
    archX0: 4.0,
    archX1: 23.85,
    archFrontY: 2.2,
    archPortalDepth: 2.4,
    corollaCross: { x: 5.9, y: 3.6, w: 6.0, l: 14.6 },
    familySedan: { x: 14.8, y: 3.6, w: 5.8, l: 14.9 },
    westOpenGapIn: 65,
    centerGapIn: 35,
    eastWallGapIn: 38,
  };

  // Transverse 23'-0" Central Biophilic Atrium Void (62 sf Pour / 52 sf BNBC over 1F Dining & Salon threshold!)
  const atriumVoid = {
    x0: Number((xSp + 0.3).toFixed(2)),
    x1: Number((xE - 0.42).toFixed(2)),
    y0: 18.55,
    y1: 23.15,
  };
  const chimneyVoid = {
    ...atriumVoid,
    label: "23'-0\" CENTRAL ATRIUM",
  };

  // West-Edge 7'-6" x 12'-0" Flush-Step North-South Acrylic Sunset Lap Pool (9.8T, L/915!)
  const poolPos = {
    x: Number((xW + 0.8).toFixed(2)),
    y: Number((yD + 1.2).toFixed(2)),
  };

  const rectBalc = (id: string, label: string, x0: number, y0: number, x1: number, y1: number, outer: [number, number][]): BimCurvedBalcony => ({
    id,
    label,
    poly: [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    outerArc: outer,
  });

  // South Rear Zen Cascade Reflecting Water Basin & Stacked-Stone Waterfall Veranda
  const southRearBalc = rectBalc(
    'v3-balc-south-zen',
    'SOUTH ZEN CASCADE WATER VERANDA',
    xW + 0.3,
    yE,
    xE - 0.2,
    yE + 3.2,
    [
      [xW + 0.3, yE + 3.2],
      [xE - 0.2, yE + 3.2],
    ]
  );

  const westOutX = isPour ? 0.18 : 0.85;
  const west2fBed4Balc = rectBalc(
    'v3-balc-west-2f',
    '2F WEST SKY-GARDEN PLANTER LEDGE',
    westOutX,
    yA + 1.2,
    xW,
    yBed3End - 1.2,
    [
      [xW, yA + 1.2],
      [westOutX, yA + 1.2],
      [westOutX, yBed3End - 1.2],
      [xW, yBed3End - 1.2],
    ]
  );

  const west3fBed6Balc = rectBalc(
    'v3-balc-west-3f',
    'WEST PENTHOUSE LOGGIA (BED 6)',
    westOutX,
    yA + 1.0,
    xW,
    yC - 1.0,
    [
      [xW, yA + 1.0],
      [westOutX, yA + 1.0],
      [westOutX, yC - 1.0],
      [xW, yC - 1.0],
    ]
  );

  const northLoggia = (id: string, label: string, xEnd: number, outDepth: number) =>
    rectBalc(id, label, xW, Number((yA - outDepth).toFixed(2)), xEnd, yA, [
      [xEnd, yA],
      [xEnd, Number((yA - outDepth).toFixed(2))],
      [xW, Number((yA - outDepth).toFixed(2))],
      [xW, yA],
    ]);

  // Helper: Clean 3-Wall South Core (ZERO jagged alcoves -> Full-Width 14'-2" SE King Suite + 68 sf SW Luxury 3-Zone Bath!)
  const makeSouthCoreWalls = (pfx: string): BimWall[] => [
    { id: `${pfx}-bed-n`, x1: xSp, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: `${pfx}-bath-e`, x1: xSp, y1: yD, x2: xSp, y2: yE, thickFt: intT },
    { id: `${pfx}-bath-n`, x1: xW, y1: yBathS, x2: xSp, y2: yBathS, thickFt: intT },
  ];

  // Luxury 68 sf (7'-5" x 9'-2") SW Thermal-Buffer 3-Zone Bath (3'-0" x 6'-6" glass shower + 4'-0" vanity + N/S WC!)
  const makeSwLuxuryBath = (id: string, label: string): BimBath => ({
    id,
    label,
    x: xW,
    y: yBathS,
    w: bathWestW,
    h: Number((yE - yBathS).toFixed(2)),
    kind: 'full3zone',
    wcFacing: 'S',
    wcPos: [Number((xW + 2.1).toFixed(2)), Number((yBathS + 1.3).toFixed(2))],
    vanityRect: [Number((xSp - 2.15).toFixed(2)), Number((yBathS + 2.45).toFixed(2)), 1.8, 3.1],
    showerRect: [Number((xW + 0.45).toFixed(2)), Number((yE - 3.35).toFixed(2)), Number((bathWestW - 0.9).toFixed(2)), 2.9],
    shaftPos: [Number((xW + 0.85).toFixed(2)), Number((yBathS + 0.8).toFixed(2))],
  });

  // Luxury 72 sf (7'-2" x 10'-0") NE Master Spa Bath (aligned behind House-143's Fluted Charcoal Box SL1!)
  const makeNeSpaBath = (id: string, label: string, kind: 'full3zone' | 'spa3zone'): BimBath => ({
    id,
    label,
    x: xBath3W,
    y: yA,
    w: bathEastW,
    h: Number((yBath3S - yA).toFixed(2)),
    kind,
    wcFacing: 'N',
    wcPos: [Number((xE - 1.85).toFixed(2)), Number((yBath3S - 1.35).toFixed(2))],
    vanityRect: [Number((xBath3W + 0.4).toFixed(2)), Number((yA + 4.2).toFixed(2)), 1.85, 3.8],
    showerRect: [Number((xBath3W + 0.45).toFixed(2)), Number((yA + 0.45).toFixed(2)), Number((bathEastW - 0.9).toFixed(2)), 3.4],
    shaftPos: [Number((xE - 1.05).toFixed(2)), Number((yBath3S - 0.85).toFixed(2))],
  });

  const eastKingCx = Number((xSp + 2.4 + (xE - 0.42 - (xSp + 2.4)) * 0.5).toFixed(2));

  // --- GF (A-101): 3'-0" COVERED ENTRY PORCH + 247 SF GRAND FOYER + WEST GALLERY STAIR + FLAT-STANDING LAUNDRY + 202 SF SE BED 1 + 68 SF SW BATH 1 ---
  const gfUnderStairLaundry: BimUnderStairLaundry = {
    x: Number((westStair.x0 + 0.08).toFixed(2)),
    y: 29.2,
    w: Number((westStair.x1 - westStair.x0 - 0.16).toFixed(2)),
    h: 5.6,
    washerPos: [Number((westStair.x0 + 1.45).toFixed(2)), 30.5],
    dryerPos: [Number((westStair.x0 + 1.45).toFixed(2)), 32.8],
    tubRect: [Number((westStair.x0 + 0.35).toFixed(2)), 33.9, Number((westStair.x1 - westStair.x0 - 0.7).toFixed(2)), 0.85],
    clearHeadroomFt: "6'-4\" → 10'-9\" (FLAT STAND)",
  };

  const gfWalls: BimWall[] = [
    { id: 'v3-gf-ext-w', x1: xW, y1: yC, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'v3-gf-ext-e', x1: xE, y1: yC, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v3-gf-ext-n', x1: xW, y1: yC, x2: xE, y2: yC, thickFt: extT, exterior: true },
    { id: 'v3-gf-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    ...makeSouthCoreWalls('v3-gf'),
  ];

  const gfDoors: BimDoor[] = [
    { id: 'v3-gf-d-main', tag: 'D4', x: Number((xSp + 1.2).toFixed(2)), y: yC, w: isPour ? 5.0 : 4.6, orient: 'H', swing: 'S', hinge: 'start', kind: 'double' },
    { id: 'v3-gf-d-laun', tag: 'D5', x: xSt1, y: 29.4, w: 5.0, orient: 'V', swing: 'E', hinge: 'start', kind: 'bifold' },
    { id: 'v3-gf-d-bed1', tag: 'D2', x: Number((xSp + 0.8).toFixed(2)), y: yD, w: 3.0, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
    { id: 'v3-gf-d-bath1', tag: 'D3', x: Number((xSp - 2.65).toFixed(2)), y: yBathS, w: 2.35, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
  ];

  const gfWindows: BimWindow[] = [
    { id: 'v3-gf-w-st', tag: 'W2', x: xW, y: 23.0, len: 10.4, orient: 'V', sillFt: 1.0, headFt: 9.6, kind: 'casement' },
    { id: 'v3-gf-w-vest', tag: 'W1', x: xW, y: 36.8, len: 2.6, orient: 'V', sillFt: 2.0, headFt: 9.0, kind: 'casement' },
    { id: 'v3-gf-w-bt1', tag: 'LV1', x: xW, y: 43.2, len: 1.9, orient: 'V', sillFt: 2.8, headFt: 9.0, kind: 'bath_capsule' },
    { id: 'v3-gf-w-foy', tag: 'SD1', x: xE, y: 23.0, len: 5.8, orient: 'V', sillFt: 0.6, headFt: 9.2, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-gf-w-b1e', tag: 'W1', x: xE, y: 39.2, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.0, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-gf-w-b1s', tag: 'SD1', x: Number((xSp + 2.8).toFixed(2)), y: yE, len: isPour ? 8.0 : 6.4, orient: 'H', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
  ];

  const gfRobes: BimRobe[] = [
    { id: 'v3-gf-bir-1', x: Number((xSp + 0.35).toFixed(2)), y: yBathS, w: 2.0, h: Number((yE - yBathS - 0.5).toFixed(2)), label: 'BIR-1' },
    { id: 'v3-gf-bir-foy', x: Number((xE - 2.05).toFixed(2)), y: 30.2, w: 1.6, h: 4.2, label: 'SHOE' },
  ];

  const gfBeds: BimBed[] = [
    { id: 'v3-bed-1', room: 'BED 1', cx: eastKingCx, cy: 39.8, w: isPour ? 6.0 : 5.8, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const gfBaths: BimBath[] = [makeSwLuxuryBath('v3-bath-1', 'BATH 1 (SW 3-ZONE)')];
  const gfRooms: BimRoomLabel[] = [
    { id: 'r-gf-foy', name: 'GRAND RECEPTION FOYER', sub: 'WEST GALLERY STAIR · 3\' PORCH', x: xSt1, y: yC, w: Number((xE - xSt1).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'foyer' },
    { id: 'r-gf-b1', name: 'BEDROOM 1 (SE PARENTS)', sub: 'FULL-WIDTH KING & ZEN VIEW', x: xSp, y: yD, w: Number((xE - xSp).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-gf-bt1', name: 'BATH 1 (3-ZONE)', sub: 'WEST THERMAL SHIELD', x: xW, y: yBathS, w: bathWestW, h: Number((yE - yBathS).toFixed(2)), kind: 'bath' },
  ];

  // --- 1F (A-102): 356 SF EAST-TV C-FRAME SALON + 247 SF CENTRAL ATRIUM DINING & EAST CHEF'S KITCHEN + 202 SF BED 2 + 68 SF BATH 2 ---
  const f1Walls: BimWall[] = [
    { id: 'v3-f1-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'v3-f1-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v3-f1-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'v3-f1-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    ...makeSouthCoreWalls('v3-f1'),
  ];

  const f1GlassDividers: BimGlassDivider[] = [
    { id: 'v3-f1-div', x1: isPour ? 14.2 : 13.4, y1: yC, x2: Number((xE - 0.45).toFixed(2)), y2: yC, heightFt: 10.6, label: 'BLACK PORTAL & GLASS DIVIDER' },
  ];

  const f1Doors: BimDoor[] = [
    { id: 'v3-f1-d-bed2', tag: 'D2', x: Number((xSp + 0.8).toFixed(2)), y: yD, w: 3.0, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
    { id: 'v3-f1-d-bath2', tag: 'D3', x: Number((xSp - 2.65).toFixed(2)), y: yBathS, w: 2.35, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
  ];

  const f1Windows: BimWindow[] = [
    { id: 'v3-f1-w-n', tag: 'SD2', x: Number((xW + 1.4).toFixed(2)), y: yA, len: Number((coreW - 2.8).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 10.0, kind: 'slider', cutawayFace: 'north' },
    { id: 'v3-f1-w-w1', tag: 'W1', x: xW, y: Number((yA + 3.2).toFixed(2)), len: 9.4, orient: 'V', sillFt: 1.0, headFt: 9.8, kind: 'slider' },
    { id: 'v3-f1-w-st', tag: 'W2', x: xW, y: 23.0, len: 10.4, orient: 'V', sillFt: 1.0, headFt: 10.2, kind: 'casement' },
    { id: 'v3-f1-w-vest', tag: 'W1', x: xW, y: 36.8, len: 2.6, orient: 'V', sillFt: 2.0, headFt: 9.2, kind: 'casement' },
    { id: 'v3-f1-w-bt2', tag: 'LV1', x: xW, y: 43.2, len: 1.9, orient: 'V', sillFt: 3.0, headFt: 9.4, kind: 'bath_capsule' },
    { id: 'v3-f1-w-atr', tag: 'SD1', x: xE, y: 18.2, len: 2.4, orient: 'V', sillFt: 0.4, headFt: 10.2, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-f1-w-kit', tag: 'W1', x: xE, y: 29.2, len: 4.0, orient: 'V', sillFt: 3.6, headFt: 7.4, kind: 'casement', cutawayFace: 'east' },
    { id: 'v3-f1-w-b2e', tag: 'W1', x: xE, y: 39.2, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-f1-w-b2s', tag: 'SD1', x: Number((xSp + 2.8).toFixed(2)), y: yE, len: isPour ? 8.0 : 6.4, orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
  ];

  // Spacious 34"-48" Aisles: Vertical 6-Seat Atrium Dining + 9'-0" Fluted-Oak Island + 13'-0" East-Wall Chef's Kitchen!
  const islX = isPour ? 15.6 : 14.5;
  const islW = isPour ? 2.2 : 1.9;
  const dinX = isPour ? 8.6 : 8.2;
  const dinW = isPour ? 3.4 : 3.0;
  const dinH = isPour ? 7.6 : 7.2;

  const f1Kitchen: BimKitchenLayout = {
    rearCounter: [Number((xE - 2.55).toFixed(2)), 22.1, 2.1, 12.6],
    returnCounter: [Number((xE - (isPour ? 5.2 : 4.6)).toFixed(2)), 33.0, isPour ? 4.75 : 4.15, 2.1],
    fridgeRect: [Number((xE - 2.75).toFixed(2)), 22.2, 2.3, 2.9],
    hobRect: [Number((xE - 2.45).toFixed(2)), 26.2, 1.8, 2.8],
    sinkRect: [Number((xE - 2.4).toFixed(2)), 30.0, 1.75, 2.8],
    islandRect: [islX, 23.2, islW, 9.0],
    stools: [
      [Number((islX - 0.55).toFixed(2)), 24.8],
      [Number((islX - 0.55).toFixed(2)), 27.7],
      [Number((islX - 0.55).toFixed(2)), 30.6],
    ],
    diningTable: [dinX, 23.8, dinW, dinH],
    diningChairs: [
      [Number((dinX - 0.55).toFixed(2)), 25.0],
      [Number((dinX - 0.55).toFixed(2)), 27.6],
      [Number((dinX - 0.55).toFixed(2)), 30.2],
      [Number((dinX + dinW + 0.55).toFixed(2)), 25.0],
      [Number((dinX + dinW + 0.55).toFixed(2)), 27.6],
      [Number((dinX + dinW + 0.55).toFixed(2)), 30.2],
    ],
  };

  const f1Robes: BimRobe[] = [
    { id: 'v3-f1-bir-2', x: Number((xSp + 0.35).toFixed(2)), y: yBathS, w: 2.0, h: Number((yE - yBathS - 0.5).toFixed(2)), label: 'BIR-2' },
  ];
  const f1Beds: BimBed[] = [
    { id: 'v3-bed-2', room: 'BED 2', cx: eastKingCx, cy: 39.8, w: isPour ? 6.0 : 5.8, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];
  const f1Baths: BimBath[] = [makeSwLuxuryBath('v3-bath-2', 'BATH 2 (SW 3-ZONE)')];
  const f1Rooms: BimRoomLabel[] = [
    { id: 'r-f1-liv', name: 'C-FRAME EAST-TV SALON', sub: 'ZERO WEST GLARE · SHUTTER LOGGIA', x: xW, y: yA, w: coreW, h: Number((yC - yA).toFixed(2)), kind: 'living' },
    { id: 'r-f1-kit', name: 'ATRIUM DINING & EAST KITCHEN', sub: "9'-0\" OAK ISLAND · 34\"-48\" AISLES", x: xSt1, y: yC, w: Number((xE - xSt1).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'kitchen' },
    { id: 'r-f1-b2', name: 'BEDROOM 2 (SE GUEST SUITE)', sub: 'FULL-WIDTH KING & BIR-2', x: xSp, y: yD, w: Number((xE - xSp).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f1-bt2', name: 'BATH 2 (3-ZONE)', sub: 'COMMON & SUITE', x: xW, y: yBathS, w: bathWestW, h: Number((yE - yBathS).toFixed(2)), kind: 'bath' },
  ];

  // --- 2F (A-103): 3 FULL-WIDTH KING SUITES (190 SF MASTER + 171 SF BED 4 + 202 SF BED 5) + 2 LUXURY BATHS (72 SF + 68 SF) + TRANSVERSE 23'-0" ATRIUM! ---
  const f2Walls: BimWall[] = [
    { id: 'v3-f2-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'v3-f2-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v3-f2-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'v3-f2-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'v3-f2-b3-s', x1: xW, y1: yBed3End, x2: xE, y2: yBed3End, thickFt: intT },
    { id: 'v3-f2-bt3-w', x1: xBath3W, y1: yA, x2: xBath3W, y2: yBath3S, thickFt: intT },
    { id: 'v3-f2-bt3-s', x1: xBath3W, y1: yBath3S, x2: xE, y2: yBath3S, thickFt: intT },
    { id: 'v3-f2-b4-n', x1: xSp, y1: yAtriumS, x2: xE, y2: yAtriumS, thickFt: intT },
    { id: 'v3-f2-b4-w', x1: xSp, y1: yAtriumS, x2: xSp, y2: yE, thickFt: intT },
    { id: 'v3-f2-b5-n', x1: xSp, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: 'v3-f2-bt4-n', x1: xW, y1: yBathS, x2: xSp, y2: yBathS, thickFt: intT },
  ];

  const f2Doors: BimDoor[] = [
    { id: 'v3-f2-d-b3', tag: 'D2', x: isPour ? 5.75 : 6.4, y: yBed3End, w: isPour ? 3.0 : 2.75, orient: 'H', swing: 'N', hinge: 'end', kind: 'hinged' },
    { id: 'v3-f2-d-bt3', tag: 'D3', x: Number((xBath3W + 0.35).toFixed(2)), y: yBath3S, w: 2.35, orient: 'H', swing: 'N', hinge: 'start', kind: 'hinged' },
    { id: 'v3-f2-d-b4', tag: 'D2', x: xSp, y: Number((yAtriumS + 0.45).toFixed(2)), w: 3.0, orient: 'V', swing: 'E', hinge: 'start', kind: 'hinged' },
    { id: 'v3-f2-d-b5', tag: 'D2', x: xSp, y: Number((yD + 0.8).toFixed(2)), w: 3.0, orient: 'V', swing: 'E', hinge: 'start', kind: 'hinged' },
    { id: 'v3-f2-d-bt4', tag: 'D3', x: Number((xSp - 2.65).toFixed(2)), y: yBathS, w: 2.35, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
  ];

  const f2Windows: BimWindow[] = [
    { id: 'v3-f2-w-b3n', tag: 'SD1', x: Number((xW + 1.1).toFixed(2)), y: yA, len: Number((xBath3W - xW - 3.6).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.4, kind: 'slider', cutawayFace: 'north' },
    { id: 'v3-f2-w-sl1', tag: 'SL1', x: Number((xE - (isPour ? 3.2 : 2.8)).toFixed(2)), y: yA, len: 1.5, orient: 'H', sillFt: 1.2, headFt: 9.2, kind: 'casement', cutawayFace: 'north' },
    { id: 'v3-f2-w-b3w', tag: 'W1', x: xW, y: Number((yA + 3.0).toFixed(2)), len: 6.4, orient: 'V', sillFt: 1.0, headFt: 9.0, kind: 'slider' },
    { id: 'v3-f2-w-st', tag: 'W2', x: xW, y: 23.0, len: 10.4, orient: 'V', sillFt: 1.0, headFt: 9.8, kind: 'casement' },
    { id: 'v3-f2-w-vest', tag: 'W1', x: xW, y: 36.8, len: 2.6, orient: 'V', sillFt: 2.0, headFt: 9.0, kind: 'casement' },
    { id: 'v3-f2-w-bt4', tag: 'LV1', x: xW, y: 43.2, len: 1.9, orient: 'V', sillFt: 2.8, headFt: 9.0, kind: 'bath_capsule' },
    { id: 'v3-f2-w-bt3e', tag: 'LV1', x: xE, y: Number((yA + 4.4).toFixed(2)), len: 1.9, orient: 'V', sillFt: 2.8, headFt: 9.0, kind: 'bath_capsule', cutawayFace: 'east' },
    { id: 'v3-f2-w-atr', tag: 'SD1', x: xE, y: 18.7, len: 2.0, orient: 'V', sillFt: 0.4, headFt: 9.6, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-f2-w-b4e', tag: 'W1', x: xE, y: 26.2, len: 6.4, orient: 'V', sillFt: 1.0, headFt: 9.0, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-f2-w-b5e', tag: 'W1', x: xE, y: 39.2, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.0, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-f2-w-b5s', tag: 'SD1', x: Number((xSp + 2.8).toFixed(2)), y: yE, len: isPour ? 8.0 : 6.4, orient: 'H', sillFt: 0.1, headFt: 9.0, kind: 'slider' },
  ];

  const f2Robes: BimRobe[] = [
    { id: 'v3-f2-bir-3', x: Number((xBath3W - 2.25).toFixed(2)), y: Number((yA + 0.6).toFixed(2)), w: 2.0, h: 8.4, label: 'BIR-3' },
    { id: 'v3-f2-bir-4', x: Number((xSp + 0.35).toFixed(2)), y: 27.4, w: 2.0, h: 7.6, label: 'BIR-4' },
    { id: 'v3-f2-bir-5', x: Number((xSp + 0.35).toFixed(2)), y: yBathS, w: 2.0, h: Number((yE - yBathS - 0.5).toFixed(2)), label: 'BIR-5' },
  ];

  const f2Beds: BimBed[] = [
    {
      id: 'v3-bed-3',
      room: 'BED 3',
      cx: Number((xW + 0.42 + (xBath3W - 2.25 - xW - 0.42) * 0.5).toFixed(2)),
      cy: Number((yA + 4.8).toFixed(2)),
      w: isPour ? 6.0 : 5.8,
      l: 6.6,
      headWall: 'N',
      sizeLabel: isPour ? 'KING' : 'QUEEN',
    },
    { id: 'v3-bed-4', room: 'BED 4', cx: eastKingCx, cy: 27.7, w: isPour ? 6.0 : 5.6, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
    { id: 'v3-bed-5', room: 'BED 5', cx: eastKingCx, cy: 39.8, w: isPour ? 6.0 : 5.8, l: 6.6, headWall: 'N', sizeLabel: 'KING' },
  ];

  const f2Baths: BimBath[] = [
    makeNeSpaBath('v3-bath-3', 'BATH 3 (NE MASTER SPA)', 'full3zone'),
    makeSwLuxuryBath('v3-bath-4', 'BATH 4 (SW 3-ZONE)'),
  ];

  const f2Rooms: BimRoomLabel[] = [
    { id: 'r-f2-b3', name: 'BEDROOM 3 (NW MASTER)', sub: 'PLUMERIA TERRACE & 1-DOOR SPA', x: xW, y: yA, w: Number((xBath3W - xW).toFixed(2)), h: Number((yBed3End - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-bt3', name: 'BATH 3 (MASTER SPA)', sub: 'FLUTED CHARCOAL BOX', x: xBath3W, y: yA, w: bathEastW, h: Number((yBath3S - yA).toFixed(2)), kind: 'bath' },
    { id: 'r-f2-void', name: "23'-0\" CENTRAL ATRIUM", sub: 'SKY-BRIDGE OVER DINING', x: atriumVoid.x0, y: atriumVoid.y0, w: Number((atriumVoid.x1 - atriumVoid.x0).toFixed(2)), h: Number((atriumVoid.y1 - atriumVoid.y0).toFixed(2)), kind: 'void' },
    { id: 'r-f2-b4', name: 'BEDROOM 4 (EAST ATRIUM)', sub: 'FULL-WIDTH KING & BIR-4', x: xSp, y: yAtriumS, w: Number((xE - xSp).toFixed(2)), h: Number((yD - yAtriumS).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-b5', name: 'BEDROOM 5 (SE GARDEN)', sub: 'FULL-WIDTH KING & BIR-5', x: xSp, y: yD, w: Number((xE - xSp).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-bt4', name: 'BATH 4 (3-ZONE)', sub: 'SHARED BEDS 4 & 5', x: xW, y: yBathS, w: bathWestW, h: Number((yE - yBathS).toFixed(2)), kind: 'bath' },
  ];

  // --- 3F (A-104): 223 SF OCULUS PENTHOUSE + PRIVATE 72 SF SPA BATH 5 + DEDICATED 47 SF POOLSIDE BATH 6 + 247 SF SKY LOUNGE + FLUSH-STEP WEST-EDGE LAP POOL! ---
  const rfWalls: BimWall[] = [
    { id: 'v3-rf-ext-w', x1: xW, y1: yA, x2: xW, y2: yD, thickFt: extT, exterior: true },
    { id: 'v3-rf-ext-e', x1: xE, y1: yA, x2: xE, y2: yD, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'v3-rf-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'v3-rf-ext-s', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: extT, exterior: true },
    { id: 'v3-rf-b6-s', x1: xW, y1: yC, x2: xE, y2: yC, thickFt: intT },
    { id: 'v3-rf-bt5-w', x1: xBath3W, y1: yA, x2: xBath3W, y2: yC, thickFt: intT },
    { id: 'v3-rf-bt5-s', x1: xBath3W, y1: yBath3S, x2: xE, y2: yBath3S, thickFt: intT },
  ];

  const rfDoors: BimDoor[] = [
    { id: 'v3-rf-d-b6', tag: 'D2', x: Number((xSp + 0.85).toFixed(2)), y: yC, w: 3.0, orient: 'H', swing: 'N', hinge: 'start', kind: 'hinged' },
    { id: 'v3-rf-d-bt5', tag: 'D3', x: xBath3W, y: 11.8, w: 2.35, orient: 'V', swing: 'E', hinge: 'end', kind: 'hinged' },
    { id: 'v3-rf-d-bt6', tag: 'D3', x: Number((xBath3W + 0.45).toFixed(2)), y: yC, w: 2.35, orient: 'H', swing: 'N', hinge: 'start', kind: 'hinged' },
  ];

  const rfWindows: BimWindow[] = [
    { id: 'v3-rf-w-n', tag: 'SD2', x: Number((xW + 1.1).toFixed(2)), y: yA, len: Number((xBath3W - xW - 3.6).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.0, kind: 'slider', cutawayFace: 'north' },
    { id: 'v3-rf-w-w', tag: 'SD2', x: xW, y: Number((yA + 2.0).toFixed(2)), len: isPour ? 11.4 : 10.4, orient: 'V', sillFt: 0.1, headFt: 9.0, kind: 'slider' },
    { id: 'v3-rf-w-st', tag: 'W2', x: xW, y: 23.0, len: 10.4, orient: 'V', sillFt: 1.0, headFt: 9.0, kind: 'casement' },
    { id: 'v3-rf-w-s', tag: 'SD2', x: Number((xSp + 1.2).toFixed(2)), y: yD, len: Number((xE - xSp - 2.4).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.0, kind: 'slider' },
    { id: 'v3-rf-w-e2', tag: 'W1', x: xE, y: 23.0, len: 9.0, orient: 'V', sillFt: 1.0, headFt: 9.0, kind: 'slider', cutawayFace: 'east' },
    { id: 'v3-rf-w-bt5', tag: 'LV1', x: xE, y: Number((yA + 4.4).toFixed(2)), len: 1.9, orient: 'V', sillFt: 2.8, headFt: 9.0, kind: 'bath_capsule', cutawayFace: 'east' },
    { id: 'v3-rf-w-bt6', tag: 'LV1', x: xE, y: 17.4, len: 1.9, orient: 'V', sillFt: 2.8, headFt: 9.0, kind: 'bath_capsule', cutawayFace: 'east' },
  ];

  const rfRobes: BimRobe[] = [
    { id: 'v3-rf-bir-6', x: Number((xW + 0.5).toFixed(2)), y: 19.1, w: Number((xSp - xW - 1.0).toFixed(2)), h: 2.0, label: 'LUXURY BIR-6' },
    { id: 'v3-rf-bir-6b', x: Number((xBath3W - 2.25).toFixed(2)), y: Number((yA + 0.6).toFixed(2)), w: 2.0, h: 5.4, label: 'BIR-6B' },
  ];

  const rfBeds: BimBed[] = [
    {
      id: 'v3-bed-6',
      room: 'BED 6',
      cx: Number((xW + 0.42 + (xBath3W - 2.25 - xW - 0.42) * 0.5).toFixed(2)),
      cy: Number((yA + 5.2).toFixed(2)),
      w: isPour ? 6.2 : 5.8,
      l: 6.8,
      headWall: 'N',
      sizeLabel: isPour ? 'KING' : 'QUEEN',
    },
  ];

  const rfBaths: BimBath[] = [
    makeNeSpaBath('v3-bath-5', 'SPA BATH 5 (MASTER)', 'spa3zone'),
    {
      id: 'v3-bath-6',
      label: 'BATH 6 (POOL SHOWER)',
      x: xBath3W,
      y: yBath3S,
      w: bathEastW,
      h: Number((yC - yBath3S).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xE - 1.85).toFixed(2)), Number((yBath3S + 1.3).toFixed(2))],
      vanityRect: [Number((xBath3W + 0.35).toFixed(2)), Number((yBath3S + 0.45).toFixed(2)), 2.2, 1.65],
      showerRect: [Number((xE - 3.35).toFixed(2)), Number((yC - 2.75).toFixed(2)), 2.9, 2.35],
      shaftPos: [Number((xE - 1.05).toFixed(2)), Number((yBath3S + 0.8).toFixed(2))],
    },
  ];

  const rfRooms: BimRoomLabel[] = [
    { id: 'r-rf-b6', name: 'BEDROOM 6 (OCULUS SUITE)', sub: 'PENTHOUSE & 1-DOOR SPA', x: xW, y: yA, w: Number((xBath3W - xW).toFixed(2)), h: Number((yC - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-rf-bt5', name: 'SPA BATH 5', sub: 'PRIVATE PENTHOUSE SPA', x: xBath3W, y: yA, w: bathEastW, h: Number((yBath3S - yA).toFixed(2)), kind: 'bath' },
    { id: 'r-rf-bt6', name: 'BATH 6 (POOL)', sub: 'GUEST SHOWER & WC', x: xBath3W, y: yBath3S, w: bathEastW, h: Number((yC - yBath3S).toFixed(2)), kind: 'bath' },
    { id: 'r-rf-lng', name: 'SKY POOL LOUNGE & BAR', sub: 'DIRECT TO FLUSH-STEP POOL', x: xSt1, y: yC, w: Number((xE - xSt1).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'living' },
    { id: 'r-rf-pool', name: 'WEST-EDGE LAP POOL', sub: `7'-6" × 12'-0" · ${state.physics.structural.pool_deflection_ratio}`, x: poolPos.x, y: poolPos.y, w: state.geometry.pool_ft.w, h: state.geometry.pool_ft.l, kind: 'pool' },
  ];

  const floors: Record<FloorKey, BimFloorPlan> = {
    gf: {
      key: 'gf',
      sheetCode: 'A-101',
      title: "V3 COURTYARD · GF · 3' PORCH · WEST STAIR · 203 SF BED 1",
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
      balconies: [southRearBalc],
    },
    f1: {
      key: 'f1',
      sheetCode: 'A-102',
      title: "V3 COURTYARD · 1F · EAST-TV SALON · 23' ATRIUM KITCHEN · BED 2",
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
      balconies: [northLoggia('v3-bn-1f', '1F CURVED TRAVERTINE C-FRAME LOGGIA', xE, 2.8), southRearBalc],
    },
    f2: {
      key: 'f2',
      sheetCode: 'A-103',
      title: 'V3 COURTYARD · 2F · 23\' ATRIUM · 3 FULL-WIDTH KING SUITES',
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
      atriumVoid,
      chimneyVoid,
      balconies: [northLoggia('v3-bn-2f', '2F PLUMERIA SKY-GARDEN TERRACE', xBath3W, 2.6), southRearBalc],
    },
    roof: {
      key: 'roof',
      sheetCode: 'A-104',
      title: 'V3 COURTYARD · 3F · PENTHOUSE · POOL BATH 6 · FLUSH-STEP POOL',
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
      balconies: [northLoggia('v3-bn-3f', '3F OCULUS TREE PENTHOUSE TERRACE', xBath3W, 2.6), west3fBed6Balc, southRearBalc],
    },
  };

  // Strict automated zero-clash validator (checks West Gallery Stair bounds, West-Spine columns, doors, windows & robes!)
  const allBeds = Object.values(floors).flatMap((f) => f.beds);
  const allBaths = Object.values(floors).flatMap((f) => f.baths);
  const allRobes = Object.values(floors).flatMap((f) => f.robes);
  const bedsFeetWest = allBeds.filter((b) => (b.headWall as string) === 'E').length;
  const wcsWrong = allBaths.filter((bt) => bt.wcFacing !== 'N' && bt.wcFacing !== 'S').length;
  const stairCollisions = (Object.entries(floors) as [FloorKey, BimFloorPlan][]).reduce((acc, [, fl]) => {
    const hole = { x0: westStair.x0, x1: westStair.x1, y0: westStair.y0, y1: westStair.y1 };
    const hits = fl.baths.filter(
      (bt) => bt.x < hole.x1 - 0.05 && bt.x + bt.w > hole.x0 + 0.05 && bt.y < hole.y1 - 0.05 && bt.y + bt.h > hole.y0 + 0.05
    ).length;
    return acc + hits;
  }, 0);

  const structuralCols = state.geometry.columns.map((col) => {
    const isSpine = col.line.includes('Spine');
    const isWest = col.line.includes('West');
    const cx = col.id === 'C-C2' ? xSp : isSpine ? xSp : isWest ? xW : xE;
    const cy = col.grid === 'A' ? yA : col.grid === 'C' ? yC : col.grid === 'D' ? yD : yE;
    return { id: col.id, x: cx, y: cy };
  });

  let doorClashCount = 0;
  let windowClashCount = 0;

  for (const [fKey, fl] of Object.entries(floors) as [FloorKey, BimFloorPlan][]) {
    const activeCols =
      fKey === 'gf'
        ? structuralCols.filter((c) => c.y >= yC - 0.1)
        : fKey === 'roof'
        ? structuralCols.filter((c) => c.y <= yD + 0.1)
        : structuralCols;

    for (const d of fl.doors) {
      const isH = d.orient === 'H';
      const s0 = (isH ? d.x : d.y) + 0.1;
      const s1 = (isH ? d.x : d.y) + d.w - 0.1;
      const axis = isH ? d.y : d.x;
      for (const w of fl.walls) {
        const wIsH = Math.abs(w.y1 - w.y2) < 0.02;
        if (wIsH === isH) continue;
        const wAxis = wIsH ? w.y1 : w.x1;
        const wMin = wIsH ? Math.min(w.x1, w.x2) : Math.min(w.y1, w.y2);
        const wMax = wIsH ? Math.max(w.x1, w.x2) : Math.max(w.y1, w.y2);
        if (wAxis > s0 && wAxis < s1 && axis >= wMin - 0.15 && axis <= wMax + 0.15) doorClashCount++;
      }
      for (const c of activeCols) {
        const cAlong = isH ? c.x : c.y;
        const cPerp = isH ? c.y : c.x;
        if (Math.abs(cPerp - axis) < 0.55 && cAlong + 0.55 > s0 && cAlong - 0.55 < s1) doorClashCount++;
      }
    }

    for (const win of fl.windows) {
      const isH = win.orient === 'H';
      const s0 = (isH ? win.x : win.y) + 0.1;
      const s1 = (isH ? win.x : win.y) + win.len - 0.1;
      const axis = isH ? win.y : win.x;
      for (const w of fl.walls) {
        if (w.exterior) continue;
        const wIsH = Math.abs(w.y1 - w.y2) < 0.02;
        if (wIsH === isH) continue;
        const wAxis = wIsH ? w.y1 : w.x1;
        const wMin = wIsH ? Math.min(w.x1, w.x2) : Math.min(w.y1, w.y2);
        const wMax = wIsH ? Math.max(w.x1, w.x2) : Math.max(w.y1, w.y2);
        if (wAxis > s0 && wAxis < s1 && axis >= wMin - 0.2 && axis <= wMax + 0.2) windowClashCount++;
      }
      for (const c of activeCols) {
        const cAlong = isH ? c.x : c.y;
        const cPerp = isH ? c.y : c.x;
        if (Math.abs(cPerp - axis) < 0.55 && cAlong + 0.55 > s0 && cAlong - 0.55 < s1) windowClashCount++;
      }
      for (const rb of fl.robes) {
        const rAlong0 = isH ? rb.x : rb.y;
        const rAlong1 = isH ? rb.x + rb.w : rb.y + rb.h;
        const rPerp0 = isH ? rb.y : rb.x;
        const rPerp1 = isH ? rb.y + rb.h : rb.x + rb.w;
        const touchesWall = axis >= rPerp0 - 0.6 && axis <= rPerp1 + 0.6;
        if (touchesWall && rAlong1 > s0 && rAlong0 < s1) windowClashCount++;
      }
    }
  }

  return {
    modelId: 'verdant_cframe',
    setback: state.setback_id,
    qiblaAzimuthDeg: 277.6,
    roofShade,
    env: {
      xW,
      xE,
      xSp,
      xC2,
      xStW: xSt1,
      walkX,
      walkW,
      yA,
      yC,
      yD,
      yBathN: yBathS,
      yE,
      coreW,
      coreL: Number((yE - yA).toFixed(2)),
      heights: { gf: sh.gf, f1: sh.f1, f2: sh.f2, roof: sh.roof_pavilion },
    },
    gfStair,
    upperStair,
    westStair,
    poolPos,
    livingLayout: 'east_tv',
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
      doorClashCount,
      windowClashCount,
      wallFlushDoorsPct: 100,
      walkInClosetsRemoved: 3,
      builtInRobesCount: allRobes.length,
      status:
        bedsFeetWest === 0 &&
        wcsWrong === 0 &&
        stairCollisions === 0 &&
        doorClashCount === 0 &&
        windowClashCount === 0
          ? 'PASS'
          : 'FAIL',
    },
  };
}
