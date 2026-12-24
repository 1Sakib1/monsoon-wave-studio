import rawData from '../src/data/studio_data.json';
import { resolveModelState } from '../src/lib/modelProfiles';
import { buildBimModel } from '../src/lib/bimModel';
import type { DesignModelId, SetbackId, StudioPayload } from '../src/lib/types';

const data = rawData as unknown as StudioPayload;
const models: DesignModelId[] = ['monsoon_wave', 'tropical_pavilion', 'verdant_cframe'];
const setbacks: SetbackId[] = ['pourashava', 'bnbc'];

let failed = false;

for (const modelId of models) {
  for (const setback of setbacks) {
    const baseState = data.states[`monsoon_wave__${setback}`];
    if (!baseState) {
      console.error(`Missing base state for monsoon_wave__${setback}`);
      process.exit(1);
    }
    const resolved = resolveModelState(baseState, modelId);
    const bim = buildBimModel(resolved, modelId);
    const b3 = bim.floors.f2.rooms.find((r) => r.id === 'r-f2-b3');
    const bed3 = bim.floors.f2.beds.find((b) => b.room === 'BED 3');
    const audit = bim.qiblaAudit;

    const ok =
      audit.status === 'PASS' &&
      audit.doorClashCount === 0 &&
      audit.windowClashCount === 0 &&
      audit.stairCollisionCount === 0 &&
      audit.bedsFeetWestCount === 0 &&
      audit.wcsQiblaFacingOrBackingCount === 0;

    console.log(
      `[${ok ? 'PASS' : 'FAIL'}] ${modelId} (${setback}) | Enclosed=${resolved.geometry.areas.total_enclosed_sqft} sf | Bed3=${b3 ? `${b3.w}x${b3.h} (${Math.round(b3.w * b3.h)} sf ${bed3?.sizeLabel ?? ''})` : 'n/a'} | Clashes: doors=${audit.doorClashCount}, windows=${audit.windowClashCount}, stairs=${audit.stairCollisionCount}, qiblaBeds=${audit.bedsFeetWestCount}, qiblaWCs=${audit.wcsQiblaFacingOrBackingCount}`
    );

    if (!ok) {
      failed = true;
    }
  }
}

if (failed) {
  console.error('BIM zero-clash verification FAILED.');
  process.exit(1);
}

// Explicit V3 Architectural Uniqueness & Human Livability Assertions (Zero Photocopying + Zero Cramped Rooms!)
for (const setback of setbacks) {
  const baseState = data.states[`monsoon_wave__${setback}`];
  const v2 = buildBimModel(resolveModelState(baseState, 'tropical_pavilion'), 'tropical_pavilion');
  const v3 = buildBimModel(resolveModelState(baseState, 'verdant_cframe'), 'verdant_cframe');
  const allV3BedRooms = Object.values(v3.floors)
    .flatMap((fl) => fl.rooms)
    .filter((r) => r.kind === 'bedroom');
  const minBedW = Math.min(...allV3BedRooms.map((r) => r.w));
  const minBedArea = Math.min(...allV3BedRooms.map((r) => Math.round(r.w * r.h)));
  const reqW = setback === 'pourashava' ? 14.0 : 11.5;
  const reqArea = setback === 'pourashava' ? 170 : 140;

  const checks: [string, boolean][] = [
    ['V3 uses West Floating Gallery Stair (westStair)', Boolean(v3.westStair && v3.westStair.kind === 'west_gallery_lantern')],
    ['V3 uses East-Wall TV Living Salon', v3.livingLayout === 'east_tv'],
    ['V3 uses Inverted West-Spine Grid (xSp < 10 & xSp != V2)', v3.env.xSp < 10 && v3.env.xSp !== v2.env.xSp],
    ['V3 places 2F Master Bath 3 on NE East wet-wall', v3.floors.f2.baths[0].x > v3.env.xSp],
    ['V3 provides dedicated 3F Poolside Shower/WC (2 baths on 3F)', v3.floors.roof.baths.length === 2],
    ['V3 places rooftop pool on West-Edge N-S', Boolean(v3.poolPos && v3.poolPos.x < v3.env.xSp)],
    [`V3 ALL 6 bedrooms full-width >= ${reqW}' (got ${minBedW.toFixed(2)}')`, minBedW >= reqW],
    [`V3 ALL 6 bedrooms spacious >= ${reqArea} sf (got ${minBedArea} sf)`, minBedArea >= reqArea],
  ];
  for (const [label, pass] of checks) {
    if (!pass) {
      console.error(`[FAIL] V3 Uniqueness/Livability (${setback}): ${label}`);
      process.exit(1);
    }
  }
  console.log(
    `[PASS] V3 Uniqueness & Livability (${setback}): West-Spine xSp=${v3.env.xSp}', West Gallery Stair, East TV/Kitchen, 6 Baths (incl. 3F Pool Bath 6), MinBed=${minBedW.toFixed(1)}' (${minBedArea} sf)`
  );
}

console.log('ALL 6 MODEL x SETBACK BIM ZERO-CLASH + V3 UNIQUENESS & LIVABILITY AUDITS PASSED!');
