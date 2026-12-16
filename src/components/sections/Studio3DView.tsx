'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Camera,
  DoorOpen,
  Eye,
  Layers,
  Moon,
  Pause,
  Play,
  Scissors,
  Sun,
  Wind,
} from 'lucide-react';
import { CameraPreset, DesignState, FloorSlice, SeasonId } from '@/lib/types';
import { computeFaridpurSun } from '@/lib/solar';
import { CAMERA_PRESETS } from '@/lib/cameras';

const Studio3DCanvas = dynamic(
  () => import('@/components/studio3d/Studio3DCanvas').then((m) => m.Studio3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0d111a] text-sm text-slate-400">
        Initializing 60 FPS Architectural PBR 3D Engine...
      </div>
    ),
  }
);

interface Studio3DViewProps {
  state: DesignState;
  initialPreset?: CameraPreset;
  cleanCapture?: boolean;
  initialHour?: number;
  initialCutaway?: boolean;
  initialSlice?: FloorSlice;
  initialNight?: boolean;
}

const PRESET_ORDER: CameraPreset[] = [
  'hero',
  'street',
  'west',
  'lounge',
  'stairs',
  'dollhouse',
  'roof',
  'aerial',
];

const SEASONS: { id: SeasonId; label: string }[] = [
  { id: 'apr_peak', label: 'Apr Peak Heat' },
  { id: 'jun_solstice', label: 'Jun 21 Sunset' },
  { id: 'sep_monsoon', label: 'Sep Monsoon' },
  { id: 'dec_winter', label: 'Dec Winter' },
];

const SLICES: { id: FloorSlice; label: string }[] = [
  { id: 'all', label: 'Full House' },
  { id: 'roof', label: '3F + Pool' },
  { id: 'f2', label: '2F' },
  { id: 'f1', label: '1F' },
  { id: 'gf', label: 'GF' },
];

export const Studio3DView: React.FC<Studio3DViewProps> = ({
  state,
  initialPreset = 'hero',
  cleanCapture = false,
  initialHour = 17.25,
  initialCutaway = false,
  initialSlice = 'all',
  initialNight = false,
}) => {
  const [preset, setPreset] = useState<CameraPreset>(initialPreset);
  const [season, setSeason] = useState<SeasonId>('apr_peak');
  const [hour, setHour] = useState<number>(initialHour);
  const [sunPlaying, setSunPlaying] = useState<boolean>(false);
  const [showSunArc, setShowSunArc] = useState<boolean>(true);
  const [nightMode, setNightMode] = useState<boolean>(initialNight);
  const [slice, setSlice] = useState<FloorSlice>(initialSlice);
  const [cutaway, setCutaway] = useState<boolean>(initialCutaway);
  const [xray, setXray] = useState<boolean>(false);
  const [showWind, setShowWind] = useState<boolean>(false);
  const [gateOpen, setGateOpen] = useState<boolean>(true);

  // Smooth Sun Path Animation (6:00 AM -> 6:20 PM continuous Faridpur sun cycle!)
  useEffect(() => {
    if (!sunPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setHour((prev) => {
        const next = prev + dt * 1.15;
        return next > 18.2 ? 6.2 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sunPlaying]);

  const sun = useMemo(() => computeFaridpurSun(season, hour), [season, hour]);

  const handleSelectPreset = (p: CameraPreset) => {
    setPreset(p);
    if (p === 'lounge' || p === 'stairs') {
      setCutaway(true);
      setSlice('all');
      setXray(false);
    } else if (p === 'dollhouse') {
      setSlice('f2');
      setCutaway(false);
      setXray(false);
    } else {
      setCutaway(false);
      setSlice('all');
    }
  };

  const fmtHour = (h: number) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    const suffix = hrs >= 12 ? 'PM' : 'AM';
    const h12 = hrs % 12 === 0 ? 12 : hrs % 12;
    return `${h12}:${mins.toString().padStart(2, '0')} ${suffix}`;
  };

  if (cleanCapture) {
    return (
      <div className="fixed inset-0 z-50 h-screen w-screen bg-[#090b10]">
        <Studio3DCanvas
          state={state}
          preset={preset}
          season={season}
          hour={hour}
          nightMode={nightMode}
          slice={slice}
          cutaway={cutaway}
          xray={xray}
          showWind={showWind}
          gateOpen={gateOpen}
          showSunArc={false}
          instantCamera
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-3 py-4 sm:px-6">
      {/* Camera Presets + Solar Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#11151f]/90 px-3 py-2.5 backdrop-blur">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Camera className="h-3.5 w-3.5 text-amber-400" /> Views
          </span>
          {PRESET_ORDER.map((id) => (
            <button
              key={id}
              onClick={() => handleSelectPreset(id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                preset === id
                  ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/30'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {CAMERA_PRESETS[id].label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
          <span className="rounded-md bg-white/5 px-2 py-1 text-amber-300">
            23.62°N · {nightMode ? 'Night Illumination' : fmtHour(hour)}
          </span>
          {!nightMode && (
            <span className="hidden rounded-md bg-white/5 px-2 py-1 sm:inline">
              Alt {sun.altitudeDeg.toFixed(1)}° · Az {sun.azimuthDeg.toFixed(0)}°
            </span>
          )}
        </div>
      </div>

      {/* Main 60 FPS WebGL Viewport */}
      <div className="relative h-[64vh] min-h-[460px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d111a] shadow-2xl sm:h-[70vh] lg:h-[74vh]">
        <Studio3DCanvas
          state={state}
          preset={preset}
          season={season}
          hour={hour}
          nightMode={nightMode}
          slice={slice}
          cutaway={cutaway}
          xray={xray}
          showWind={showWind}
          gateOpen={gateOpen}
          showSunArc={showSunArc}
        />
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1 text-[11px] text-slate-200 backdrop-blur-md">
          Drag to orbit · Scroll to zoom · Right-drag to pan
        </div>
      </div>

      {/* Complete Architectural Control Deck (Including Play/Pause Sun Path Animation!) */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#11151f]/90 p-3.5 backdrop-blur lg:grid-cols-12">
        {/* Sun Animation & Season Path */}
        <div className="flex flex-col gap-2 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Sun className="h-3.5 w-3.5 text-amber-400" /> Faridpur Sun Path & Animation
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {SEASONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSeason(s.id);
                    setNightMode(false);
                  }}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                    season === s.id && !nightMode
                      ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                      : 'bg-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setNightMode(false);
                setSunPlaying((p) => !p);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                sunPlaying
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/35 hover:bg-amber-500/25'
              }`}
            >
              {sunPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {sunPlaying ? 'Pause Sun' : 'Animate Sun'}
            </button>
            <input
              type="range"
              min={6.2}
              max={18.2}
              step={0.05}
              value={hour}
              onChange={(e) => {
                setSunPlaying(false);
                setNightMode(false);
                setHour(parseFloat(e.target.value));
              }}
              className="h-1.5 min-w-[110px] flex-1 cursor-pointer rounded-lg bg-slate-700"
            />
            <button
              onClick={() => setShowSunArc((a) => !a)}
              className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                showSunArc ? 'bg-amber-500/15 text-amber-200' : 'bg-white/5 text-slate-400'
              }`}
            >
              Arc
            </button>
            <button
              onClick={() => {
                setSunPlaying(false);
                setNightMode((n) => !n);
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                nightMode
                  ? 'bg-indigo-500 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Night
            </button>
          </div>
        </div>

        {/* Floor Slicer */}
        <div className="flex flex-col gap-2 lg:col-span-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Layers className="h-3.5 w-3.5 text-sky-400" /> Floor Slicer
          </span>
          <div className="flex flex-wrap gap-1">
            {SLICES.map((fl) => (
              <button
                key={fl.id}
                onClick={() => {
                  setSlice(fl.id);
                  setXray(false);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  slice === fl.id && !xray
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {fl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inspection Modes */}
        <div className="flex flex-col gap-2 lg:col-span-4">
          <span className="text-xs font-semibold text-slate-200">Inspection Modes</span>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => {
                setCutaway((c) => !c);
                setXray(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                cutaway ? 'bg-amber-500 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Scissors className="h-3.5 w-3.5" /> Cutaway
            </button>
            <button
              onClick={() => setXray((x) => !x)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                xray ? 'bg-emerald-500 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Structure & MEP
            </button>
            <button
              onClick={() => setShowWind((w) => !w)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                showWind ? 'bg-cyan-500 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Wind className="h-3.5 w-3.5" /> SSE Wind
            </button>
            <button
              onClick={() => setGateOpen((g) => !g)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                gateOpen ? 'bg-white/15 text-amber-200' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" /> {gateOpen ? 'Gates Open' : 'Closed'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
