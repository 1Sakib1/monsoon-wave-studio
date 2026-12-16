'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Box,
  Compass,
  FileSpreadsheet,
  FlaskConical,
  Home,
  Image as ImageIcon,
} from 'lucide-react';
import rawStudioData from '@/data/studio_data.json';
import {
  CameraPreset,
  FloorSlice,
  SetbackId,
  StudioPayload,
  StudioView,
  UnitSystem,
} from '@/lib/types';
import { OverviewView } from '@/components/sections/OverviewView';
import { Studio3DView } from '@/components/sections/Studio3DView';
import { CadBlueprintsView, SheetId } from '@/components/cad/CadBlueprintsView';
import { GalleryView } from '@/components/sections/GalleryView';
import { EngineeringView } from '@/components/sections/EngineeringView';

const DATA = rawStudioData as unknown as StudioPayload;

const NAV_ITEMS: { id: StudioView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: '3d', label: '3D Studio', icon: Box },
  { id: 'cad', label: 'White CAD', icon: FileSpreadsheet },
  { id: 'gallery', label: 'Photoreal Gallery', icon: ImageIcon },
  { id: 'engineering', label: 'Engineering & BOQ', icon: FlaskConical },
];

export const StudioApp: React.FC = () => {
  const searchParams = useSearchParams();

  // Direct headless capture mode (?shot=hero|street|west|lounge|stairs|dollhouse|roof|aerial)
  const shotParam = searchParams.get('shot') as CameraPreset | null;
  const tabParam = searchParams.get('tab') as StudioView | null;
  const camParam = (searchParams.get('cam') as CameraPreset | null) ?? 'hero';
  const sheetParam = (searchParams.get('sheet') as SheetId | null) ?? 'gf';
  const unitParam = (searchParams.get('unit') as UnitSystem | null) ?? 'imperial';
  const hourParam = searchParams.get('hour') ? parseFloat(searchParams.get('hour')!) : 17.25;
  const cutawayParam = searchParams.get('cutaway') === '1';
  const nightParam = searchParams.get('night') === '1';
  const sliceParam = (searchParams.get('slice') as FloorSlice | null) ?? 'all';

  const [view, setView] = useState<StudioView>(
    tabParam && ['overview', '3d', 'cad', 'gallery', 'engineering'].includes(tabParam)
      ? tabParam
      : 'overview'
  );
  const [preset, setPreset] = useState<CameraPreset>(camParam);
  const [setback, setSetback] = useState<SetbackId>('pourashava');
  const [unit, setUnit] = useState<UnitSystem>(unitParam);
  const [usePiling, setUsePiling] = useState<boolean>(false);

  const designState = useMemo(() => {
    const key = `monsoon_wave__${setback}`;
    return DATA.states[key] ?? Object.values(DATA.states)[0];
  }, [setback]);

  // Pure full-screen 3D render mode for visual verification captures
  if (shotParam) {
    return (
      <Studio3DView
        state={designState}
        initialPreset={shotParam}
        cleanCapture
        initialHour={hourParam}
        initialCutaway={cutawayParam}
        initialSlice={sliceParam}
        initialNight={nightParam}
      />
    );
  }

  const navigate = (nextView: StudioView, nextPreset?: CameraPreset) => {
    if (nextPreset) setPreset(nextPreset);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090b10] text-slate-100">
      {/* Sleek Top Architectural Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090b10]/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <button
            onClick={() => navigate('overview')}
            className="flex items-center gap-3 text-left transition hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-md shadow-amber-500/20">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
                The Monsoon Wave Residence
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                FARIDPUR · 3.01 DEC · 6 BEDS · 2 RHD CARS · ROOFTOP POOL
              </div>
            </div>
          </button>

          {/* Primary Navigation Pills */}
          <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#11151f] p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Global Unit Toggle */}
          <div className="hidden items-center gap-2 sm:flex">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#11151f] p-0.5 font-mono text-[11px]">
              <button
                onClick={() => setUnit('imperial')}
                className={`rounded-md px-2 py-1 font-bold transition ${
                  unit === 'imperial' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                ft
              </button>
              <button
                onClick={() => setUnit('metric')}
                className={`rounded-md px-2 py-1 font-bold transition ${
                  unit === 'metric' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                m
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'overview' && (
          <OverviewView state={designState} unit={unit} onNavigate={navigate} />
        )}
        {view === '3d' && (
          <Studio3DView
            key={preset}
            state={designState}
            initialPreset={preset}
            initialHour={hourParam}
            initialCutaway={preset === 'lounge' || preset === 'stairs'}
            initialSlice={preset === 'dollhouse' ? 'f2' : 'all'}
          />
        )}
        {view === 'cad' && (
          <CadBlueprintsView
            state={designState}
            unit={unit}
            onToggleUnit={setUnit}
            initialSheet={sheetParam}
          />
        )}
        {view === 'gallery' && (
          <GalleryView onOpenIn3D={(p) => navigate('3d', p)} />
        )}
        {view === 'engineering' && (
          <EngineeringView
            data={DATA}
            state={designState}
            setback={setback}
            usePiling={usePiling}
            unit={unit}
            onSetSetback={setSetback}
            onTogglePiling={() => setUsePiling((p) => !p)}
          />
        )}
      </main>

      {/* Clean Architectural Footer */}
      <footer className="mt-12 border-t border-white/10 bg-[#07090e] py-6">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:px-6">
          <span className="font-mono">
            The Monsoon Wave Residence · Chunaghata, Faridpur · Built with Next.js + React Three Fiber on Vercel
          </span>
          <span>Preliminary engineering studio — final construction requires BNBC/BUET structural stamp & 25m SPT soil test.</span>
        </div>
      </footer>
    </div>
  );
};
