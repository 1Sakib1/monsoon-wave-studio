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

console.log('ALL 6 MODEL x SETBACK BIM ZERO-CLASH AUDITS PASSED!');
