'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  BookOpen,
  Box,
  Compass,
  FileSpreadsheet,
  FlaskConical,
  Home,
  Image as ImageIcon,
  Scale,
} from 'lucide-react';
import rawStudioData from '@/data/studio_data.json';
import {
  CameraPreset,
  DesignModelId,
  FloorSlice,
  SetbackId,
  StudioPayload,
  StudioView,
  UnitSystem,
} from '@/lib/types';
import { MODEL_META, resolveModelState } from '@/lib/modelProfiles';
import { OverviewView } from '@/components/sections/OverviewView';
import { Studio3DView } from '@/components/sections/Studio3DView';
import { CadBlueprintsView, SheetId } from '@/components/cad/CadBlueprintsView';
import { GalleryView } from '@/components/sections/GalleryView';
import { EngineeringView } from '@/components/sections/EngineeringView';
import { ResearchAtlasView } from '@/components/sections/ResearchAtlasView';
import { AssessCompareView } from '@/components/sections/AssessCompareView';

const DATA = rawStudioData as unknown as StudioPayload;

const NAV_ITEMS: { id: StudioView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: '3d', label: '3D Studio', icon: Box },
  { id: 'cad', label: 'White CAD', icon: FileSpreadsheet },
  { id: 'gallery', label: 'Photoreal Gallery', icon: ImageIcon },
  { id: 'engineering', label: 'Science & BOQ', icon: FlaskConical },
  { id: 'research', label: 'Site Research', icon: BookOpen },
  { id: 'compare', label: 'Assess & Compare', icon: Scale },
];

export const StudioApp: React.FC = () => {
  const searchParams = useSearchParams();

  const shotParam = searchParams.get('shot') as CameraPreset | null;
  const tabParam = searchParams.get('tab') as StudioView | null;
  const modelParam = searchParams.get('model') as DesignModelId | null;
  const camParam = (searchParams.get('cam') as CameraPreset | null) ?? 'hero';
  const sheetParam = (searchParams.get('sheet') as SheetId | null) ?? 'gf';
  const unitParam = (searchParams.get('unit') as UnitSystem | null) ?? 'imperial';
  const hourParam = searchParams.get('hour') ? parseFloat(searchParams.get('hour')!) : 17.25;
  const cutawayParam = searchParams.get('cutaway') === '1';
  const nightParam = searchParams.get('night') === '1';
  const sliceParam = (searchParams.get('slice') as FloorSlice | null) ?? 'all';

  const validTabs: StudioView[] = ['overview', '3d', 'cad', 'gallery', 'engineering', 'research', 'compare'];
  const [view, setView] = useState<StudioView>(
    tabParam && validTabs.includes(tabParam) ? tabParam : 'overview'
  );
  const [modelId, setModelId] = useState<DesignModelId>(
    modelParam === 'tropical_pavilion'
      ? 'tropical_pavilion'
      : modelParam === 'verdant_cframe'
      ? 'verdant_cframe'
      : 'monsoon_wave'
  );
  const [preset, setPreset] = useState<CameraPreset>(camParam);
  const [setback, setSetback] = useState<SetbackId>('pourashava');
  const [unit, setUnit] = useState<UnitSystem>(unitParam);
  const [usePiling, setUsePiling] = useState<boolean>(false);

  const rawBaseState = useMemo(() => {
    const key = `monsoon_wave__${setback}`;
    return DATA.states[key] ?? Object.values(DATA.states)[0];
  }, [setback]);

  const designState = useMemo(
    () => resolveModelState(rawBaseState, modelId),
    [rawBaseState, modelId]
  );

  const activeMeta = MODEL_META[modelId];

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
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090b10]/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:px-6">
          <button
            onClick={() => navigate('overview')}
            className="flex items-center gap-2.5 text-left transition hover:opacity-90"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-md shadow-amber-500/20">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
                {activeMeta.name}
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                FARIDPUR · 3.01 DEC · {activeMeta.badge} · 6 BEDS · 2 RHD CARS
              </div>
            </div>
          </button>

          {/* Prominent Tri-Model Architectural Version Switcher (V1 Saved vs V2 Max-Space Pavilion vs V3 Verdant C-Frame) */}
          <div className="inline-flex flex-wrap items-center rounded-xl border border-amber-500/35 bg-[#11151f] p-1 font-mono text-[11px] shadow-md shadow-amber-500/10">
            {(['monsoon_wave', 'tropical_pavilion', 'verdant_cframe'] as DesignModelId[]).map((id) => {
              const active = modelId === id;
              return (
                <button
                  key={id}
                  onClick={() => setModelId(id)}
                  className={`rounded-lg px-2.5 py-1.5 font-bold transition ${
                    active
                      ? id === 'tropical_pavilion'
                        ? 'bg-emerald-500 text-slate-950 shadow-sm'
                        : id === 'verdant_cframe'
                        ? 'bg-sky-400 text-slate-950 shadow-sm'
                        : 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {MODEL_META[id].shortName}
                </button>
              );
            })}
          </div>

          <nav className="flex flex-wrap items-center gap-0.5 rounded-xl border border-white/10 bg-[#11151f] p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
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

          <div className="hidden items-center gap-2 xl:flex">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#11151f] p-0.5 font-mono text-[11px]">
              <button
                onClick={() => setSetback('pourashava')}
                className={`rounded-md px-2 py-1 font-bold transition ${
                  setback === 'pourashava' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pourashava
              </button>
              <button
                onClick={() => setSetback('bnbc')}
                className={`rounded-md px-2 py-1 font-bold transition ${
                  setback === 'bnbc' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                BNBC
              </button>
            </div>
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

      <main className="flex-1">
        {view === 'overview' && (
          <OverviewView
            state={designState}
            modelId={modelId}
            unit={unit}
            onSelectModel={setModelId}
            onNavigate={navigate}
          />
        )}
        {view === '3d' && (
          <Studio3DView
            key={`${modelId}-${preset}`}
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
            modelId={modelId}
            unit={unit}
            onToggleUnit={setUnit}
            initialSheet={sheetParam}
          />
        )}
        {view === 'gallery' && (
          <GalleryView
            modelId={modelId}
            onSelectModel={setModelId}
            onOpenIn3D={(p) => navigate('3d', p)}
          />
        )}
        {view === 'engineering' && (
          <EngineeringView
            data={DATA}
            state={designState}
            modelId={modelId}
            setback={setback}
            usePiling={usePiling}
            unit={unit}
            onSetSetback={setSetback}
            onTogglePiling={() => setUsePiling((p) => !p)}
          />
        )}
        {view === 'research' && <ResearchAtlasView data={DATA} />}
        {view === 'compare' && (
          <AssessCompareView
            data={DATA}
            baseState={rawBaseState}
            state={designState}
            modelId={modelId}
            setback={setback}
            onSelectModel={setModelId}
            onSelectSetback={setSetback}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-white/10 bg-[#07090e] py-6">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:px-6">
          <span className="font-mono">
            {activeMeta.name} ({activeMeta.badge}) · Guhalakshmipur (Dag 3727), Faridpur · Tri-Model Studio v11.0
          </span>
          <span>Official Dag 3727 Soil Report (File 47) integrated — V1 (Monsoon Wave), V2 (Faridpur Pavilion) &amp; V3 (West-Spine Courtyard Gallery Villa) live side-by-side.</span>
        </div>
      </footer>
    </div>
  );
};
