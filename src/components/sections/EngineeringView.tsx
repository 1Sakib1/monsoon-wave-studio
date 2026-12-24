'use client';

import React from 'react';
import {
  AlertTriangle,
  Banknote,
  Car,
  CheckCircle2,
  Droplets,
  Flame,
  Layers,
  ShieldCheck,
  Sun,
  Wind,
} from 'lucide-react';
import { DesignModelId, DesignState, SetbackId, StudioPayload, UnitSystem } from '@/lib/types';
import { MODEL_META } from '@/lib/modelProfiles';
import { fmtGapIn } from '@/lib/units';
import { REAL_SOIL_REPORT } from '@/lib/soilReport';

interface EngineeringViewProps {
  data: StudioPayload;
  state: DesignState;
  modelId: DesignModelId;
  setback: SetbackId;
  usePiling: boolean;
  unit: UnitSystem;
  onSetSetback: (s: SetbackId) => void;
  onTogglePiling: () => void;
}

export const EngineeringView: React.FC<EngineeringViewProps> = ({
  data,
  state,
  modelId,
  setback,
  usePiling,
  unit,
  onSetSetback,
  onTogglePiling,
}) => {
  const { solar, thermal, ventilation, structural, vehicles, boq } = state.physics;
  const { research_atlas: atlas } = data;
  const meta = MODEL_META[modelId];
  const isV2 = modelId === 'tropical_pavilion';
  const isV3 = modelId === 'verdant_cframe';
  const maxRain = Math.max(...atlas.monthly_bioclimate.map((m) => m.rain_mm), 1);
  const maxPv = Math.max(...solar.monthly_pv_kwh, 1);

  const sandPileDelta = 15.5;
  const deepPileDelta = 30.0;
  const roofShadeSavings = meta.roofCostSavedLakh;
  const p1Cost = Number((boq.phase1_shallow_lakh + (usePiling ? deepPileDelta : sandPileDelta)).toFixed(1));
  const p3Cost = Number(Math.max(12.0, boq.phase3_lakh - roofShadeSavings).toFixed(1));
  const totalCost = Number((boq.total_shallow_lakh + (usePiling ? deepPileDelta : sandPileDelta) - roofShadeSavings).toFixed(1));

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6">
      {/* Header & Regulatory / Soil Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#11151f] p-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
            Science-Backed Faridpur Architectural Audit · {meta.shortName}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Bioclimatic Physics, BNBC Structure, MEP & Phased BOQ
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Site: {data.meta.location.name} ({atlas.astronomy.latitude_deg}° N, {atlas.astronomy.longitude_deg}° E) · {data.climate.source}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/10 bg-[#090b10] p-1 text-xs">
            {(['pourashava', 'bnbc'] as SetbackId[]).map((id) => (
              <button
                key={id}
                onClick={() => onSetSetback(id)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  setback === id ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {id === 'pourashava' ? 'Pourashava Setback' : 'Strict BNBC 2020'}
              </button>
            ))}
          </div>
          <button
            onClick={onTogglePiling}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              usePiling
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
            }`}
          >
            Soil Foundation: {usePiling ? 'Deep 95\' Piles (Pending Bore)' : '30\' Sand Piles + RCC Mat (Report Rec.)'}
          </button>
        </div>
      </div>

      {/* 6 Core Engineering Audit Pillars */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* Solar & PV */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Sun className="h-4 w-4 text-amber-400" /> Solar Shading & 6.38 kW PV
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {solar.status}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 font-mono">
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-amber-400">-{solar.west_heat_reduction_pct}%</div>
              <div className="text-[10px] text-slate-400">West Heat Cut</div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-white">{solar.annual_pv_kwh.toLocaleString()}</div>
              <div className="text-[10px] text-slate-400">kWh / Year @ 20°S</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Two low-profile cyclone-rated True-South rows (`11 × 580 W` bifacial N-Type) generate `৳{(solar.annual_savings_bdt / 1000).toFixed(0)}k/yr` net-metered savings (`{solar.payback_years} yr` payback) with 0% shade from the rear-core OHT.
          </p>
        </div>

        {/* Thermal & AC */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Flame className="h-4 w-4 text-orange-400" /> Cooling Load & Thermal Mass
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {thermal.status}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 font-mono">
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-sky-400">{thermal.ac_tonnage_tr} TR</div>
              <div className="text-[10px] text-slate-400">vs {thermal.baseline_box_tr} TR Box</div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-emerald-400">-{thermal.cooling_reduction_pct}%</div>
              <div className="text-[10px] text-slate-400">Peak AC Reduction</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            {isV3
              ? `West Gallery Stair Lantern + stacked 68 sf SW thermal-buffer baths + curved C-frame shutters & AAC walls drop peak AC to just ${thermal.ac_tonnage_tr} TR (৳${thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo vs ৳${thermal.monthly_ac_bill_baseline_bdt.toLocaleString()}).`
              : `Deep curved West overhangs + perforated terracotta jali + AAC insulated cavity walls drop monthly peak AC electricity from ৳${thermal.monthly_ac_bill_baseline_bdt.toLocaleString()} to ৳${thermal.monthly_ac_bill_net_bdt.toLocaleString()}.`}
          </p>
        </div>

        {/* Monsoon Airflow */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Wind className="h-4 w-4 text-cyan-400" /> BMD SSE 170° Monsoon Flow
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {ventilation.status}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 font-mono">
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-cyan-400">{ventilation.ach_total} ACH</div>
              <div className="text-[10px] text-slate-400">vs {ventilation.ach_baseline_box} ACH Box</div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-white">{ventilation.local_breeze_ms} m/s</div>
              <div className="text-[10px] text-slate-400">Local Courtyard Breeze</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            {isV3
              ? `Verified BMD Faridpur wind (3.6 m/s @ 10m → ${ventilation.local_breeze_ms} m/s local) channeled through the Transverse 23'-0" Central Atrium above dining and exhausted up the 3-story West Gallery Staircase Lantern (${ventilation.stack_height_ft}' draw).`
              : `Verified Bangladesh Meteorological Dept Faridpur wind (3.6 m/s @ 10m → ${ventilation.local_breeze_ms} m/s local) channeled through the 23'-6" open atrium and East stair stack exhaust (${ventilation.stack_height_ft}' draw).`}
          </p>
        </div>

        {/* Structural Safety */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> BNBC Zone 2 & Pool Grid
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {structural.status}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 font-mono">
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-white">{structural.column_count} Cols</div>
              <div className="text-[10px] text-slate-400">0 Grid B Waste</div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-lg font-bold text-emerald-400">{structural.pool_deflection_ratio}</div>
              <div className="text-[10px] text-slate-400">Pool Beam Rigidity</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            6-column pool grid (`D–E`) supports `{structural.pool_water_tons}` tons of water with `{structural.pool_deflection_mm} mm` deflection (`{structural.pool_beam_size_in}` transfer beams) and `{Math.round(structural.column_utilization * 100)}%` max column utilization.
          </p>
        </div>

        {/* RHD Parking Kinematics */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Car className="h-4 w-4 text-sky-400" /> RHD 2-Car Ergonomics
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {vehicles.status}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-center">
            <div className="rounded-xl bg-white/5 p-2.5">
              <div className="text-base font-bold text-emerald-400">{fmtGapIn(65, unit)}</div>
              <div className="text-[9px] text-slate-400">West Open</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2.5">
              <div className="text-base font-bold text-emerald-400">{fmtGapIn(35, unit)}</div>
              <div className="text-[9px] text-slate-400">Center Gap</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2.5">
              <div className="text-base font-bold text-emerald-400">{fmtGapIn(38, unit)}</div>
              <div className="text-[9px] text-slate-400">East Driver</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Grounded concrete arch legs form ONLY a 3&apos;-1&quot; front portal (`y = 3.1&apos;..6.2&apos;`). Behind `y = 6.2&apos;` (where ALL car doors open), ZERO continuous concrete side walls obstruct exit — giving `38&quot;` unobstructed East RHD driver door clearance, `35&quot;` center &amp; `65&quot;` open West swing!
          </p>
        </div>

        {/* Sub-Plinth Faridpur MEP */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Droplets className="h-4 w-4 text-sky-400" /> Sub-Plinth Septic, Soak & UGR
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> BNBC PASS
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 font-mono">
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-base font-bold text-amber-300">6,880 L + 5&apos; Ø</div>
              <div className="text-[10px] text-slate-400">3-Ch Septic + Soak Pit</div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-base font-bold text-sky-300">10,160 L</div>
              <div className="text-[10px] text-slate-400">Potable UGR (19.9&apos; Safe)</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Full BNBC sanitation sized for 14 residents with `19.9'` horizontal separation between the NW honeycomb soak pit and East potable UGR (`≥ 12.0'` mandated) + dedicated GF Laundry & chute.
          </p>
        </div>
      </div>

      {/* Faridpur 12-Month Climate & Solar Harvest Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Monthly Rainfall & High Temps */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-white">Faridpur 12-Month Monsoon & Heat Profile</h3>
              <p className="text-xs text-slate-400">
                Annual rain: {atlas.summary_climate.annual_rain_mm} mm · Peak high: {atlas.summary_climate.peak_temp_c}°C ({atlas.summary_climate.extreme_heatwave_c}°C extreme)
              </p>
            </div>
          </div>
          <div className="flex h-44 items-end gap-2 pt-4">
            {atlas.monthly_bioclimate.map((m) => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="font-mono text-[9px] text-amber-300">{m.t_high_c}°</span>
                <div className="flex h-28 w-full items-end">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-sky-600/80 to-cyan-400/90 transition-all"
                    style={{ height: `${Math.max(8, (m.rain_mm / maxRain) * 100)}%` }}
                    title={`${m.month}: ${m.rain_mm} mm rain · ${m.t_high_c}°C high`}
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-400">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly 6.38 kW Solar Yield */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-white">Monthly 20° True-South Bifacial Solar Yield</h3>
              <p className="text-xs text-slate-400">
                Total: {solar.annual_pv_kwh.toLocaleString()} kWh/yr · SREDA WZPDCL Net-Metering Ready
              </p>
            </div>
          </div>
          <div className="flex h-44 items-end gap-2 pt-4">
            {solar.monthly_pv_kwh.map((kwh, idx) => (
              <div key={idx} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="font-mono text-[9px] text-slate-300">{Math.round(kwh)}</span>
                <div className="flex h-28 w-full items-end">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-amber-600/80 to-amber-300/95 transition-all"
                    style={{ height: `${Math.max(12, (kwh / maxPv) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-400">{data.climate.months[idx]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ACTUAL GEOTECHNICAL SOIL TEST REPORT ANALYSIS (SOUTH HOME ENGINEERING, FILE NO. 47) */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#161925] to-[#11151f] p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Layers className="h-3.5 w-3.5" /> Verified Plot Soil Test · {REAL_SOIL_REPORT.firm} · {REAL_SOIL_REPORT.date}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-white">
              Real Borehole SPT Engineering Math — Mouza {REAL_SOIL_REPORT.mouza}, Dag {REAL_SOIL_REPORT.bsDagNo}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Signed by {REAL_SOIL_REPORT.engineer} · Owner: {REAL_SOIL_REPORT.owner} · GWL: {REAL_SOIL_REPORT.gwlM} m (2&apos;-0&quot;) · {REAL_SOIL_REPORT.uscs}
            </p>
          </div>
          <span className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs font-bold text-amber-300">
            N = 1–2 Soft Clay to 60 ft → Ground Improvement Mandatory!
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Actual BH-01 & BH-02 SPT Table */}
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0b0e16] lg:col-span-7">
            <table className="w-full text-left font-mono text-[11px]">
              <thead className="bg-white/5 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-3 py-2">Depth</th>
                  <th className="px-3 py-2">BH-01 N</th>
                  <th className="px-3 py-2">BH-02 N</th>
                  <th className="px-3 py-2">Unimproved qₐ</th>
                  <th className="px-3 py-2">60&apos; Precast (12&quot;)</th>
                  <th className="px-3 py-2">Strata (ASTM D2487)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {REAL_SOIL_REPORT.sptLog.map((r) => (
                  <tr key={r.depthFt} className={r.bh1N <= 2 && r.bh2N <= 2 ? 'bg-red-500/[0.04]' : ''}>
                    <td className="px-3 py-1.5 font-bold text-white">{r.depthFt}&apos; ({r.depthM}m)</td>
                    <td className={`px-3 py-1.5 font-bold ${r.bh1N <= 2 ? 'text-red-400' : 'text-amber-300'}`}>{r.bh1N}</td>
                    <td className={`px-3 py-1.5 font-bold ${r.bh2N <= 2 ? 'text-red-400' : 'text-amber-300'}`}>{r.bh2N}</td>
                    <td className="px-3 py-1.5 text-slate-300">
                      {r.qaBh1SqTsf ? `${r.qaBh1SqTsf} / ${r.qaBh2SqTsf} TSF` : '—'}
                    </td>
                    <td className="px-3 py-1.5 text-sky-300">{r.precast12AllowTons} T</td>
                    <td className="px-3 py-1.5 font-sans text-slate-400">{r.strata}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right: Exact Mat & Sand-Pile Calculations + BUET Engineering Advisory */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
              <div className="font-mono text-[11px] font-bold text-emerald-300">
                OPTION A (REPORT PAGE 2 REC.) · SAND COMPACTION PILES + COMPENSATED MAT
              </div>
              <div className="mt-2 space-y-1 font-mono text-xs text-slate-200">
                <div className="flex justify-between"><span className="text-slate-400">Sand Compaction Grid</span><span className="font-bold">{REAL_SOIL_REPORT.sandPileSpec.pileCount} × 8&quot;Ø × 30&apos; @ 1&apos;-6&quot; c/c</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Total Sand Piling</span><span className="font-bold">{REAL_SOIL_REPORT.sandPileSpec.totalRft.toLocaleString()} RFT (৳{REAL_SOIL_REPORT.sandPileSpec.estSandPileLakh}L)</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Improved qₐ @ 5&apos;-6&quot;</span><span className="font-bold text-emerald-400">{REAL_SOIL_REPORT.improvedQaTsf.toFixed(2)} TSF (Plate Test Req.)</span></div>
                <div className="flex justify-between"><span className="text-slate-400">G+3 + AAC + PUF Roof</span><span className="font-bold text-sky-300">{meta.grossMatTsf} TSF gross / {meta.netMatTsf} TSF net (-{meta.roofWeightSavedTons}T!)</span></div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> CRITICAL BUET STRUCTURAL ADVISORY (G+3 + POOL)
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200">
                {REAL_SOIL_REPORT.deepPileWarning.note} Switching to <strong>lightweight AAC blocks (-145T)</strong> plus our <strong>{meta.roofLabel} (-{meta.roofWeightSavedTons}T, -৳{meta.roofCostSavedLakh}L)</strong> cuts net mat pressure to just <strong>{meta.netMatTsf} TSF</strong> vs 1.10 TSF improved capacity!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Phased Construction BOQ Summary */}
      <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-amber-400" />
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Soil-Calibrated 3-Phase Faridpur BOQ ({usePiling ? 'Deep 95\' End-Bearing Piles' : '30\' Sand Compaction Piles + 16" RCC Mat'})
              </h3>
              <p className="text-xs text-slate-400">
                Updated with real BH-01/BH-02 ground improvement (491 × 30&apos; sand piles + compensated mat), {boq.concrete_m3} m³ RCC, {boq.rebar_tons}T 500W steel &amp; 5 stacked baths
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-amber-500/15 px-4 py-2 font-mono text-sm font-bold text-amber-300">
            Total Turnkey: ৳{totalCost} Lakhs
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="font-mono text-xs font-bold text-amber-400">PHASE 1 · SOIL-PROOF MOVE-IN CORE</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">৳{p1Cost} Lakhs</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {usePiling ? '95\' deep end-bearing RCC piles (post confirmatory bore)' : '491 × 8"Ø × 30\' sand compaction piles + 16" compensated RCC mat @ 5\'-6"'}, +3&apos; flood plinth, Septic/Soak/UGR, 11-column frame for GF+1F,{' '}
              {isV3
                ? 'Inverted West-Spine frame, 3\'-0" covered entry veranda behind cars + slim bronze-wood canopy, 3\'-6" West Floating Gallery Stair & flat-standing under-stair laundry, 247 sf Grand Foyer, 202 sf SE Bed 1 & 68 sf SW Bath 1, plus 1F East-TV C-frame salon & 34"-48" aisle East-wall chef\'s kitchen + 202 sf Bed 2.'
                : isV2
                ? 'flat cantilevered charcoal carport canopy, GF Laundry/Bed 1/Bath 1 & 1F 22\'-6" Open-Ceiling Lounge + Glass-Divided Kitchen + Bed 2 + Bath 2.'
                : 'curved carport arch, GF Laundry/Bed 1/Bath 1 & 1F Grand 12\' Great Room + Open Chef\'s Kitchen + Bed 2 + Bath 2.'}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="font-mono text-xs font-bold text-sky-400">PHASE 2 · UPPER FAMILY FLOORS</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">৳{boq.phase2_lakh} Lakhs</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {isV3
                ? 'Second floor (11\'-3" ceiling) with 3 full-width 14\'-2"+ King suites: 190 sf NW Plumeria Master (Bed 3) w/ direct 1-door 72 sf NE Master Spa Bath 3, Transverse 23\'-0" Atrium & Glass Sky-Bridge, 171 sf East Atrium King Suite (Bed 4), 202 sf SE Garden King Suite (Bed 5) & stacked 68 sf SW Shared Bath 4.'
                : 'Second floor (11\'-6" ceiling) with Beds 3, 4 & 5, 2 smart zero-waste N/S baths (Master Bath 3 + Shared 79 sf Bath 4), 2F glass sky-gallery bridge over the 23\'-6" lounge atrium, West curved balconies & S-curve perforated terracotta brick wave.'}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="font-mono text-xs font-bold text-emerald-400">
              PHASE 3 · {isV3 ? 'OCULUS SUITE, WEST-EDGE LAP POOL & CANOPY ROOF' : isV2 ? 'PENTHOUSE, PLUNGE POOL & HIP ROOF' : 'SKY PENTHOUSE & PUF SHADE ROOF'}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-white">৳{p3Cost} Lakhs</span>
              <span className="font-mono text-[11px] font-bold text-emerald-400">(-৳{meta.roofCostSavedLakh}L vs RCC!)</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {isV3
                ? `Third-floor 223 sf NW Oculus King Penthouse (Bed 6) w/ private 1-door 72 sf NE Spa Bath 5, SEPARATE 47 sf Poolside Shower/WC (Bath 6) off the 247 sf Sky Pool Lounge & Bar, Flush-Step West-Edge 7'-6"×12'-0" Acrylic Sunset Lap Pool (9.8T, L/915) w/ 3 East entry steps straight from the 170 sf sun-lounger deck, flying 75mm PUF oculus canopy (-43T, 0.20 TSF net mat), concealed 4,500L OHT & 6.38 kW solar.`
                : isV2
                ? `Third-floor 243 sf Bed 6 penthouse suite, Spa Bath 5, Sky Pool Lounge, smart 12'-6"×7'-6" acrylic plunge pool (-3.1T), wide-eave (3'-6") 75mm PUF 10° hip shade roof (-42T, U=0.25), concealed 4,500L polymer OHT & flush 6.38 kW 20°S solar.`
                : `Third-floor 224 sf Bed 6 penthouse suite, 118 sf Spa Bath 5, 278 sf Sky Pool Lounge, 14'-6"×8'-0" acrylic glass-edge rooftop pool, lightweight 75mm PUF insulated standing-seam steel shade roof w/ teak soffit (-38T dead load, U=0.28), concealed 4,500L polymer OHT & seam-clamped 6.38 kW 20°S solar.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
