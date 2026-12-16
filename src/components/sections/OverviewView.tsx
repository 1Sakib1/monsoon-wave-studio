'use client';

import React from 'react';
import {
  ArrowRight,
  Box,
  Car,
  Compass,
  Droplets,
  FileSpreadsheet,
  Image as ImageIcon,
  Ruler,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { CameraPreset, DesignState, StudioView, UnitSystem } from '@/lib/types';
import { fmtArea, fmtLen } from '@/lib/units';

interface OverviewViewProps {
  state: DesignState;
  unit: UnitSystem;
  onNavigate: (view: StudioView, preset?: CameraPreset) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ state, unit, onNavigate }) => {
  const { areas } = state.geometry;
  const { solar, thermal, structural, vehicles, boq } = state.physics;

  const kpis = [
    {
      label: 'Plot, Qibla & 6 Beds',
      value: '3.01 Decimals · 6 BIR Suites',
      sub: `100% Qibla (277.6°W) · 0 walk-in waste · ${fmtArea(areas.total_enclosed_sqft, unit)} enclosed`,
      icon: Ruler,
    },
    {
      label: 'RHD 2-Car Carport',
      value: `${Math.round(vehicles.side_wall_gap_in)}" / ${Math.round(vehicles.center_door_gap_in)}" / ${Math.round(vehicles.east_sedan_gap_in ?? 64)}"`,
      sub: 'Corolla Cross + Family Sedan · 0 blocking slats',
      icon: Car,
    },
    {
      label: 'Raised Ceilings & Lounge',
      value: `11' · 12' · 11.5' · 11'`,
      sub: `23'-6" double-height open lounge (102 sf) + sky-bridge`,
      icon: Compass,
    },
    {
      label: 'Solar & Thermal Shield',
      value: `${solar.pv_capacity_kwp} kW · -${solar.west_heat_reduction_pct}% Heat`,
      sub: `${solar.annual_pv_kwh.toLocaleString()} kWh/yr @ 20°S · ${thermal.ac_tonnage_tr} TR AC`,
      icon: Sun,
    },
    {
      label: 'Sub-Plinth Faridpur MEP',
      value: '6,880L Septic · 10,160L UGR',
      sub: `5' Ø Soak Pit · 19.9' clean potable separation`,
      icon: Droplets,
    },
    {
      label: 'Phase 1 Structural BOQ',
      value: `৳${boq.phase1_shallow_lakh}L`,
      sub: `${structural.column_count} BNBC Zone 2 cols · Pool ${structural.pool_deflection_ratio}`,
      icon: ShieldCheck,
    },
  ];

  const highlights = [
    {
      title: 'P1 Sculptural Front Hero',
      tag: 'Approved Exterior',
      img: '/renders/p1-front-hero.jpg',
      desc: 'Board-formed concrete twin-legged carport U-arch crowned by an unbroken S-curve perforated terracotta brick wave, concave arched portals, and a floating teak roof canopy.',
      action: () => onNavigate('3d', 'hero'),
      cta: 'Inspect P1 in Live 3D',
    },
    {
      title: 'West Main-Road Landmark',
      tag: 'Main Road Exposure',
      img: '/renders/p2-west-mainroad.jpg',
      desc: 'Three stacked cantilevered curved sunset balconies and full-height terracotta jali screens turn the brutal 296° WNW summer glare into Faridpur’s signature landmark.',
      action: () => onNavigate('3d', 'west'),
      cta: 'Orbit West Elevation',
    },
    {
      title: "23'-6\" Double-Height Lounge",
      tag: 'Spatial Heart',
      img: '/renders/p3-double-height-lounge.jpg',
      desc: 'Grand 12-foot first-floor living room & 11-foot waterfall quartz kitchen soaring into a 102 sf open atrium with a 2F frameless glass sky-gallery bridge.',
      action: () => onNavigate('3d', 'lounge'),
      cta: 'Cutaway Lounge in 3D',
    },
    {
      title: 'Rooftop Infinity Pool & Solar',
      tag: 'Sky Resort',
      img: '/renders/p6-rooftop-pool.jpg',
      desc: '6-column acrylic glass-edge lap pool over Grid D–E (L/672 rigidity) paired with cyclone-rated 2-row 20° True-South bifacial solar panels.',
      action: () => onNavigate('3d', 'roof'),
      cta: 'Explore Rooftop in 3D',
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-4 py-6 sm:px-6 lg:py-8">
      {/* Full-Bleed Architectural Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#11151f] shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[340px] sm:min-h-[440px] lg:col-span-7 lg:min-h-[560px]">
            <img
              src="/renders/p1-front-hero.jpg"
              alt="The Monsoon Wave Residence Faridpur — Approved P1 Golden-Hour Front Hero"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090b10] via-transparent to-black/25 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#11151f]" />
            <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[11px] font-semibold text-amber-300 backdrop-blur-md">
              CHUNAGHATA · FARIDPUR · 23.618° N, 89.842° E
            </div>
          </div>

          <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div className="space-y-3">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
                Architectural & Engineering Studio
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.1]">
                The Monsoon Wave Residence
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                A climate-engineered 6-bedroom duplex residence for a 3.01-decimal ({fmtLen(24.333, unit)} × {fmtLen(52.0, unit)}/{fmtLen(55.667, unit)}) North-facing Faridpur plot — unifying sculpted board-formed concrete arches, a continuous terracotta brick wave, unobstructed 2-car RHD arrival, and a glass-edge rooftop pool.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('3d', 'hero')}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                <Box className="h-4 w-4" /> Explore Interactive 3D
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onNavigate('cad')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <FileSpreadsheet className="h-4 w-4 text-sky-400" /> White CAD Blueprints
              </button>
              <button
                onClick={() => onNavigate('gallery')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <ImageIcon className="h-4 w-4 text-amber-300" /> Photoreal Gallery
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5 font-mono">
              <div>
                <div className="text-lg font-bold text-white">{fmtArea(areas.total_builtup_sqft, unit)}</div>
                <div className="text-[11px] text-slate-400">Total Built-Up</div>
              </div>
              <div>
                <div className="text-lg font-bold text-emerald-400">100% PASS</div>
                <div className="text-[11px] text-slate-400">Qibla · BNBC · RHD</div>
              </div>
              <div>
                <div className="text-lg font-bold text-amber-400">{state.score.overall}/100</div>
                <div className="text-[11px] text-slate-400">Physics Score</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Executive Engineering KPI Grid */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#11151f] p-4 transition hover:border-amber-500/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-400">{item.label}</div>
                <div className="mt-0.5 font-display text-base font-bold text-white">{item.value}</div>
                <div className="mt-0.5 text-xs text-slate-400">{item.sub}</div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Architectural Highlights Linking Directly to Live 3D Views */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
              Synchronized 3D · CAD · Photoreal Vision
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              Signature Architectural Moments
            </h2>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="text-xs font-semibold text-amber-400 hover:text-amber-300"
          >
            View all 6 photoreal plates →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {highlights.map((h) => (
            <article
              key={h.title}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#11151f] transition hover:border-amber-500/35"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                <img
                  src={h.img}
                  alt={h.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300 backdrop-blur">
                  {h.tag}
                </span>
              </div>
              <div className="flex flex-col gap-3 p-5">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">{h.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{h.desc}</p>
                </div>
                <button
                  onClick={h.action}
                  className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-amber-400 transition group-hover:text-amber-300"
                >
                  {h.cta} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
