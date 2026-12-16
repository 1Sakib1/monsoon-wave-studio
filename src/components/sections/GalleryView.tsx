'use client';

import React, { useState } from 'react';
import { Box, Maximize2, X } from 'lucide-react';
import { CameraPreset } from '@/lib/types';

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
    image: '/renders/p1-front-hero.jpg',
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
    image: '/renders/p2-west-mainroad.jpg',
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
    image: '/renders/p3-double-height-lounge.jpg',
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
    image: '/renders/p4-carport-arrival.jpg',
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
    image: '/renders/p5-master-suite.jpg',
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
    image: '/renders/p6-rooftop-pool.jpg',
    preset: 'roof',
    caption:
      '14\'-6" × 8\'-0" structural acrylic-edge lap pool over a 6-column seismic transfer grid (L/672 deflection) adjacent to the Sky Pool Lounge and shaded by the 6.38 kW 20° True-South bifacial solar array.',
    specs: ['L/672 6-Col Pool Grid', '6.38 kW · 9,826 kWh/yr', 'Concealed Rear 4,500L OHT', 'Sky Bar & Deck'],
  },
];

interface GalleryViewProps {
  onOpenIn3D: (preset: CameraPreset) => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({ onOpenIn3D }) => {
  const [active, setActive] = useState<GalleryItem | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
            Hyper-Realistic Architectural Vision
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Photorealistic Reference Gallery (P1–P6)
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Click any plate for full-screen architectural inspection, or jump straight to the synchronized camera angle in the live 3D studio.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {RENDERS.map((item) => (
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
