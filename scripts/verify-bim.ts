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

// Explicit V3 Architectural Uniqueness Assertions (Zero Photocopying from V1/V2!)
for (const setback of setbacks) {
  const baseState = data.states[`monsoon_wave__${setback}`];
  const v2 = buildBimModel(resolveModelState(baseState, 'tropical_pavilion'), 'tropical_pavilion');
  const v3 = buildBimModel(resolveModelState(baseState, 'verdant_cframe'), 'verdant_cframe');
  const checks: [string, boolean][] = [
    ['V3 uses West Switchback U-Stair (uStair)', Boolean(v3.uStair && v3.uStair.kind === 'west_u_lantern')],
    ['V3 uses East-Wall TV Living Salon', v3.livingLayout === 'east_tv'],
    ['V3 uses unique Center-Split Grid (xSp != V2)', v3.env.xSp !== v2.env.xSp],
    ['V3 places 2F Master Bath 3 on NE East wet-wall', v3.floors.f2.baths[0].x > v3.env.xSp],
    ['V3 places rooftop pool on West-Edge N-S', Boolean(v3.poolPos && v3.poolPos.x < v3.env.xSp)],
    ['V3 places GF Bath 1 on SW thermal buffer', v3.floors.gf.baths[0].x < v3.env.xSp],
  ];
  for (const [label, pass] of checks) {
    if (!pass) {
      console.error(`[FAIL] Uniqueness check (${setback}): ${label}`);
      process.exit(1);
    }
  }
  console.log(`[PASS] V3 Uniqueness (${setback}): Split-Core xSp=${v3.env.xSp}', West U-Stair, East TV/Kitchen, NE Bath 3, West-Edge Lap Pool`);
}

console.log('ALL 6 MODEL x SETBACK BIM ZERO-CLASH + V3 UNIQUENESS AUDITS PASSED!');
