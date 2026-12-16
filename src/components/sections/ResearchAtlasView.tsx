'use client';

import React from 'react';
import {
  CloudRain,
  Compass,
  Droplets,
  Layers,
  ShieldAlert,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { StudioPayload } from '@/lib/types';
import { REAL_SOIL_REPORT } from '@/lib/soilReport';

interface ResearchAtlasViewProps {
  data: StudioPayload;
}

export const ResearchAtlasView: React.FC<ResearchAtlasViewProps> = ({ data }) => {
  const { research_atlas: atlas } = data;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
          Faridpur Scientific Site Research Reference
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-white">
          Chunaghata / Guhalakshmipur Bioclimatic, Solar, Wind & Soil Atlas
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Coordinates: {atlas.astronomy.latitude_deg}° N, {atlas.astronomy.longitude_deg}° E ({atlas.astronomy.km_north_of_tropic} km north of Tropic of Cancer) · {data.climate.source}
        </p>
      </div>

      {/* Row 1: Solar Azimuth & Seasonal Wind Rose Diagram + Key Storm/Hydrology Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Compass className="h-4 w-4 text-amber-400" /> Faridpur Solar Azimuth & Seasonal Wind Rose (23.62° N)
          </div>
          <svg viewBox="0 0 420 330" className="mx-auto w-full max-w-[440px]">
            <rect width="420" height="330" rx="12" fill="#090d14" />
            {/* Compass Rings */}
            <circle cx="210" cy="168" r="118" fill="none" stroke="#1e293b" strokeDasharray="4 4" />
            <circle cx="210" cy="168" r="78" fill="none" stroke="#1e293b" />
            <line x1="210" y1="36" x2="210" y2="300" stroke="#1e293b" />
            <line x1="76" y1="168" x2="344" y2="168" stroke="#1e293b" />

            {/* Brutal West Afternoon Sun Glare Wedge (245° -> 296° WNW!) */}
            <path d="M 210,168 L 106,115 A 118 118 0 0 0 108,218 Z" fill="#ef4444" fillOpacity="0.18" stroke="#f97316" strokeWidth="1.5" />
            <text x="116" y="164" textAnchor="middle" fill="#fb923c" fontSize="8" fontWeight="800" fontFamily="JetBrains Mono">WEST GLARE</text>
            <text x="116" y="176" textAnchor="middle" fill="#fdba74" fontSize="7.2" fontFamily="JetBrains Mono">245°–296° WNW</text>

            {/* Monsoon & Summer Cool Breeze Wedge (SSE 170°!) */}
            <path d="M 210,168 L 266,272 A 118 118 0 0 1 162,276 Z" fill="#06b6d4" fillOpacity="0.2" stroke="#22d3ee" strokeWidth="1.5" />
            <text x="214" y="256" textAnchor="middle" fill="#22d3ee" fontSize="8" fontWeight="800" fontFamily="JetBrains Mono">SSE 170° BREEZE</text>
            <text x="214" y="268" textAnchor="middle" fill="#a5f3fc" fontSize="7" fontFamily="JetBrains Mono">3.6 m/s (Apr–Sep)</text>

            {/* Winter Cool Breeze (NNE) */}
            <path d="M 210,168 L 204,54 A 114 114 0 0 1 278,76 Z" fill="#34d399" fillOpacity="0.14" stroke="#10b981" strokeDasharray="3 2" />
            <text x="242" y="92" textAnchor="middle" fill="#6ee7b7" fontSize="7.2" fontWeight="700" fontFamily="JetBrains Mono">WINTER N/NE</text>

            {/* June 21 & Dec 21 Sun Arcs */}
            <path d="M 314,116 Q 210,148 106,115" fill="none" stroke="#f97316" strokeWidth="2.4" />
            <path d="M 314,218 Q 210,234 108,218" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />

            {/* Plot Rectangle (Oriented North Up) */}
            <rect x="200" y="142" width="20" height="48" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="210" y="170" textAnchor="middle" fill="#fde68a" fontSize="6.5" fontWeight="800" fontFamily="JetBrains Mono">PLOT</text>

            {/* Cardinal Labels */}
            <text x="210" y="24" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">N (8&apos;-0&quot; ACCESS LANE)</text>
            <text x="210" y="318" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">S (GARDEN · POOL · 20° PV)</text>
            <text x="42" y="172" textAnchor="middle" fill="#fb923c" fontSize="9" fontWeight="800" fontFamily="JetBrains Mono">W (MAIN RD)</text>
            <text x="372" y="172" textAnchor="middle" fill="#94a3b8" fontSize="8.2" fontWeight="800" fontFamily="JetBrains Mono">E (NEIGHBOR)</text>
          </svg>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
          <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Sun className="h-4 w-4" /> Tropical Solar Extremes
            </div>
            <div className="mt-3 space-y-2 font-mono text-xs text-slate-300">
              <div className="flex justify-between"><span>Jun 21 Sunset Az</span><span className="font-bold text-orange-300">{atlas.astronomy.jun21.sunset_az}° WNW</span></div>
              <div className="flex justify-between"><span>Jun 21 Noon Alt</span><span className="font-bold text-white">{atlas.astronomy.jun21.noon_alt}° Zenith</span></div>
              <div className="flex justify-between"><span>Dec 21 Noon Alt</span><span className="font-bold text-amber-300">{atlas.astronomy.dec21.noon_alt}° Low South</span></div>
              <div className="flex justify-between"><span>Optimal PV Tilt</span><span className="font-bold text-emerald-400">20° True South</span></div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Wind className="h-4 w-4" /> BNBC Wind & Kalbaishakhi
            </div>
            <div className="mt-3 space-y-2 font-mono text-xs text-slate-300">
              <div className="flex justify-between"><span>BNBC Basic Wind</span><span className="font-bold text-white">{atlas.wind_and_storm.bnbc_basic_wind_kmh} km/h</span></div>
              <div className="flex justify-between"><span>Kalbaishakhi Gust</span><span className="font-bold text-amber-300">{atlas.wind_and_storm.kalbaishakhi_gust_kmh} km/h (NW)</span></div>
              <div className="flex justify-between"><span>Canopy Uplift</span><span className="font-bold text-cyan-300">{atlas.wind_and_storm.canopy_uplift_kpa} kPa</span></div>
              <div className="flex justify-between"><span>Monsoon Breeze</span><span className="font-bold text-emerald-400">{atlas.wind_and_storm.summer_breeze_dir}</span></div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
              <CloudRain className="h-4 w-4" /> Rainwater & Hydrology
            </div>
            <div className="mt-3 space-y-2 font-mono text-xs text-slate-300">
              <div className="flex justify-between"><span>Annual Rainfall</span><span className="font-bold text-white">{atlas.summary_climate.annual_rain_mm} mm/yr</span></div>
              <div className="flex justify-between"><span>Harvestable Yield</span><span className="font-bold text-sky-300">{(atlas.hydrology.annual_harvest_l / 1000).toFixed(0)}k L/yr</span></div>
              <div className="flex justify-between"><span>Self-Sufficient</span><span className="font-bold text-emerald-400">{atlas.hydrology.months_self_sufficient} months/yr</span></div>
              <div className="text-[11px] font-sans text-slate-400 pt-1">{atlas.hydrology.aquifer_guidance}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <ShieldAlert className="h-4 w-4" /> Flood Plinth & Ramp
            </div>
            <div className="mt-3 space-y-2 font-mono text-xs text-slate-300">
              <div className="flex justify-between"><span>Seismic Zone</span><span className="font-bold text-amber-300">{atlas.geotechnical.seismic_zone}</span></div>
              <div className="flex justify-between"><span>Flood Plinth</span><span className="font-bold text-white">+{atlas.geotechnical.plinth_height_ft}&apos;-0&quot;</span></div>
              <div className="flex justify-between"><span>Driveway Ramp</span><span className="font-bold text-white">{atlas.geotechnical.ramp_slope}</span></div>
              <div className="flex justify-between"><span>Corolla Cross Margin</span><span className="font-bold text-emerald-400">+{atlas.geotechnical.ramp_clearance_margin_mm} mm</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 12-Month Faridpur Bioclimate Matrix */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11151f]">
        <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3.5 text-sm font-bold text-white">
          <Thermometer className="h-4 w-4 text-amber-400" /> 12-Month Faridpur Psychrometric & Comfort Matrix
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left font-mono text-xs">
            <thead className="bg-white/5 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Month</th>
                <th className="px-4 py-2.5">High / Low</th>
                <th className="px-4 py-2.5">Humidity</th>
                <th className="px-4 py-2.5">Heat Index</th>
                <th className="px-4 py-2.5">Rain (mm)</th>
                <th className="px-4 py-2.5">Solar GHI</th>
                <th className="px-4 py-2.5">Passive / AC Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {atlas.monthly_bioclimate.map((m) => (
                <tr key={m.month} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-2 font-bold text-white">{m.month}</td>
                  <td className="px-4 py-2 text-amber-300">{m.t_high_c}° / {m.t_low_c}°C</td>
                  <td className="px-4 py-2 text-sky-300">{m.rh_pct}%</td>
                  <td className="px-4 py-2 text-orange-300">{m.heat_index_c}°C</td>
                  <td className="px-4 py-2 text-cyan-300">{m.rain_mm} mm</td>
                  <td className="px-4 py-2 text-slate-300">{m.ghi_kwh_m2_day} kWh/m²</td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        m.mode_code === 'passive'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : m.mode_code === 'fan'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {m.comfort_mode}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 3: Wall Assembly Thermal Comparison + Geotechnical Soil Strata */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Layers className="h-4 w-4 text-amber-400" /> West Wall Assembly Thermal Lag Comparison
          </div>
          <div className="space-y-2.5">
            {atlas.wall_assemblies.map((w) => (
              <div key={w.name} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{w.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      w.status === 'PASS'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : w.status === 'WARN'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-red-500/15 text-red-300'
                    }`}
                  >
                    {w.status}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-[11px] text-slate-400">
                  <span>U: {w.u_wm2k} W/m²K</span>
                  <span>Lag: {w.time_lag_hr} hr</span>
                  <span>Peak Inner: {w.peak_inner_c}°C</span>
                </div>
                <div className="mt-1 text-xs text-slate-400">{w.verdict}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Droplets className="h-4 w-4 text-sky-400" /> Actual Plot SPT Profile (BH-01 &amp; BH-02 · Dag {REAL_SOIL_REPORT.bsDagNo})
            </span>
            <span className="font-mono text-[10px] font-bold text-amber-300">GWL {REAL_SOIL_REPORT.gwlM}m · USCS CL</span>
          </div>
          <div className="space-y-2">
            {REAL_SOIL_REPORT.sptLog.slice(0, 6).map((s) => (
              <div key={s.depthFt} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${s.bh1N <= 2 && s.bh2N <= 2 ? 'bg-red-400' : 'bg-amber-400'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap justify-between gap-2 font-mono text-xs">
                    <span className="font-bold text-white">{s.depthFt}&apos; ({s.depthM}m) · {s.strata}</span>
                    <span className="text-amber-300">BH1 N={s.bh1N} · BH2 N={s.bh2N}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {s.qaBh1SqTsf
                      ? `Unimproved qₐ: ${s.qaBh1SqTsf} / ${s.qaBh2SqTsf} TSF · Precast 12" allow: ${s.precast12AllowTons}T`
                      : `Very soft clay continues — 60' 12" precast pile yields only ${s.precast12AllowTons}T`}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] text-emerald-300">
            Report Rec. ({REAL_SOIL_REPORT.firm}): 491 × 8&quot;Ø × 30&apos; Sand Compaction Piles @ 1&apos;-6&quot; c/c → 1.10 TSF @ 5&apos;-6&quot; + Compensated RCC Mat.
          </p>
        </div>
      </div>

      {/* Row 4: Engineering Design Rules */}
      {atlas.design_rules && atlas.design_rules.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <h3 className="mb-3 font-display text-base font-bold text-white">
            Science-Backed Architectural Design Rules Embedded in This Residence
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {atlas.design_rules.map((r) => (
              <div key={r.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="font-bold text-amber-400">{r.id} · {r.domain}</span>
                  <span className="text-emerald-400">{r.impact}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-white">{r.rule}</div>
                <div className="mt-1 text-[11px] text-slate-400">{r.finding}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
