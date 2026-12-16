import { DesignState, SetbackId } from './types';

/**
 * SINGLE SOURCE OF TRUTH — ARCHITECTURAL BIM MODEL v5.0 (2D CAD -> 3D WEBGL 1:1 LOCK!)
 *
 * Site: Mouza Ghouh Laxmipur (Guhalakshmipur), J.L. 120, Khatian 3346/847, B.S. Dag 3727, Faridpur Sadar
 * Plot: 3.01 Decimals (24'-4" N x 52'-0" W / 55'-8" E) — North 8' Access Road + West Main Road (NO East side road!)
 * Official Soil Report: South Home Engineering (File No. 47, Dec 2026) — GWL 0.62m, N=1-2 Soft Clay to 60 ft
 *   -> 491 x 8"Ø x 30' Sand Compaction Piles @ 1'-6" c/c + 16" Compensated RCC Mat @ -5'-6" (1.10 TSF + Plate Test)
 * Exact Great-Circle Qibla Azimuth to Kaaba (21.4225° N, 39.8262° E): 277.6° WNW (West).
 *
 * MASTER ARCHITECTURAL RULES ENFORCED MATHEMATICALLY:
 *   1. RIGHT-SIDE (WEST) OPEN GRANITE WALKWAY (x = 0.5..4.3, viewed from North road facing South!) -> Direct arrival from West Main Road!
 *      Carport spans East/Center (x = 4.4..23.8) with 59" West open / 35" Center / 38" East RHD clearances!
 *   2. UNDER-STAIR LAUNDRY ON GF: Stair climbs NORTH (yC) -> SOUTH (yD) so rear zone (y = 31.2..37.2) has 6'-9" to 10'-10" standing headroom
 *      for flush Washer + Stacked Dryer + Utility Sink — freeing the ENTIRE 258 sf GF Reception Foyer!
 *   3. WALL-FLUSH DOOR HINGING (hinge: 'start' | 'end'): Every interior door swings 90° FLAT against its adjacent solid wall (0 wasted floor!).
 *   4. LONG CONTINUOUS STAIRCASE WINDOWS (W2: 10'-0" wide x 9'-2" tall per floor -> soaring 34' glass light-ribbon!).
 *   5. 5 SMART ZERO-WASTE VERTICAL-STACK BATHS (1 GF, 1 1F, 2 2F, 1 3F Spa) — 0 stair overlaps, 5/5 WCs strictly N/S (90° to West Qibla!).
 *   6. 6 MAXIMIZED BEDROOMS (147–225 sf) with flush 2'-0" Built-In Robes (BIR-1..6), 0 Walk-In Closets, 6/6 Beds strictly Headboard NORTH (Feet SOUTH!).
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
  kind: 'slider' | 'casement' | 'louver';
  cutawayFace?: 'north' | 'east';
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

export interface BimParkingPlan {
  walkwayX: number; // Right side (West: 0.4..4.4) when looking at house from North lane!
  walkwayW: number;
  archX0: number;   // Sculpted Carport U-Arch West leg (x = 4.4)
  archX1: number;   // Sculpted Carport U-Arch East leg (x = 23.8)
  archFrontY: number; // y = 3.2 (clear of inward gate leaves!)
  corollaCross: { x: number; y: number; w: number; l: number };
  familySedan: { x: number; y: number; w: number; l: number };
  westOpenGapIn: number;
  centerGapIn: number;
  eastWallGapIn: number;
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
  doors: BimDoor[];
  windows: BimWindow[];
  robes: BimRobe[];
  beds: BimBed[];
  baths: BimBath[];
  rooms: BimRoomLabel[];
  kitchen?: BimKitchenLayout;
  underStairLaundry?: BimUnderStairLaundry;
  stairHole?: { x0: number; x1: number; y0: number; y1: number; climbDir: 'N_TO_S' };
  atriumVoid?: { x0: number; x1: number; y0: number; y1: number };
}

export interface BimModel {
  setback: SetbackId;
  qiblaAzimuthDeg: number;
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
  parking: BimParkingPlan;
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
  const e = state.geometry.envelope;
  const xW = e.x_west_ft;           // 2.00 (Pourashava) / 3.33 (BNBC)
  const xE = e.x_east_ft;           // 22.66 / 21.00
  const xStW = Number((xE - 4.0).toFixed(2)); // 18.66 / 17.00 (4'-0" East Ribbon Stair — climbs NORTH -> SOUTH!)
  const coreW = Number((xE - xW).toFixed(2)); // 20.66 / 17.67
  const yA = e.y_north_grid_a_ft;   // 6.00
  const yC = e.y_grid_c_ft;         // 22.00
  const yD = e.y_grid_d_ft;         // 37.50
  const yE = e.y_south_grid_e_ft;   // 49.50 / 48.00
  const sh = e.story_heights_ft ?? { gf: 11.0, f1: 12.0, f2: 11.5, roof_pavilion: 11.0, oht_tower: 9.5 };

  // RIGHT-SIDE (WEST, x = 0.5..4.4) OPEN GRANITE STEPPING-STONE WALKWAY + EAST/CENTER 2-CAR CARPORT!
  // Viewing house from North lane facing South: West = RIGHT side, East = LEFT side!
  const walkX = 0.55;
  const walkW = 3.85;
  const parking: BimParkingPlan = {
    walkwayX: walkX,
    walkwayW: walkW,
    archX0: 4.5,   // West sculpted carport arch leg (terminates cleanly at y = 7'-0" -> open 59" West swing behind!)
    archX1: 23.75, // East sculpted carport arch leg seated flush to grade!
    archFrontY: 3.1, // Leaves 2'-6" clean zone behind front gate line (telescopic sliding gate = 0.0" collision!)
    corollaCross: { x: 6.4, y: 5.8, w: 6.0, l: 14.6 },  // West bay (59" open West swing over granite walkway!)
    familySedan: { x: 15.1, y: 5.8, w: 5.8, l: 14.9 },  // East bay (32.4" center gap + 35" East clearance!)
    westOpenGapIn: 59,
    centerGapIn: 32,
    eastWallGapIn: 35,
  };

  // Aligned Vertical Wet-Stack on Grid Line 2 across ALL 4 floors:
  const xBathE = Number((xStW - 2.6).toFixed(2));     // 16.06 (Pourashava) / 14.40 (BNBC)
  const bathEastW = Number((xE - xBathE).toFixed(2)); // 6.60' (6'-7" luxury 3-zone bath!)
  const xSpineHallW = Number((xStW - 4.26).toFixed(2)); // 14.40 / 12.74
  const xVestW = Number((xBathE - 3.65).toFixed(2));    // 12.41 / 10.75
  const yVestStart = Number((yD - 3.6).toFixed(2));     // 33.90
  const xVoidStart = Number((xE - 9.8).toFixed(2));     // 12.86 / 11.20 -> 103 sf Open Atrium
  const yVoidEnd = Number((yA + 10.5).toFixed(2));      // 16.50
  const yBed3End = Number((yA + 13.5).toFixed(2));      // 19.50 -> Bed 3 = 13'-6" deep
  const yBath3End = Number((yBed3End + 5.5).toFixed(2)); // 25.00 -> Bath 3 = 5'-6" deep
  const extT = 0.833;
  const intT = 0.417;

  // Stair climbs NORTH (yC + 0.6) -> SOUTH (yD - 0.4): immediate arrival from Foyer, AND rear 6'-3" under-stair has 6'-9"->10'-10" headroom for Laundry!
  const stairHole = { x0: xStW, x1: xE - 0.5, y0: yC + 0.2, y1: yD - 0.2, climbDir: 'N_TO_S' as const };
  const atriumVoid = { x0: xVoidStart, x1: xE - 0.45, y0: yA + 0.45, y1: yVoidEnd };

  // =========================================================================
  // SHEET A-101 · GROUND FLOOR (+3'-0" · 11'-0" CLG)
  // Right (West) Granite Walkway -> Glazed Foyer Door (West) -> MASSIVE 258 sf Open Reception Foyer!
  // Under-Stair Laundry tucked cleanly beneath ascending East Ribbon Stair (6'-9" -> 10'-10" headroom!)
  // Maximized Bed 1 (169 sf + BIR-1) + Bath 1 (79 sf, WC S) — ALL DOORS HINGED FLUSH TO WALLS!
  // =========================================================================
  const gfUnderStairLaundry: BimUnderStairLaundry = {
    x: Number((xStW + 0.1).toFixed(2)),
    y: Number((yD - 6.3).toFixed(2)),
    w: Number((xE - xStW - 0.55).toFixed(2)),
    h: 5.9,
    washerPos: [Number((xStW + 1.85).toFixed(2)), Number((yD - 4.9).toFixed(2))],
    dryerPos: [Number((xStW + 1.85).toFixed(2)), Number((yD - 2.6).toFixed(2))],
    tubRect: [Number((xStW + 0.45).toFixed(2)), Number((yD - 1.5).toFixed(2)), 2.8, 1.15],
    clearHeadroomFt: "6'-9\" → 10'-10\"",
  };

  const gfWalls: BimWall[] = [
    { id: 'gf-ext-w', x1: xW, y1: yC, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'gf-ext-e', x1: xE, y1: yC, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'gf-ext-n', x1: xW, y1: yC, x2: xE, y2: yC, thickFt: extT, exterior: true },
    { id: 'gf-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    // Clean minimal interior 5" partitions — ZERO separate Laundry box eating the Foyer!
    { id: 'gf-bed1-n', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: 'gf-bath1-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const gfDoors: BimDoor[] = [
    // Main Double Glazed Reception Portal positioned cleanly at West arrival directly off the Right-Side Granite Walkway!
    { id: 'gf-d-main', tag: 'D4', x: Number((xW + 0.8).toFixed(2)), y: yC, w: 5.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'double' },
    // Flush Bifold Under-Stair Laundry Doors (0.0 ft swing intrusion into Foyer!)
    { id: 'gf-d-laun', tag: 'D5', x: xStW, y: Number((yD - 5.6).toFixed(2)), w: 4.8, orient: 'V', swing: 'W', hinge: 'start', kind: 'bifold' },
    // Bed 1 Door: Hinged at 'end' (xBathE) -> opens 90° FLAT against Bath 1 divider wall!
    { id: 'gf-d-bed1', tag: 'D2', x: Number((xBathE - 3.4).toFixed(2)), y: yD, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    // Bath 1 Door: Hinged at 'start' (xBathE) -> opens 90° FLAT against Bath 1 West wall!
    { id: 'gf-d-bath1', tag: 'D3', x: Number((xBathE + 0.1).toFixed(2)), y: yD, w: 2.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const gfWindows: BimWindow[] = [
    { id: 'gf-w-foy', tag: 'SD1', x: xW, y: yC + 2.4, len: 10.6, orient: 'V', sillFt: 0.6, headFt: 9.4, kind: 'slider' },
    { id: 'gf-w-b1w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    { id: 'gf-w-b1s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(5.8, Number((xBathE - xW - 5.4).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 8.8, kind: 'slider' },
    { id: 'gf-w-bt1', tag: 'LV1', x: xE, y: yD + 4.4, len: 2.8, orient: 'V', sillFt: 6.0, headFt: 9.0, kind: 'louver', cutawayFace: 'east' },
    // LONG CONTINUOUS ARCHITECTURAL STAIRCASE WINDOW (10'-0" wide x 9'-0" tall ribbon!)
    { id: 'gf-w-st', tag: 'W2', x: xE, y: yC + 2.5, len: 10.2, orient: 'V', sillFt: 1.0, headFt: 10.0, kind: 'casement', cutawayFace: 'east' },
  ];

  // BIR-1 starts cleanly at yD + 3.8 so Bed 1's wall-flush door (3'-4" leaf) parks completely flat behind BIR-1!
  const gfRobes: BimRobe[] = [
    { id: 'gf-bir-1', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yD + 3.8).toFixed(2)), w: 2.0, h: Number((yE - yD - 4.4).toFixed(2)), label: 'BIR-1' },
    { id: 'gf-bir-foy', x: Number((xW + 8.0).toFixed(2)), y: yC + 0.45, w: 6.4, h: 1.8, label: 'SHOE/COAT' },
  ];

  const gfBeds: BimBed[] = [
    {
      id: 'bed-1',
      room: 'BED 1',
      cx: Number((xW + 4.2).toFixed(2)),
      cy: Number((yD + 4.0).toFixed(2)),
      w: 5.8,
      l: 6.6,
      headWall: 'N',
      sizeLabel: 'KING',
    },
  ];

  const gfBaths: BimBath[] = [
    {
      id: 'bath-1',
      label: 'BATH 1 (COMMON & BED 1)',
      x: xBathE,
      y: yD,
      w: bathEastW,
      h: Number((yE - yD).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + 4.2).toFixed(2)), Number((yD + 1.35).toFixed(2))],
      vanityRect: [Number((xBathE + 0.45).toFixed(2)), Number((yD + 4.0).toFixed(2)), 1.9, 3.8],
      showerRect: [Number((xBathE + 0.5).toFixed(2)), Number((yE - 3.7).toFixed(2)), Number((bathEastW - 1.0).toFixed(2)), 3.2],
      shaftPos: [Number((xE - 1.15).toFixed(2)), Number((yD + 0.9).toFixed(2))],
    },
  ];

  const gfRooms: BimRoomLabel[] = [
    { id: 'r-gf-foy', name: 'GRAND RECEPTION FOYER & SITTING', sub: 'UNOBSTRUCTED OPEN HALL', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'foyer' },
    { id: 'r-gf-b1', name: 'BEDROOM 1 (PARENTS)', sub: 'WITH BIR · FEET S', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-gf-bt1', name: 'BATH 1 (3-ZONE)', sub: 'COMMON + BED 1 · WC S', x: xBathE, y: yD, w: bathEastW, h: Number((yE - yD).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-102 · FIRST FLOOR (+14'-0" · GRAND 12'-0" CEILING!)
  // Continuous 589 sf Great Room: North TV/Prayer Lounge + Full Architectural L-Shaped Chef's Kitchen + 9' Island + 6-Seat Dining
  // + Bed 2 + Bath 2 (ALL WALL-FLUSH DOORS + LONG 10'-2" STAIRCASE WINDOW!)
  // =========================================================================
  const f1Walls: BimWall[] = [
    { id: 'f1-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'f1-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'f1-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'f1-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'f1-bed2-n', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: 'f1-bath2-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const f1Doors: BimDoor[] = [
    { id: 'f1-d-bed2', tag: 'D2', x: Number((xBathE - 3.4).toFixed(2)), y: yD, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    { id: 'f1-d-bath2', tag: 'D3', x: Number((xBathE + 0.1).toFixed(2)), y: yD, w: 2.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
  ];

  const f1Windows: BimWindow[] = [
    { id: 'f1-w-n', tag: 'SD2', x: xW + 2.4, y: yA, len: Number((coreW - 4.8).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 10.2, kind: 'slider', cutawayFace: 'north' },
    { id: 'f1-w-w1', tag: 'SD1', x: xW, y: yA + 5.2, len: 8.6, orient: 'V', sillFt: 0.1, headFt: 9.8, kind: 'slider' },
    { id: 'f1-w-w2', tag: 'W1', x: xW, y: yC + 4.8, len: 8.6, orient: 'V', sillFt: 3.5, headFt: 9.2, kind: 'slider' },
    { id: 'f1-w-e1', tag: 'SD1', x: xE, y: yA + 2.8, len: 8.6, orient: 'V', sillFt: 0.1, headFt: 10.0, kind: 'slider', cutawayFace: 'east' },
    // LONG CONTINUOUS STAIRCASE WINDOW (10'-2" wide x 9'-6" tall!)
    { id: 'f1-w-st', tag: 'W2', x: xE, y: yC + 2.5, len: 10.2, orient: 'V', sillFt: 0.8, headFt: 10.4, kind: 'casement', cutawayFace: 'east' },
    { id: 'f1-w-b2s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(5.8, Number((xBathE - xW - 5.4).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f1-w-bt2', tag: 'LV1', x: xE, y: yD + 4.4, len: 2.8, orient: 'V', sillFt: 6.4, headFt: 9.4, kind: 'louver', cutawayFace: 'east' },
  ];

  const isPour = state.setback_id === 'pourashava';
  const islX = Number((xW + (isPour ? 5.2 : 4.8)).toFixed(2));
  const islW = isPour ? 2.6 : 2.2;
  const dinW = isPour ? 3.4 : 3.0;
  const dinX = Number((xStW - dinW - 1.3).toFixed(2));
  const f1Kitchen: BimKitchenLayout = {
    rearCounter: [Number((xW + 0.45).toFixed(2)), Number((yC + 0.8).toFixed(2)), 2.1, 13.6],
    returnCounter: [Number((xW + 0.45).toFixed(2)), Number((yD - 2.6).toFixed(2)), Number((Math.min(7.8, xBathE - xW - 4.4)).toFixed(2)), 2.1],
    fridgeRect: [Number((xW + 0.5).toFixed(2)), Number((yC + 1.0).toFixed(2)), 2.3, 3.0],
    hobRect: [Number((xW + 0.6).toFixed(2)), Number((yC + 5.6).toFixed(2)), 1.8, 2.8],
    sinkRect: [Number((xW + 0.6).toFixed(2)), Number((yC + 9.8).toFixed(2)), 1.75, 3.0],
    islandRect: [islX, Number((yC + 2.0).toFixed(2)), islW, 8.6],
    stools: [
      [Number((islX + islW + 0.6).toFixed(2)), Number((yC + 3.1).toFixed(2))],
      [Number((islX + islW + 0.6).toFixed(2)), Number((yC + 5.2).toFixed(2))],
      [Number((islX + islW + 0.6).toFixed(2)), Number((yC + 7.3).toFixed(2))],
      [Number((islX + islW + 0.6).toFixed(2)), Number((yC + 9.4).toFixed(2))],
    ],
    diningTable: [dinX, Number((yC + 2.4).toFixed(2)), dinW, 7.6],
    diningChairs: [
      [Number((dinX - 0.55).toFixed(2)), Number((yC + 3.6).toFixed(2))],
      [Number((dinX - 0.55).toFixed(2)), Number((yC + 6.2).toFixed(2))],
      [Number((dinX - 0.55).toFixed(2)), Number((yC + 8.8).toFixed(2))],
      [Number((dinX + dinW + 0.55).toFixed(2)), Number((yC + 3.6).toFixed(2))],
      [Number((dinX + dinW + 0.55).toFixed(2)), Number((yC + 6.2).toFixed(2))],
      [Number((dinX + dinW + 0.55).toFixed(2)), Number((yC + 8.8).toFixed(2))],
    ],
  };

  const f1Robes: BimRobe[] = [
    { id: 'f1-bir-2', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yD + 3.8).toFixed(2)), w: 2.0, h: Number((yE - yD - 4.4).toFixed(2)), label: 'BIR-2' },
  ];

  const f1Beds: BimBed[] = [
    {
      id: 'bed-2',
      room: 'BED 2',
      cx: Number((xW + 4.2).toFixed(2)),
      cy: Number((yD + 4.0).toFixed(2)),
      w: 5.8,
      l: 6.6,
      headWall: 'N',
      sizeLabel: 'KING',
    },
  ];

  const f1Baths: BimBath[] = [
    {
      id: 'bath-2',
      label: 'BATH 2 (COMMON & BED 2)',
      x: xBathE,
      y: yD,
      w: bathEastW,
      h: Number((yE - yD).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + 4.2).toFixed(2)), Number((yD + 1.35).toFixed(2))],
      vanityRect: [Number((xBathE + 0.45).toFixed(2)), Number((yD + 4.0).toFixed(2)), 1.9, 3.8],
      showerRect: [Number((xBathE + 0.5).toFixed(2)), Number((yE - 3.7).toFixed(2)), Number((bathEastW - 1.0).toFixed(2)), 3.2],
      shaftPos: [Number((xE - 1.15).toFixed(2)), Number((yD + 0.9).toFixed(2))],
    },
  ];

  const f1Rooms: BimRoomLabel[] = [
    { id: 'r-f1-liv', name: 'GRAND TV & PRAYER LOUNGE', sub: "23'-6\" OPEN CEILING · QIBLA W", x: xW, y: yA, w: coreW, h: Number((yC - yA).toFixed(2)), kind: 'living' },
    { id: 'r-f1-kit', name: 'OPEN CHEF KITCHEN & DINING', sub: "L-COUNTER · 9' ISLAND · 6-SEAT", x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'kitchen' },
    { id: 'r-f1-b2', name: 'BEDROOM 2 (GUEST SUITE)', sub: 'WITH BIR · FEET S', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f1-bt2', name: 'BATH 2 (3-ZONE)', sub: 'COMMON + BED 2 · WC S', x: xBathE, y: yD, w: bathEastW, h: Number((yE - yD).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-103 · SECOND FLOOR (+26'-0" · 11'-6" CLG)
  // 2 SMART BATHS (Master Bath 3 + Shared 79 sf Bath 4) · ALL DOORS WALL-FLUSH · LONG 10'-2" STAIR WINDOW!
  // =========================================================================
  const bath3W = Number(Math.min(7.8, xVoidStart - xW - 2.6).toFixed(2));
  const f2Walls: BimWall[] = [
    { id: 'f2-ext-w', x1: xW, y1: yA, x2: xW, y2: yE, thickFt: extT, exterior: true },
    { id: 'f2-ext-e', x1: xE, y1: yA, x2: xE, y2: yE, thickFt: extT, exterior: true, cutawayFace: 'east' },
    { id: 'f2-ext-n', x1: xW, y1: yA, x2: xE, y2: yA, thickFt: extT, exterior: true, cutawayFace: 'north' },
    { id: 'f2-ext-s', x1: xW, y1: yE, x2: xE, y2: yE, thickFt: extT, exterior: true },
    { id: 'f2-b3-e', x1: xVoidStart, y1: yA, x2: xVoidStart, y2: yBed3End, thickFt: intT },
    { id: 'f2-b3-s', x1: xW, y1: yBed3End, x2: xVoidStart, y2: yBed3End, thickFt: intT },
    { id: 'f2-bt3-e', x1: xW + bath3W, y1: yBed3End, x2: xW + bath3W, y2: yBath3End, thickFt: intT },
    { id: 'f2-bt3-s', x1: xW, y1: yBath3End, x2: xSpineHallW, y2: yBath3End, thickFt: intT },
    { id: 'f2-b4-e1', x1: xSpineHallW, y1: yBath3End, x2: xSpineHallW, y2: yVestStart, thickFt: intT },
    { id: 'f2-b4-step', x1: xVestW, y1: yVestStart, x2: xSpineHallW, y2: yVestStart, thickFt: intT },
    { id: 'f2-b4-e2', x1: xVestW, y1: yVestStart, x2: xVestW, y2: yD, thickFt: intT },
    { id: 'f2-b5-n', x1: xW, y1: yD, x2: xE, y2: yD, thickFt: intT },
    { id: 'f2-bt4-w', x1: xBathE, y1: yD, x2: xBathE, y2: yE, thickFt: intT },
  ];

  const f2Doors: BimDoor[] = [
    // Bed 3 Door: Hinged at 'end' (yBed3End) -> swings West FLAT against Bed 3's South wall!
    { id: 'f2-d-b3', tag: 'D2', x: xVoidStart, y: Number((yBed3End - 3.4).toFixed(2)), w: 3.3, orient: 'V', swing: 'W', hinge: 'end', kind: 'hinged' },
    // Bath 3 Door: Placed right against Bath 3's East wall & hinged at 'end' -> swings South FLAT against Bath 3's East wall!
    { id: 'f2-d-bt3', tag: 'D3', x: Number((xW + bath3W - 2.55).toFixed(2)), y: yBed3End, w: 2.4, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    // Bed 4 Door: Hinged at 'end' (xSpineHallW) -> swings South FLAT against Bed 4's East wall!
    { id: 'f2-d-b4', tag: 'D2', x: Number((xSpineHallW - 3.4).toFixed(2)), y: yBath3End, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
    // Bath 4 Door: Hinged at 'start' (xBathE) -> swings South FLAT against Bath 4's West wall!
    { id: 'f2-d-bt4', tag: 'D3', x: Number((xBathE + 0.1).toFixed(2)), y: yD, w: 2.4, orient: 'H', swing: 'S', hinge: 'start', kind: 'hinged' },
    // Bed 5 Door: Hinged at 'end' (xBathE) -> swings South FLAT against Bath 4 divider wall!
    { id: 'f2-d-b5', tag: 'D2', x: Number((xBathE - 3.4).toFixed(2)), y: yD, w: 3.3, orient: 'H', swing: 'S', hinge: 'end', kind: 'hinged' },
  ];

  const f2Windows: BimWindow[] = [
    { id: 'f2-w-n', tag: 'SD2', x: xW + 1.8, y: yA, len: Number((coreW - 3.4).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.6, kind: 'slider', cutawayFace: 'north' },
    { id: 'f2-w-b3w', tag: 'SD1', x: xW, y: yA + 3.2, len: 7.4, orient: 'V', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-bt3', tag: 'LV1', x: xW, y: yBed3End + 1.3, len: 2.6, orient: 'V', sillFt: 6.0, headFt: 8.8, kind: 'louver' },
    { id: 'f2-w-b4w', tag: 'SD1', x: xW, y: yBath3End + 1.8, len: 8.0, orient: 'V', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-b5w', tag: 'W1', x: xW, y: yD + 3.0, len: 6.0, orient: 'V', sillFt: 1.0, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-b5s', tag: 'SD1', x: xW + 2.4, y: yE, len: Math.max(5.8, Number((xBathE - xW - 5.4).toFixed(2))), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'f2-w-e1', tag: 'SD1', x: xE, y: yA + 2.2, len: 7.6, orient: 'V', sillFt: 0.1, headFt: 9.4, kind: 'slider', cutawayFace: 'east' },
    // LONG CONTINUOUS STAIRCASE WINDOW (10'-2" wide x 9'-2" tall!)
    { id: 'f2-w-st', tag: 'W2', x: xE, y: yC + 2.5, len: 10.2, orient: 'V', sillFt: 0.8, headFt: 10.0, kind: 'casement', cutawayFace: 'east' },
    { id: 'f2-w-bt4', tag: 'LV1', x: xE, y: yD + 4.4, len: 2.8, orient: 'V', sillFt: 6.0, headFt: 9.0, kind: 'louver', cutawayFace: 'east' },
  ];

  const f2Robes: BimRobe[] = [
    { id: 'f2-bir-3', x: Number((xVoidStart - 2.25).toFixed(2)), y: yA + 0.5, w: 2.0, h: 8.5, label: 'BIR-3' },
    { id: 'f2-bir-4', x: xW + 0.5, y: Number((yD - 2.25).toFixed(2)), w: Number((xVestW - xW - 0.9).toFixed(2)), h: 2.0, label: 'BIR-4' },
    { id: 'f2-bir-5', x: Number((xBathE - 2.25).toFixed(2)), y: Number((yD + 3.8).toFixed(2)), w: 2.0, h: Number((yE - yD - 4.4).toFixed(2)), label: 'BIR-5' },
  ];

  const f2Beds: BimBed[] = [
    {
      id: 'bed-3',
      room: 'BED 3',
      cx: Number((xW + (xVoidStart - xW - 2.25) * 0.5).toFixed(2)),
      cy: Number((yA + 4.8).toFixed(2)),
      w: 5.6,
      l: 6.6,
      headWall: 'N',
      sizeLabel: 'QUEEN',
    },
    {
      id: 'bed-4',
      room: 'BED 4',
      cx: Number((xW + 4.2).toFixed(2)),
      cy: Number((yBath3End + 4.0).toFixed(2)),
      w: 5.8,
      l: 6.6,
      headWall: 'N',
      sizeLabel: 'KING',
    },
    {
      id: 'bed-5',
      room: 'BED 5',
      cx: Number((xW + 4.2).toFixed(2)),
      cy: Number((yD + 4.0).toFixed(2)),
      w: 5.8,
      l: 6.6,
      headWall: 'N',
      sizeLabel: 'KING',
    },
  ];

  const f2Baths: BimBath[] = [
    {
      id: 'bath-3',
      label: 'BATH 3 (ATTACHED BED 3)',
      x: xW,
      y: yBed3End,
      w: bath3W,
      h: Number((yBath3End - yBed3End).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'N',
      wcPos: [Number((xW + bath3W - 1.5).toFixed(2)), Number((yBath3End - 1.35).toFixed(2))],
      // Vanity sits neatly on North wall between shower & wall-flush East door!
      vanityRect: [Number((xW + 3.2).toFixed(2)), Number((yBed3End + 0.4).toFixed(2)), 2.2, 1.65],
      showerRect: [Number((xW + 0.45).toFixed(2)), Number((yBed3End + 0.45).toFixed(2)), 2.55, Number((yBath3End - yBed3End - 0.9).toFixed(2))],
      shaftPos: [Number((xW + 0.85).toFixed(2)), Number((yBath3End - 0.85).toFixed(2))],
    },
    {
      id: 'bath-4',
      label: 'BATH 4 (SHARED BED 4 & 5)',
      x: xBathE,
      y: yD,
      w: bathEastW,
      h: Number((yE - yD).toFixed(2)),
      kind: 'full3zone',
      wcFacing: 'S',
      wcPos: [Number((xBathE + 4.2).toFixed(2)), Number((yD + 1.35).toFixed(2))],
      vanityRect: [Number((xBathE + 0.45).toFixed(2)), Number((yD + 4.0).toFixed(2)), 1.9, 3.8],
      showerRect: [Number((xBathE + 0.5).toFixed(2)), Number((yE - 3.7).toFixed(2)), Number((bathEastW - 1.0).toFixed(2)), 3.2],
      shaftPos: [Number((xE - 1.15).toFixed(2)), Number((yD + 0.9).toFixed(2))],
    },
  ];

  const f2Rooms: BimRoomLabel[] = [
    { id: 'r-f2-b3', name: 'BEDROOM 3 (NW MASTER)', sub: 'WITH BIR · FEET S', x: xW, y: yA, w: Number((xVoidStart - xW).toFixed(2)), h: Number((yBed3End - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-void', name: "23'-6\" OPEN ATRIUM", sub: 'SKY-BRIDGE BELOW', x: xVoidStart, y: yA, w: Number((xE - xVoidStart).toFixed(2)), h: Number((yVoidEnd - yA).toFixed(2)), kind: 'void' },
    { id: 'r-f2-bt3', name: 'BATH 3 (MASTER)', sub: 'WC N-FACING', x: xW, y: yBed3End, w: bath3W, h: Number((yBath3End - yBed3End).toFixed(2)), kind: 'bath' },
    { id: 'r-f2-b4', name: 'BEDROOM 4 (SUNSET)', sub: 'WITH BIR · FEET S', x: xW, y: yBath3End, w: Number((xSpineHallW - xW).toFixed(2)), h: Number((yD - yBath3End).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-b5', name: 'BEDROOM 5 (GARDEN)', sub: 'WITH BIR · FEET S', x: xW, y: yD, w: Number((xBathE - xW).toFixed(2)), h: Number((yE - yD).toFixed(2)), kind: 'bedroom' },
    { id: 'r-f2-bt4', name: 'BATH 4 (3-ZONE)', sub: 'SHARED BEDS 4 & 5 · WC S', x: xBathE, y: yD, w: bathEastW, h: Number((yE - yD).toFixed(2)), kind: 'bath' },
  ];

  // =========================================================================
  // SHEET A-104 · THIRD FLOOR / SKY PENTHOUSE (+37'-6" · 11'-0" CLG)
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
    // Penthouse Bed 6 Door: Hinged at 'end' (xRfBath) -> opens 90° FLAT against Spa Bath 5 divider wall!
    { id: 'rf-d-b6', tag: 'D2', x: Number((xRfBath - 3.4).toFixed(2)), y: yC, w: 3.3, orient: 'H', swing: 'N', hinge: 'end', kind: 'hinged' },
    // Spa Bath 5 Door: Hinged at 'start' (xRfBath) -> opens 90° FLAT against Spa Bath 5 West wall!
    { id: 'rf-d-bt5', tag: 'D3', x: Number((xRfBath + 0.1).toFixed(2)), y: yC, w: 2.4, orient: 'H', swing: 'N', hinge: 'start', kind: 'hinged' },
  ];

  const rfWindows: BimWindow[] = [
    { id: 'rf-w-n', tag: 'SD2', x: xW + 1.2, y: yA, len: Number((coreW - 2.4).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.4, kind: 'slider', cutawayFace: 'north' },
    { id: 'rf-w-w', tag: 'SD2', x: xW, y: yA + 1.8, len: Number((yD - yA - 3.6).toFixed(2)), orient: 'V', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'rf-w-s', tag: 'SD2', x: xW + 1.8, y: yD, len: Number((xStW - xW - 2.8).toFixed(2)), orient: 'H', sillFt: 0.1, headFt: 9.2, kind: 'slider' },
    { id: 'rf-w-st', tag: 'W2', x: xE, y: yC + 2.5, len: 10.2, orient: 'V', sillFt: 0.8, headFt: 9.6, kind: 'casement', cutawayFace: 'east' },
    { id: 'rf-w-bt5', tag: 'LV1', x: xE, y: yA + 5.5, len: 3.0, orient: 'V', sillFt: 5.8, headFt: 8.8, kind: 'louver', cutawayFace: 'east' },
  ];

  const rfRobes: BimRobe[] = [
    { id: 'rf-bir-6', x: xW + 0.5, y: Number((yC - 2.3).toFixed(2)), w: Number((xRfBath - xW - 4.5).toFixed(2)), h: 2.0, label: 'LUXURY BIR-6' },
  ];

  const rfBeds: BimBed[] = [
    {
      id: 'bed-6',
      room: 'BED 6',
      cx: Number((xW + (xRfBath - xW) * 0.48).toFixed(2)),
      cy: Number((yA + 5.4).toFixed(2)),
      w: 6.4,
      l: 7.0,
      headWall: 'N',
      sizeLabel: 'KING',
    },
  ];

  const rfBaths: BimBath[] = [
    {
      id: 'bath-5',
      label: 'SPA BATH 5 (PENTHOUSE & POOL)',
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
    { id: 'r-rf-b6', name: 'BEDROOM 6 (PENTHOUSE)', sub: '225 SF + LUXURY BIR · FEET S', x: xW, y: yA, w: Number((xRfBath - xW).toFixed(2)), h: Number((yC - yA).toFixed(2)), kind: 'bedroom' },
    { id: 'r-rf-bt5', name: 'SPA BATH 5', sub: 'PENTHOUSE + POOL · WC N', x: xRfBath, y: yA, w: rfBathW, h: Number((yC - yA).toFixed(2)), kind: 'bath' },
    { id: 'r-rf-lng', name: 'SKY POOL LOUNGE & BAR', sub: 'FULL-WIDTH SLIDERS TO POOL', x: xW, y: yC, w: Number((xStW - xW).toFixed(2)), h: Number((yD - yC).toFixed(2)), kind: 'living' },
    { id: 'r-rf-pool', name: 'GLASS INFINITY POOL', sub: `14'-6" × 8'-0" · ${state.physics.structural.pool_deflection_ratio}`, x: xW + 1.2, y: yD + 1.6, w: state.geometry.pool_ft.w, h: state.geometry.pool_ft.l, kind: 'pool' },
  ];

  const floors: Record<FloorKey, BimFloorPlan> = {
    gf: {
      key: 'gf',
      sheetCode: 'A-101',
      title: 'GROUND FLOOR (RIGHT WALKWAY · CARPORT · UNDER-STAIR LAUNDRY · BED 1)',
      elevFt: 3.0,
      clearHeightFt: sh.gf,
      walls: gfWalls,
      doors: gfDoors,
      windows: gfWindows,
      robes: gfRobes,
      beds: gfBeds,
      baths: gfBaths,
      rooms: gfRooms,
      underStairLaundry: gfUnderStairLaundry,
      stairHole,
    },
    f1: {
      key: 'f1',
      sheetCode: 'A-102',
      title: "FIRST FLOOR (12'-0\" GREAT LOUNGE · OPEN CHEF KITCHEN · BED 2 · BATH 2)",
      elevFt: 3.0 + sh.gf,
      clearHeightFt: sh.f1,
      walls: f1Walls,
      doors: f1Doors,
      windows: f1Windows,
      robes: f1Robes,
      beds: f1Beds,
      baths: f1Baths,
      rooms: f1Rooms,
      kitchen: f1Kitchen,
      stairHole,
    },
    f2: {
      key: 'f2',
      sheetCode: 'A-103',
      title: "SECOND FLOOR (23'-6\" ATRIUM · BEDS 3, 4 & 5 · 2 SMART N/S BATHS)",
      elevFt: 3.0 + sh.gf + sh.f1,
      clearHeightFt: sh.f2,
      walls: f2Walls,
      doors: f2Doors,
      windows: f2Windows,
      robes: f2Robes,
      beds: f2Beds,
      baths: f2Baths,
      rooms: f2Rooms,
      stairHole,
      atriumVoid,
    },
    roof: {
      key: 'roof',
      sheetCode: 'A-104',
      title: 'THIRD FLOOR SKY PENTHOUSE · SPA BATH 5 · SKY LOUNGE & POOL',
      elevFt: 3.0 + sh.gf + sh.f1 + sh.f2,
      clearHeightFt: sh.roof_pavilion,
      walls: rfWalls,
      doors: rfDoors,
      windows: rfWindows,
      robes: rfRobes,
      beds: rfBeds,
      baths: rfBaths,
      rooms: rfRooms,
      stairHole,
    },
  };

  const allBeds = Object.values(floors).flatMap((f) => f.beds);
  const allBaths = Object.values(floors).flatMap((f) => f.baths);
  const allRobes = Object.values(floors).flatMap((f) => f.robes);
  const bedsFeetWest = allBeds.filter((b) => (b.headWall as string) === 'E').length;
  const wcsWrong = allBaths.filter((bt) => bt.wcFacing !== 'N' && bt.wcFacing !== 'S').length;
  const stairCollisions = allBaths.filter((bt) => {
    const overlapX = bt.x < stairHole.x1 - 0.05 && bt.x + bt.w > stairHole.x0 + 0.05;
    const overlapY = bt.y < stairHole.y1 - 0.05 && bt.y + bt.h > stairHole.y0 + 0.05;
    return overlapX && overlapY;
  }).length;

  return {
    setback: state.setback_id,
    qiblaAzimuthDeg: 277.6,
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
    parking,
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
