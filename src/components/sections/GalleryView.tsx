'use client';

import React, { useState } from 'react';
import { Box, Maximize2, X } from 'lucide-react';
import { CameraPreset, DesignModelId } from '@/lib/types';
import { assetPath } from '@/lib/assetPath';

interface GalleryItem {
  id: string;
  code: string;
  category: string;
  title: string;
  image: string;
  preset: CameraPreset;
  caption: string;
  specs: string[];
}

const RENDERS: GalleryItem[] = [
  {
    id: 'p1',
    code: 'P1',
    category: 'North Street Hero',
    title: 'Golden-Hour Sweeping Terracotta Wave & Twin-Legged Carport Arch',
    image: assetPath('/renders/p1-front-hero.jpg'),
    preset: 'hero',
    caption:
      'Approved architectural centerpiece: board-formed concrete curved carport U-arch, continuous S-curve perforated terracotta brick ribbon, concave arched East portals, flush granite stepping-stone walkway (zero blocking wooden slats), and floating backlit Burma-teak roof canopy.',
    specs: ['11\'-0" GF Arch', 'S-Curve Brick Jali', 'Unobstructed RHD Entry', 'Floating Teak Canopy'],
  },
  {
    id: 'p2',
    code: 'P2',
    category: 'West Main-Road Landmark',
    title: 'Sculptural West Sunset Elevation Facing 16\'-0" Connecting Road',
    image: assetPath('/renders/p2-west-mainroad.jpg'),
    preset: 'west',
    caption:
      'Viewed by passersby from the connecting West Main Road: three stacked cantilevered curved concrete sunset terraces paired with full-height perforated brick jali sun-screens cutting brutal 296° WNW April heat by 61.1%.',
    specs: ['-61.1% West Heat', '3 Curved West Terraces', 'Acrylic Rooftop Pool Edge', 'Full-Height Jali'],
  },
  {
    id: 'p3',
    code: 'P3',
    category: 'Interior Living Heart',
    title: '23\'-6" Double-Height Open-Ceiling Lounge & 11\'-0" Open Kitchen',
    image: assetPath('/renders/p3-double-height-lounge.jpg'),
    preset: 'lounge',
    caption:
      'Grand 12\'-0" first-floor TV lounge soaring cleanly into a 102 sf × 23\'-6" double-height atrium crowned by a 2F frameless glass sky-gallery bridge and adjacent 11\'-0" waterfall quartz open-concept kitchen.',
    specs: ['12\'-0" 1F Ceiling', '102 sf × 23\'-6" Atrium', '2F Glass Sky-Bridge', '11\'-0" Island Kitchen'],
  },
  {
    id: 'p4',
    code: 'P4',
    category: 'Arrival & RHD Carport',
    title: 'Unobstructed 2-Car RHD Carport, Flush Granite Promenade & MEP',
    image: assetPath('/renders/p4-carport-arrival.jpg'),
    preset: 'street',
    caption:
      'Engineered specifically for Right-Hand-Drive Bangladesh cars: Corolla Cross + Family Sedan park side-by-side with 28" West, 32" Center, and 64" open East door clearance over the flush stepping-stone promenade and concealed Septic/UGR chambers.',
    specs: ['28" / 32" / 64" RHD Gaps', '4-Leaf Bi-Fold Gate', '6,880L Septic + 10,160L UGR', '0.0 ft Lane Trespass'],
  },
  {
    id: 'p5',
    code: 'P5',
    category: 'Master Suite & Spa',
    title: 'Sun-Filtered Master Suite, 3-Zone Spa Bath & Curved West Veranda',
    image: assetPath('/renders/p5-master-suite.jpg'),
    preset: 'dollhouse',
    caption:
      'Airy 11\'-6" second-floor bedrooms opening onto deep curved shaded balconies filtered through terracotta brick jali, paired with accurate 3-zone walk-in shower, WC, and floating vanity bathrooms.',
    specs: ['6 Spacious Bedrooms', '6 Accurate 3-Zone Baths', '11\'-6" 2F Ceiling', 'Jali-Filtered Sunset'],
  },
  {
    id: 'p6',
    code: 'P6',
    category: 'Rooftop Sky Resort',
    title: 'Glass-Edge Infinity Pool, Sky Lounge & 20° True-South Solar Crown',
    image: assetPath('/renders/p6-rooftop-pool.jpg'),
    preset: 'roof',
    caption:
      '14\'-6" × 8\'-0" structural acrylic-edge lap pool over a 6-column seismic transfer grid (L/672 deflection) adjacent to the Sky Pool Lounge and shaded by the 6.38 kW 20° True-South bifacial solar array.',
    specs: ['L/672 6-Col Pool Grid', '6.38 kW · 9,826 kWh/yr', 'Concealed Rear 4,500L OHT', 'Sky Bar & Deck'],
  },
];

const V2_RENDERS: GalleryItem[] = [
  {
    id: 'v2-1',
    code: 'V2-1',
    category: 'North Street Hero',
    title: 'The Faridpur Pavilion — Aligned Grid-2 Glazed Portal & Wide-Eave Hip Roof',
    image: assetPath('/renders/v2-hero-street.jpg'),
    preset: 'hero',
    caption:
      'Presello / Tokyo Mansion inspired orthogonal tropical residence tailored to the 24\'-4" Dag 3727 Faridpur plot: flat cantilevered matte-charcoal carport canopy (zero curved formwork), granite stepping-stone walkway to burnt-teak pivot door, Grid-2 aligned 22\'-6" open-ceiling glazed portal, vertical teak louver tower, terracotta plaster pier, and wide-eave 75mm PUF insulated hip roof.',
    specs: ['Zero Curved Shuttering', '22\'-6" Open Ceiling', "3'-6\" Monsoon Eaves", '-৳23.6L Turnkey'],
  },
  {
    id: 'v2-2',
    code: 'V2-2',
    category: 'West Main-Road Landmark',
    title: 'Wrap-Around Corner Glass Balconies & Vertical Teak Afternoon Sun Louvers',
    image: assetPath('/renders/v2-west-mainroad.jpg'),
    preset: 'west',
    caption:
      'Viewed from the 16\'-0" West connecting main road: strictly orthogonal matte-charcoal slab bands, warm terracotta smooth plaster, vertical Burma-teak batten sun-screens slashing 296° WNW April afternoon heat by -67.4%, acrylic-edge rooftop plunge pool, and flush ridge-mounted solar panels.',
    specs: ['-67.4% West Heat', '5.48 TR Peak AC', 'Smart Plunge Pool', '0.21 TSF Net Mat'],
  },
  {
    id: 'v2-3',
    code: 'V2-3',
    category: 'Interior Light-Well Heart',
    title: '22\'-6" Open-Ceiling Lounge, Sliding Glass Kitchen Divider & Waterfall Island',
    image: assetPath('/renders/v2-interior-chimney.jpg'),
    preset: 'lounge',
    caption:
      'Full-bay 60 sf (6\'-6" × 9\'-3") double-height open ceiling floods the 1F living lounge and 4\'-1" 2F frameless-glass sky-bridge with tropical daylight while aligning Bed 3 cleanly on Grid-2 (207 sf King) — paired with the 3-panel matte-black acoustic sliding glass divider anchored to column C-C2, solid fluted teak TV wall, and cantilevered timber stair.',
    specs: ['+321 sf Enclosed Gain', '8.6 ACH Stack Flow', '207 sf King Bed 3', '0 BIM Clashes'],
  },
];

const V3_RENDERS: GalleryItem[] = [
  {
    id: 'v3-1',
    code: 'V3-1',
    category: 'North Street Hero',
    title: 'The Verdant C-Frame Villa — Curved Travertine C-Frame, Fluted Box & Tree Oculus',
    image: assetPath('/renders/v3-hero-street.jpg'),
    preset: 'hero',
    caption:
      'Directly inspired by Kts Sang / S1.Design’s "The House 143" and mathematically locked to Dag 3727 Faridpur: slim GF wood-soffit entry canopy with vertical-slat bi-fold gates and open 2-car RHD carport, rounded-corner cream-travertine 1F C-frame funnel with folding wood shutters & cascading planter, 2F vertical-fluted charcoal fin box + carved grey-stone Plumeria sky-garden terrace, and 3F flying wood-soffit canopy roof with organic curved tree-oculus cutout.',
    specs: ['Curved Travertine C-Frame', 'Fluted Charcoal Box', 'Plumeria Sky-Garden', 'Organic Tree Oculus'],
  },
  {
    id: 'v3-2',
    code: 'V3-2',
    category: 'West Main-Road Landmark',
    title: 'Biophilic Planter Ribbons, Fluted Charcoal & Walnut Afternoon Louvers',
    image: assetPath('/renders/v3-west-mainroad.jpg'),
    preset: 'west',
    caption:
      'Viewed from the 16\'-0" West connecting main road: outdoor waterproofed EPDM tropical planters (native Faridpur ferns & Dwarf Kamini with 50mm concealed drain risers), frameless glass sky-garden balconies, vertical-fluted charcoal & warm walnut acoustic louvers cutting 296° WNW glare by -66.8%, and the flying 75mm PUF wood-soffit canopy roof + 6.38 kW solar.',
    specs: ['-66.8% West Heat', '5.36 TR Lowest AC', 'EPDM Outdoor Planters', '0.22 TSF Net Mat'],
  },
  {
    id: 'v3-3',
    code: 'V3-3',
    category: 'Interior Atrium & Zen Pool',
    title: '23\'-0" Biophilic Atrium, Brass Ribbon Loops, Black Portal & Zen Waterfall',
    image: assetPath('/renders/v3-interior-atrium.jpg'),
    preset: 'lounge',
    caption:
      'Soaring 23\'-0" cream-travertine & fluted-charcoal double-height living atrium lit by slot window SL1 and crowned by 3 interlocking catenary warm-LED brass ribbon arc loops — framing a bold matte-black architectural portal into the rounded fluted-oak island kitchen and rear South Zen stacked-stone cascade reflecting pool that drives 8.9 ACH natural monsoon cooling.',
    specs: ['23\'-0" Open Atrium', '8.9 ACH Peak Flow', 'Black Kitchen Portal', 'South Zen Waterfall'],
  },
];

interface GalleryViewProps {
  modelId: DesignModelId;
  onSelectModel: (m: DesignModelId) => void;
  onOpenIn3D: (preset: CameraPreset) => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({ modelId, onSelectModel, onOpenIn3D }) => {
  const [active, setActive] = useState<GalleryItem | null>(null);
  const items = modelId === 'verdant_cframe' ? V3_RENDERS : modelId === 'tropical_pavilion' ? V2_RENDERS : RENDERS;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
            Hyper-Realistic Architectural Vision ·{' '}
            {modelId === 'verdant_cframe'
              ? 'V3 Verdant C-Frame'
              : modelId === 'tropical_pavilion'
              ? 'V2 Tropical Pavilion'
              : 'V1 Monsoon Wave'}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            {modelId === 'verdant_cframe'
              ? 'V3 · The Verdant C-Frame Villa Gallery (V3-1 – V3-3)'
              : modelId === 'tropical_pavilion'
              ? 'V2 · The Faridpur Pavilion Reference Gallery (V2-1 – V2-3)'
              : 'V1 · Monsoon Wave Reference Gallery (P1–P6)'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Switch models anytime to compare photorealistic vision plates side-by-side, or jump directly into the live 3D studio.
          </p>
        </div>
        <div className="inline-flex flex-wrap rounded-xl border border-white/10 bg-[#11151f] p-1 font-mono text-xs">
          <button
            onClick={() => onSelectModel('monsoon_wave')}
            className={`rounded-lg px-3 py-1.5 font-bold ${modelId === 'monsoon_wave' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
          >
            V1 Wave (6)
          </button>
          <button
            onClick={() => onSelectModel('tropical_pavilion')}
            className={`rounded-lg px-3 py-1.5 font-bold ${modelId === 'tropical_pavilion' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
          >
            V2 Pavilion (3)
          </button>
          <button
            onClick={() => onSelectModel('verdant_cframe')}
            className={`rounded-lg px-3 py-1.5 font-bold ${modelId === 'verdant_cframe' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}
          >
            V3 C-Frame (3)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11151f] shadow-xl transition hover:border-amber-500/40"
          >
            <div
              onClick={() => setActive(item)}
              className="relative aspect-[16/10] cursor-pointer overflow-hidden bg-slate-900"
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute left-3 top-3 flex items-center gap-1.5">
                <span className="rounded-md bg-amber-500 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-950">
                  {item.code}
                </span>
                <span className="rounded-md bg-black/65 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-100 backdrop-blur">
                  {item.category}
                </span>
              </div>
              <button
                aria-label="Inspect full screen"
                className="absolute bottom-3 right-3 rounded-lg bg-black/65 p-2 text-white opacity-85 backdrop-blur transition hover:bg-amber-500 hover:text-slate-950"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div>
                <h3 className="font-display text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.caption}</p>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {item.specs.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => onOpenIn3D(item.preset)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500 hover:text-slate-950"
                >
                  <Box className="h-3.5 w-3.5" /> Inspect This Angle in Live 3D
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Fullscreen Architectural Lightbox */}
      {active && (
        <div
          onClick={() => setActive(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e121b] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <span className="font-mono text-xs font-bold text-amber-400">
                  {active.code} · {active.category.toUpperCase()}
                </span>
                <h3 className="font-display text-base font-bold text-white">{active.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const p = active.preset;
                    setActive(null);
                    onOpenIn3D(p);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Box className="h-3.5 w-3.5" /> Open in 3D
                </button>
                <button
                  onClick={() => setActive(null)}
                  className="rounded-lg bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-black p-2">
              <img
                src={active.image}
                alt={active.title}
                className="mx-auto max-h-[72vh] w-auto rounded-lg object-contain"
              />
            </div>
            <div className="border-t border-white/10 px-5 py-3 text-xs text-slate-300">
              {active.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
