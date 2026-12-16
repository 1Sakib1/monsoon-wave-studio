'use client';

import React from 'react';
import {
  Banknote,
  Car,
  CheckCircle2,
  Droplets,
  Flame,
  ShieldCheck,
  Sun,
  Wind,
} from 'lucide-react';
import { DesignState, SetbackId, StudioPayload, UnitSystem } from '@/lib/types';
import { fmtGapIn } from '@/lib/units';

interface EngineeringViewProps {
  data: StudioPayload;
  state: DesignState;
  setback: SetbackId;
  usePiling: boolean;
  unit: UnitSystem;
  onSetSetback: (s: SetbackId) => void;
  onTogglePiling: () => void;
}

export const EngineeringView: React.FC<EngineeringViewProps> = ({
  data,
  state,
  setback,
  usePiling,
  unit,
  onSetSetback,
  onTogglePiling,
}) => {
  const { solar, thermal, ventilation, structural, vehicles, boq } = state.physics;
  const { research_atlas: atlas } = data;
  const maxRain = Math.max(...atlas.monthly_bioclimate.map((m) => m.rain_mm), 1);
  const maxPv = Math.max(...solar.monthly_pv_kwh, 1);

  const p1Cost = usePiling ? boq.phase1_piled_lakh : boq.phase1_shallow_lakh;
  const totalCost = usePiling ? boq.total_piled_lakh : boq.total_shallow_lakh;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6">
      {/* Header & Regulatory / Soil Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#11151f] p-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
            Science-Backed Faridpur Architectural Audit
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
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Foundation: {usePiling ? 'Cast-in-Situ Piles (+৳10L)' : 'Shallow Mat Footing'}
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
            Deep curved West overhangs + perforated terracotta jali + AAC insulated cavity walls drop monthly peak AC electricity from `৳{thermal.monthly_ac_bill_baseline_bdt.toLocaleString()}` to `৳{thermal.monthly_ac_bill_net_bdt.toLocaleString()}`.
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
            Verified Bangladesh Meteorological Dept Faridpur wind (`3.6 m/s @ 10m` → `{ventilation.local_breeze_ms} m/s` local) channeled through the `23'-6"` open atrium and East stair stack exhaust (`{ventilation.stack_height_ft}'` draw).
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
              <div className="text-base font-bold text-emerald-400">{fmtGapIn(vehicles.side_wall_gap_in, unit)}</div>
              <div className="text-[9px] text-slate-400">West SUV</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2.5">
              <div className="text-base font-bold text-emerald-400">{fmtGapIn(vehicles.center_door_gap_in, unit)}</div>
              <div className="text-[9px] text-slate-400">Center Gap</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2.5">
              <div className="text-base font-bold text-emerald-400">{fmtGapIn(vehicles.east_sedan_gap_in ?? 64, unit)}</div>
              <div className="text-[9px] text-slate-400">East Open</div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Front concrete arch leg terminates cleanly at `y = 7'-0"` — behind that point the East bay is 100% open over the flush granite walkway so ALL doors of both RHD vehicles open effortlessly.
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

      {/* Phased Construction BOQ Summary */}
      <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-amber-400" />
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Transparent 3-Phase Faridpur Construction BOQ ({usePiling ? 'Piled' : 'Shallow Mat'})
              </h3>
              <p className="text-xs text-slate-400">
                Includes {boq.concrete_m3} m³ RCC, {boq.rebar_tons} tons 500W steel, sub-plinth Septic/Soak/UGR & curved concrete formwork
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-amber-500/15 px-4 py-2 font-mono text-sm font-bold text-amber-300">
            Total Turnkey: ৳{totalCost} Lakhs
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="font-mono text-xs font-bold text-amber-400">PHASE 1 · MOVE-IN CORE</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">৳{p1Cost} Lakhs</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Foundation, +3&apos; flood plinth, 6,880L Septic/Soak/10,160L UGR, full 11-column structural frame for GF+1F, curved carport U-arch, GF Laundry & Bed 1, 1F Grand 12&apos; Living/Kitchen/Bed 2 ready for family move-in.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="font-mono text-xs font-bold text-sky-400">PHASE 2 · UPPER FAMILY FLOORS</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">৳{boq.phase2_lakh} Lakhs</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Second floor (`11'-6"` ceiling) with Beds 3, 4 & 5, 3 accurate 3-zone baths, 2F glass sky-gallery bridge over the `23'-6"` lounge atrium, West curved balconies & full S-curve perforated terracotta brick wave.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="font-mono text-xs font-bold text-emerald-400">PHASE 3 · SKY PENTHOUSE, POOL & SOLAR</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">৳{boq.phase3_lakh} Lakhs</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Third-floor Bed 6 penthouse suite, Sky Pool Lounge, 14&apos;-6&quot;×8&apos;-0&quot; acrylic glass-edge rooftop pool, cantilevered backlit Burma-teak roof canopy, and 6.38 kW 20° True-South bifacial solar + battery system.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
