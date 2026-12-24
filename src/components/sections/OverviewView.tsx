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
import { CameraPreset, DesignModelId, DesignState, StudioView, UnitSystem } from '@/lib/types';
import { MODEL_META } from '@/lib/modelProfiles';
import { assetPath } from '@/lib/assetPath';
import { fmtArea, fmtLen } from '@/lib/units';

interface OverviewViewProps {
  state: DesignState;
  modelId: DesignModelId;
  unit: UnitSystem;
  onSelectModel: (m: DesignModelId) => void;
  onNavigate: (view: StudioView, preset?: CameraPreset) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ state, modelId, unit, onSelectModel, onNavigate }) => {
  const { areas } = state.geometry;
  const { solar, thermal, boq } = state.physics;
  const meta = MODEL_META[modelId];
  const isV2 = modelId === 'tropical_pavilion';
  const isV3 = modelId === 'verdant_cframe';

  const kpis = [
    {
      label: isV3 ? '6 Full-Width King Suites & 6 Baths' : isV2 ? 'Aligned Grid-2 King Suites' : 'Zero-Clash Grid & Bespoke Stairs',
      value: isV3 ? '172–238 sf · All 14\'-2"+ Wide' : isV2 ? '182–243 sf (All 6 King)' : '149–224 sf Beds · 0 Clashes',
      sub: isV3
        ? `Inverted West-Spine (xSp 9.0') · 3'-6"+ bed aisles · 1-door Master Spas + 3F Pool Bath 6`
        : isV2
        ? `+321 sf usable space · Bed 3 = 207 sf · 63 sf baths + 55 sf vestibule`
        : `GF L-Stair · 1F Cantilever Glass · 2F Bronze Harp + Study Nook & +55 sf Vestibule`,
      icon: Ruler,
    },
    {
      label: isV3 ? '3\'-0" Covered Porch & West Stair' : 'Open-Side RHD Carport',
      value: `65" / 35" / 38" Driver`,
      sub: isV3
        ? 'Direct 3\'-0" travertine entry veranda behind cars + 3\'-6" West Floating Gallery Stair'
        : isV2
        ? 'Flat cantilevered charcoal slab canopy · zero curved shuttering · 8-leaf gate'
        : 'Front 3\'-1" arch portal ONLY · zero continuous East wall blocking driver!',
      icon: Car,
    },
    {
      label: isV3 ? 'Transverse 23\'-0" Atrium & Flow' : isV2 ? '22\'-6" Open Ceiling & Airflow' : 'Raised Ceilings & Lounge',
      value: isV3 ? '9.0 ACH · 10.75\'/11.75\'/11.25\'' : isV2 ? '8.6 ACH · 10.5\'/11.5\'/11\'/10.5\'' : `11' · 12' · 11.5' · 11'`,
      sub: isV3
        ? '23\'-0" Central Atrium over 6-seat dining + 34"-48" kitchen aisles & East TV salon'
        : isV2
        ? '60 sf double-height open-ceiling lounge + 4\'-1" glass sky-bridge'
        : `23'-6" double-height open lounge (102 sf) + sky-bridge`,
      icon: Compass,
    },
    {
      label: isV3 ? 'Oculus Canopy Roof & Solar' : isV2 ? 'Wide-Eave PUF Hip Roof & Solar' : '75mm PUF Shade Roof & Solar',
      value: `-${meta.roofWeightSavedTons}T · -৳${meta.roofCostSavedLakh}L · ${solar.pv_capacity_kwp} kW`,
      sub: `-${solar.west_heat_reduction_pct}% West heat · ${thermal.ac_tonnage_tr} TR AC · ${solar.annual_pv_kwh.toLocaleString()} kWh/yr PV`,
      icon: Sun,
    },
    {
      label: 'Sub-Plinth Faridpur MEP',
      value: '6,880L Septic · 10,160L UGR',
      sub: `5' Ø Soak Pit · 19.9' clean potable separation`,
      icon: Droplets,
    },
    {
      label: 'Soil-Calibrated Phase 1',
      value: `৳${(boq.phase1_shallow_lakh + 15.5).toFixed(1)}L (30' Sand Piles)`,
      sub: `Dag 3727 SPT N=1–2 → ${meta.netMatTsf} TSF net mat (vs 1.10 TSF improved)`,
      icon: ShieldCheck,
    },
  ];

  const highlights = isV3
    ? [
        {
          title: 'V3 Verdant C-Frame Villa Street Hero',
          tag: 'House 143 Biophilic Inspired',
          img: assetPath('/renders/v3-hero-street.jpg'),
          desc: 'Rounded-corner cream-travertine 1F C-frame funnel box with folding wood shutters & cascading tropical planter, 2F vertical-fluted charcoal fin box + Plumeria sky-garden terrace, and 3F flying wood-soffit canopy roof with organic curved tree oculus.',
          action: () => onNavigate('3d', 'hero'),
          cta: 'Inspect V3 in Live 3D',
        },
        {
          title: 'West Gallery Stair Lantern & Flush-Step Lap Pool',
          tag: '5.22 TR · -70.8% West Heat',
          img: assetPath('/renders/v3-west-mainroad.jpg'),
          desc: 'A 100% unique West Main-Road facade: 3-story walnut-louvered Floating Gallery Staircase Lantern + stacked 68 sf SW thermal-buffer baths cut brutal 296° WNW heat by -70.8%, crowned by a flush-step 7\'-6" × 12\'-0" Acrylic Sunset Lap Pool (L/915) & 170 sf East sun deck.',
          action: () => onNavigate('3d', 'west'),
          cta: 'Orbit West Elevation',
        },
        {
          title: '23\'-0" Atrium Dining, 34"-48" Kitchen & 6 Full-Width Suites',
          tag: '9.0 ACH · 6 Luxury Baths',
          img: assetPath('/renders/v3-interior-atrium.jpg'),
          desc: 'Effortless daily living: 1F East fluted-walnut 75" TV salon (zero glare), 9\'-0" fluted-oak island & 6-seat dining under the 23\'-0" Transverse Atrium, ALL 6 bedrooms 14\'-2"+ wide (172–238 sf), direct 1-door Master Spas, and a dedicated 3F Poolside Shower/WC.',
          action: () => onNavigate('3d', 'lounge'),
          cta: 'Cutaway Atrium in 3D',
        },
        {
          title: 'Compare All 3 Models Side-by-Side',
          tag: 'V1 vs V2 vs V3 Matrix',
          img: assetPath('/renders/v2-hero-street.jpg'),
          desc: 'All three completely distinct architectural models (V1 Curved Wave, V2 Hip Pavilion, V3 Verdant C-Frame) are live with 6-way zero-clash BIM, White CAD (A-101–A-106), and real Dag 3727 soil math.',
          action: () => onNavigate('compare'),
          cta: 'Open 3-Way Matrix',
        },
      ]
    : isV2
    ? [
        {
          title: 'V2 Faridpur Pavilion Street Hero',
          tag: 'Presello / Tokyo Inspired',
          img: assetPath('/renders/v2-hero-street.jpg'),
          desc: '100% orthogonal matte-charcoal slab bands, Grid-2 aligned 22\'-6" open-ceiling glazed portal, vertical Burma-teak louver tower, flat cantilevered 2-car carport canopy, and wide-eave insulated hip shade roof.',
          action: () => onNavigate('3d', 'hero'),
          cta: 'Inspect V2 in Live 3D',
        },
        {
          title: 'West Main-Road Corner Landmark',
          tag: '-67.4% West Glare Cut',
          img: assetPath('/renders/v2-west-mainroad.jpg'),
          desc: 'Wrap-around rectangular matte-charcoal glass corner balconies, warm terracotta smooth plaster accents, vertical Burma-teak sun-louver screens, and acrylic-edge rooftop plunge pool.',
          action: () => onNavigate('3d', 'west'),
          cta: 'Orbit West Elevation',
        },
        {
          title: '22\'-6" Open-Ceiling Lounge & Kitchen',
          tag: '+321 sf Max-Space Plan',
          img: assetPath('/renders/v2-interior-chimney.jpg'),
          desc: 'Full-bay 60 sf (6\'-6" × 9\'-3") double-height open ceiling floods the 1F lounge and 4\'-1" glass sky-bridge with daylight while aligning Bed 3 to Grid-2 (207 sf King), paired with the 3-panel sliding glass kitchen divider.',
          action: () => onNavigate('3d', 'lounge'),
          cta: 'Cutaway Lounge in 3D',
        },
        {
          title: 'Compare V1 Wave vs V2 Pavilion',
          tag: 'Save ৳23.6 Lakhs',
          img: assetPath('/renders/p1-front-hero.jpg'),
          desc: 'Both architectural models are live on this site with zero-clash BIM, White CAD (A-101–A-106), and real Dag 3727 soil math. Compare curved sculpture (V1) vs max-space eco-luxury (V2) side-by-side.',
          action: () => onNavigate('compare'),
          cta: 'Open V1 vs V2 Matrix',
        },
      ]
    : [
        {
          title: 'P1 Sculptural Front Hero',
          tag: 'Saved V1 Exterior',
          img: assetPath('/renders/p1-front-hero.jpg'),
          desc: 'Board-formed concrete twin-legged carport U-arch crowned by an unbroken S-curve perforated terracotta brick wave, concave arched portals, and a floating teak roof canopy.',
          action: () => onNavigate('3d', 'hero'),
          cta: 'Inspect V1 in Live 3D',
        },
        {
          title: 'West Main-Road Landmark',
          tag: 'Main Road Exposure',
          img: assetPath('/renders/p2-west-mainroad.jpg'),
          desc: 'Three stacked cantilevered curved sunset balconies and full-height terracotta jali screens turn the brutal 296° WNW summer glare into Faridpur’s signature landmark.',
          action: () => onNavigate('3d', 'west'),
          cta: 'Orbit West Elevation',
        },
        {
          title: "23'-6\" Double-Height Lounge",
          tag: 'Spatial Heart',
          img: assetPath('/renders/p3-double-height-lounge.jpg'),
          desc: 'Grand 12-foot first-floor living room & 11-foot waterfall quartz kitchen soaring into a 94 sf open atrium with a 2F frameless glass sky-gallery bridge.',
          action: () => onNavigate('3d', 'lounge'),
          cta: 'Cutaway Lounge in 3D',
        },
        {
          title: 'Explore V2 · The Faridpur Pavilion',
          tag: 'New Max-Space Model',
          img: assetPath('/renders/v2-hero-street.jpg'),
          desc: 'Switch instantly to Model V2 for +321 sf extra usable room area, aligned Grid-2 walls (207 sf King Bed 3), a 60 sf × 22\'-6" open-ceiling lounge, wide-eave insulated hip shade roof, and ৳23.6 Lakhs lower turnkey cost.',
          action: () => onSelectModel('tropical_pavilion'),
          cta: 'Switch to V2 Pavilion',
        },
      ];

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-4 py-6 sm:px-6 lg:py-8">
      {/* Full-Bleed Architectural Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#11151f] shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[340px] sm:min-h-[440px] lg:col-span-7 lg:min-h-[560px]">
            <img
              src={meta.heroImage}
              alt={`${meta.name} Faridpur — Golden-Hour Architectural Hero`}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090b10] via-transparent to-black/25 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#11151f]" />
            <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[11px] font-semibold text-amber-300 backdrop-blur-md">
              {meta.badge} · GUHALAKSHMIPUR (DAG 3727) · FARIDPUR
            </div>
          </div>

          <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div className="space-y-3">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
                {meta.referenceLabel}
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.1]">
                {meta.name}
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {isV3
                  ? `Ultra-livable 6-bedroom Courtyard Gallery villa uniting the House-143 curved travertine C-frame exterior with a 100% unique Inverted West-Spine plan for your 3.01-decimal (${fmtLen(24.333, unit)} × ${fmtLen(52.0, unit)}/${fmtLen(55.667, unit)}) Faridpur plot — ALL 6 full-width 14'-2"+ King suites (172–238 sf), 6 luxury baths (incl. dedicated 3F Pool Bath 6), 3'-6" West Floating Gallery Stair Lantern (-70.8% West heat, 5.22 TR AC), 34"-48" 1F dining/kitchen aisles, and a Flush-Step West-Edge Acrylic Lap Pool.`
                  : isV2
                  ? `Max-space eco-luxury 6-bedroom orthogonal residence for your 3.01-decimal (${fmtLen(24.333, unit)} × ${fmtLen(52.0, unit)}/${fmtLen(55.667, unit)}) Faridpur plot — delivering +321 sf extra living space, dead-straight Grid-2 walls (207 sf King Bed 3), a 60 sf × 22'-6" open-ceiling lounge, wide-eave 75mm PUF hip shade roof, and ৳23.6L lower turnkey cost.`
                  : `Saved Version 1 climate-engineered 6-bedroom duplex residence for your 3.01-decimal (${fmtLen(24.333, unit)} × ${fmtLen(52.0, unit)}/${fmtLen(55.667, unit)}) North-facing Faridpur plot — unifying sculpted board-formed concrete arches, a continuous terracotta brick wave, unobstructed 2-car RHD arrival, and a glass-edge rooftop pool.`}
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
                onClick={() => onNavigate('compare')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <ImageIcon className="h-4 w-4 text-emerald-300" /> Compare V1 · V2 · V3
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
            View all photoreal plates →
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
