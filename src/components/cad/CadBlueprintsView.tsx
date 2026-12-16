'use client';

import React, { useState } from 'react';
import { Car, Columns3, Droplets, Layers, Printer, Ruler } from 'lucide-react';
import {
  CadDoor,
  CadWindow,
  ColumnSpec,
  CurvedBalconyGeom,
  DesignState,
  RoomRect,
  UnitSystem,
} from '@/lib/types';
import { fmtArea, fmtGapIn, fmtLen } from '@/lib/units';

interface CadBlueprintsViewProps {
  state: DesignState;
  unit: UnitSystem;
  onToggleUnit: (u: UnitSystem) => void;
  initialSheet?: SheetId;
}

export type SheetId = 'gf' | 'f1' | 'f2' | 'roof' | 'elevation' | 'section';

const SHEETS: { id: SheetId; code: string; label: string }[] = [
  { id: 'gf', code: 'A-01', label: 'GF · Carport, Laundry & MEP' },
  { id: 'f1', code: 'A-02', label: "1F · 12' Lounge & Kitchen" },
  { id: 'f2', code: 'A-03', label: "2F · 23.5' Atrium & Beds 3-5" },
  { id: 'roof', code: 'A-04', label: '3F · Penthouse & Pool' },
  { id: 'elevation', code: 'A-05', label: 'Front Elevation (P1)' },
  { id: 'section', code: 'A-06', label: 'Section & Sub-Plinth' },
];

export const CadBlueprintsView: React.FC<CadBlueprintsViewProps> = ({
  state,
  unit,
  onToggleUnit,
  initialSheet = 'gf',
}) => {
  const [sheet, setSheet] = useState<SheetId>(initialSheet);
  const [whitePaper, setWhitePaper] = useState<boolean>(true);
  const [showMep, setShowMep] = useState<boolean>(true);
  const [showSwept, setShowSwept] = useState<boolean>(true);
  const [hoveredCol, setHoveredCol] = useState<ColumnSpec | null>(null);

  const env = state.geometry.envelope;
  const veh = state.physics.vehicles;
  const cad = state.geometry.cad;
  const mep = state.geometry.mep;
  const heights = env.story_heights_ft ?? { gf: 11.0, f1: 12.0, f2: 11.5, roof_pavilion: 11.0, oht_tower: 9.5 };
  const dblH = env.double_height_lounge_ft ?? 23.5;

  const xW = env.x_west_ft;
  const xE = env.x_east_ft;
  const xSp = env.x_spine_ft;
  const xStW = env.x_stair_west_ft ?? xE - 4.0;
  const xVoidStart = env.x_void_start_ft ?? xW + 11.0;
  const yVoidEnd = env.y_void_end_ft ?? env.y_north_grid_a_ft + 10.5;
  const yBed3End = env.y_bed3_end_ft ?? env.y_north_grid_a_ft + 13.5;
  const yBath3End = env.y_bath3_end_ft ?? yBed3End + 5.5;
  const walkX = env.walkway_x_ft ?? 19.67;
  const yA = env.y_north_grid_a_ft;
  const yC = env.y_grid_c_ft;
  const yD = env.y_grid_d_ft;
  const yE = env.y_south_grid_e_ft;
  const bathYSplit = Number((yD + (yE - yD) * 0.5).toFixed(2));
  const laundryW = Number(Math.min(7.6, (xSp - xW) * 0.62).toFixed(2));
  const laundryH = 5.5;
  const bath3W = Number(Math.min(8.0, xVoidStart - xW - 2.6).toFixed(2));
  const rfDressH = 7.5;

  const S = 12.6;
  const ox = 114;
  const oy = 132;
  const px = (xFt: number) => ox + xFt * S;
  const py = (yFt: number) => oy + yFt * S;

  const pal = whitePaper
    ? {
        bg: '#ffffff',
        grid: '#e2e8f0',
        plotFill: '#fafafa',
        plotStroke: '#b45309',
        roadFill: '#e2e8f0',
        roadText: '#0f172a',
        wallExt: '#0f172a',
        wallInt: '#334155',
        roomFill: '#ffffff',
        bathFill: '#f0f9ff',
        laundryFill: '#f5f3ff',
        balcFill: '#ecfdf5',
        balcStroke: '#047857',
        voidFill: '#e0f2fe',
        poolFill: '#cffafe',
        furnStroke: '#475569',
        furnFill: '#f8fafc',
        doorStroke: '#b45309',
        winStroke: '#0284c7',
        textMain: '#0f172a',
        textSub: '#475569',
        dimLine: '#1e293b',
        stairStroke: '#b91c1c',
        gridBubble: '#f1f5f9',
        septicFill: '#fef3c7',
        septicStroke: '#b45309',
        ugrFill: '#e0f2fe',
        ugrStroke: '#0369a1',
        carFill1: '#e2e8f0',
        carStroke1: '#334155',
        carFill2: '#dbeafe',
        carStroke2: '#1d4ed8',
        carText: '#0f172a',
      }
    : {
        bg: '#090e16',
        grid: '#131d2d',
        plotFill: '#0c131f',
        plotStroke: '#f59e0b',
        roadFill: '#172133',
        roadText: '#e2e8f0',
        wallExt: '#cbd5e1',
        wallInt: '#64748b',
        roomFill: '#111a29',
        bathFill: '#111e2d',
        laundryFill: '#1d162d',
        balcFill: '#0b2920',
        balcStroke: '#10b981',
        voidFill: '#0c273b',
        poolFill: '#083344',
        furnStroke: '#64748b',
        furnFill: '#182436',
        doorStroke: '#f59e0b',
        winStroke: '#38bdf8',
        textMain: '#f8fafc',
        textSub: '#94a3b8',
        dimLine: '#94a3b8',
        stairStroke: '#ef4444',
        gridBubble: '#1e293b',
        septicFill: '#451a03',
        septicStroke: '#f59e0b',
        ugrFill: '#082f49',
        ugrStroke: '#38bdf8',
        carFill1: '#334155',
        carStroke1: '#e2e8f0',
        carFill2: '#0c4a6e',
        carStroke2: '#38bdf8',
        carText: '#f8fafc',
      };

  const isFloor = sheet !== 'elevation' && sheet !== 'section';
  const activeRooms: RoomRect[] =
    sheet === 'gf'
      ? state.geometry.floors.gf
      : sheet === 'f1'
      ? state.geometry.floors.f1
      : sheet === 'f2'
      ? state.geometry.floors.f2
      : sheet === 'roof'
      ? state.geometry.floors.roof
      : [];
  const openings = isFloor && cad ? cad.openings[sheet] : { doors: [], windows: [] };
  const plotPoly = `${px(0)},${py(0)} ${px(24.333)},${py(0)} ${px(24.333)},${py(55.667)} ${px(0)},${py(52.0)}`;
  const toPts = (pts: [number, number][]) => pts.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(' ');

  const renderBalc = (g?: CurvedBalconyGeom, key?: string) =>
    g ? (
      <g key={key}>
        <polygon points={toPts(g.poly)} fill={pal.balcFill} fillOpacity={whitePaper ? '0.88' : '0.58'} stroke={pal.balcStroke} strokeWidth="1.4" />
        <polyline points={toPts(g.outer_arc)} fill="none" stroke={pal.balcStroke} strokeWidth="2.8" strokeLinecap="round" />
      </g>
    ) : null;

  const renderDoor = (d: CadDoor) => {
    const r = d.w * S;
    const x0 = px(d.x);
    const y0 = py(d.y);
    if (d.kind === 'double') {
      const hr = r * 0.5;
      const dir = d.swing === 'S' ? 1 : -1;
      return (
        <g key={d.id}>
          <rect x={x0} y={y0 - 4} width={r} height={8} fill={pal.roomFill} />
          <line x1={x0} y1={y0} x2={x0} y2={y0 + dir * hr} stroke={pal.doorStroke} strokeWidth="1.8" />
          <line x1={x0 + r} y1={y0} x2={x0 + r} y2={y0 + dir * hr} stroke={pal.doorStroke} strokeWidth="1.8" />
          <path d={`M ${x0},${y0 + dir * hr} A ${hr} ${hr} 0 0 ${dir > 0 ? 0 : 1} ${x0 + hr},${y0}`} fill="none" stroke={pal.doorStroke} strokeWidth="1" strokeDasharray="3 2" />
          <path d={`M ${x0 + r},${y0 + dir * hr} A ${hr} ${hr} 0 0 ${dir > 0 ? 1 : 0} ${x0 + hr},${y0}`} fill="none" stroke={pal.doorStroke} strokeWidth="1" strokeDasharray="3 2" />
        </g>
      );
    }
    if (d.orient === 'H') {
      const dir = d.swing === 'S' ? 1 : -1;
      return (
        <g key={d.id}>
          <rect x={x0} y={y0 - 4} width={r} height={8} fill={pal.roomFill} />
          <line x1={x0} y1={y0} x2={x0} y2={y0 + dir * r} stroke={pal.doorStroke} strokeWidth="1.8" />
          <path d={`M ${x0},${y0 + dir * r} A ${r} ${r} 0 0 ${dir > 0 ? 0 : 1} ${x0 + r},${y0}`} fill="none" stroke={pal.doorStroke} strokeWidth="1" strokeDasharray="3 2" />
        </g>
      );
    }
    const dir = d.swing === 'E' ? 1 : -1;
    return (
      <g key={d.id}>
        <rect x={x0 - 4} y={y0} width={8} height={r} fill={pal.roomFill} />
        <line x1={x0} y1={y0} x2={x0 + dir * r} y2={y0} stroke={pal.doorStroke} strokeWidth="1.8" />
        <path d={`M ${x0 + dir * r},${y0} A ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x0},${y0 + r}`} fill="none" stroke={pal.doorStroke} strokeWidth="1" strokeDasharray="3 2" />
      </g>
    );
  };

  const renderWindow = (w: CadWindow) => {
    const x0 = px(w.x);
    const y0 = py(w.y);
    const lenPx = w.len * S;
    const stroke = w.kind === 'louver' ? '#0891b2' : w.kind === 'casement' ? '#d97706' : pal.winStroke;
    return w.orient === 'H' ? (
      <g key={w.id}>
        <rect x={x0} y={y0 - 4.5} width={lenPx} height={9} fill={pal.bg} stroke={stroke} strokeWidth="1.15" />
        <line x1={x0} y1={y0} x2={x0 + lenPx} y2={y0} stroke={stroke} strokeWidth="1.1" />
      </g>
    ) : (
      <g key={w.id}>
        <rect x={x0 - 4.5} y={y0} width={9} height={lenPx} fill={pal.bg} stroke={stroke} strokeWidth="1.15" />
        <line x1={x0} y1={y0} x2={x0} y2={y0 + lenPx} stroke={stroke} strokeWidth="1.1" />
      </g>
    );
  };

  const renderBath3Zone = (xFt: number, yFt: number, wFt: number, hFt: number, side: 'E' | 'W' = 'E') => {
    const x = px(xFt);
    const y = py(yFt);
    const w = wFt * S;
    const h = hFt * S;
    const shwW = Math.min(w * 0.42, 3.4 * S);
    const shwX = side === 'E' ? x + w - shwW - 4 : x + 4;
    const dryX = side === 'E' ? x + 4 : x + shwW + 8;
    const dryW = w - shwW - 12;
    return (
      <g opacity="0.92">
        <rect x={shwX} y={y + 4} width={shwW} height={h - 8} fill={pal.voidFill} fillOpacity="0.55" stroke={pal.winStroke} strokeWidth="1.15" />
        <line x1={shwX} y1={y + 4} x2={shwX + shwW} y2={y + h - 4} stroke={pal.winStroke} strokeWidth="0.65" strokeDasharray="3 2" />
        <line x1={shwX + shwW} y1={y + 4} x2={shwX} y2={y + h - 4} stroke={pal.winStroke} strokeWidth="0.65" strokeDasharray="3 2" />
        <rect x={dryX} y={y + 4} width={Math.min(dryW * 0.55, 2.8 * S)} height={1.7 * S} rx="1.5" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1" />
        <ellipse cx={dryX + Math.min(dryW * 0.55, 2.8 * S) * 0.5} cy={y + 4 + 0.85 * S} rx="6.5" ry="4.2" fill={pal.bg} stroke={pal.winStroke} strokeWidth="0.9" />
        <rect x={dryX + 2} y={y + h - 21} width={12} height={7.5} rx="1.5" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="0.9" />
        <ellipse cx={dryX + 8} cy={y + h - 10} rx="5.2" ry="7" fill={pal.bg} stroke={pal.furnStroke} strokeWidth="1" />
      </g>
    );
  };

  const renderBed = (cxFt: number, cyFt: number, dir: 'N' | 'E' = 'N') => {
    const bw = 6.2 * S;
    const bl = 6.8 * S;
    const rot = dir === 'E' ? 90 : 0;
    return (
      <g transform={`translate(${px(cxFt)},${py(cyFt)}) rotate(${rot})`} opacity="0.9">
        <rect x={-bw / 2} y={-bl / 2} width={bw} height={bl} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.15" />
        <rect x={-bw / 2} y={-bl / 2} width={bw} height={7} fill={pal.doorStroke} fillOpacity="0.45" />
        <rect x={-bw / 2 + 5} y={-bl / 2 + 10} width={bw / 2 - 8} height={11} rx="2" fill={pal.bg} stroke={pal.furnStroke} strokeWidth="0.85" />
        <rect x={3} y={-bl / 2 + 10} width={bw / 2 - 8} height={11} rx="2" fill={pal.bg} stroke={pal.furnStroke} strokeWidth="0.85" />
      </g>
    );
  };

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-12">
      {/* Main CAD Drawing Sheet Column */}
      <div className="flex flex-col gap-3 lg:col-span-8">
        {/* Clean Sheet Tabs + Unit & Paper Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#11151f] p-3">
          <div className="flex flex-wrap gap-1.5">
            {SHEETS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSheet(s.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  sheet === s.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="mr-1 font-mono opacity-75">{s.code}</span>
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#090b10] p-0.5 font-mono text-[11px]">
              <button
                onClick={() => onToggleUnit('imperial')}
                className={`rounded-md px-2 py-1 font-bold ${unit === 'imperial' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'}`}
              >
                ft / sf
              </button>
              <button
                onClick={() => onToggleUnit('metric')}
                className={`rounded-md px-2 py-1 font-bold ${unit === 'metric' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'}`}
              >
                m / m²
              </button>
            </div>
            <button
              onClick={() => setWhitePaper((w) => !w)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                whitePaper
                  ? 'border-slate-300 bg-white text-slate-900'
                  : 'border-white/15 bg-white/5 text-slate-200'
              }`}
            >
              <Printer className="h-3.5 w-3.5" /> {whitePaper ? 'White CAD' : 'Dark CAD'}
            </button>
            {sheet === 'gf' && (
              <>
                <button
                  onClick={() => setShowMep((m) => !m)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    showMep ? 'bg-sky-500/20 text-sky-300' : 'bg-white/5 text-slate-400'
                  }`}
                >
                  MEP
                </button>
                <button
                  onClick={() => setShowSwept((s) => !s)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    showSwept ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-400'
                  }`}
                >
                  RHD Arcs
                </button>
              </>
            )}
          </div>
        </div>

        {/* SVG CAD Blueprint Canvas */}
        <div
          className={`overflow-auto rounded-2xl border p-4 shadow-xl ${
            whitePaper ? 'border-slate-300 bg-white' : 'border-white/10 bg-[#090e16]'
          }`}
        >
          {isFloor ? (
            <svg viewBox="0 0 564 934" className="mx-auto w-full max-w-[650px]">
              <rect width="564" height="934" fill={pal.bg} />
              {/* 8'-0" North Access Lane */}
              <rect x={px(-3.5)} y={py(-8.2)} width={31.5 * S} height={8.0 * S} fill={pal.roadFill} stroke={pal.dimLine} strokeDasharray="5 3" strokeWidth="0.9" />
              <text x={px(12.2)} y={py(-4.5)} textAnchor="middle" fill={pal.roadText} fontSize="9.2" fontWeight="800" fontFamily="JetBrains Mono">
                {fmtLen(8.0, unit)} NORTH ACCESS LANE (FROM 16&apos; CONNECTING WEST MAIN ROAD)
              </text>

              {/* Trapezoidal 3.01-Decimal Plot */}
              <polygon points={plotPoly} fill={pal.plotFill} stroke={pal.plotStroke} strokeWidth="1.6" strokeDasharray="7 3" />

              {/* Curved Balconies */}
              {sheet === 'f1' && cad && (
                <>
                  {renderBalc(cad.curved_balconies.f1_front, 'b1f')}
                  {renderBalc(cad.curved_balconies.west_1f, 'b1w')}
                  {renderBalc(cad.curved_balconies.se_rear, 'b1s')}
                </>
              )}
              {sheet === 'f2' && cad && (
                <>
                  {renderBalc(cad.curved_balconies.f2_front, 'b2f')}
                  {renderBalc(cad.curved_balconies.west_2f, 'b2w')}
                  {renderBalc(cad.curved_balconies.se_rear, 'b2s')}
                </>
              )}
              {sheet === 'roof' && cad && (
                <>
                  {renderBalc(cad.curved_balconies.f3_front, 'b3f')}
                  {renderBalc(cad.curved_balconies.west_3f, 'b3w')}
                  {renderBalc(cad.curved_balconies.se_rear, 'b3s')}
                </>
              )}

              {/* Room Fills */}
              {activeRooms
                .filter((r) => r.kind !== 'balcony')
                .map((r) => {
                  const fill =
                    r.kind === 'pool'
                      ? pal.poolFill
                      : r.kind === 'skylight'
                      ? pal.voidFill
                      : r.id.includes('bath') || r.id.includes('powder')
                      ? pal.bathFill
                      : r.id.includes('laundry')
                      ? pal.laundryFill
                      : pal.roomFill;
                  return (
                    <rect
                      key={r.id}
                      x={px(r.x)}
                      y={py(r.y)}
                      width={r.w * S}
                      height={r.h * S}
                      fill={fill}
                      stroke={r.kind === 'pool' || r.kind === 'skylight' ? '#0284c7' : 'none'}
                      strokeWidth={r.kind === 'pool' || r.kind === 'skylight' ? 1.8 : 0}
                    />
                  );
                })}

              {/* Exterior 10" Poché Walls + P1 Carport Arch & S-Curve Terracotta Projection Lines */}
              {sheet === 'gf' ? (
                <g>
                  <rect x={px(xW) - 5} y={py(yC)} width={10} height={(yE - yC) * S} fill={pal.wallExt} />
                  <rect x={px(xE) - 5} y={py(yC)} width={10} height={(yE - yC) * S} fill={pal.wallExt} />
                  <rect x={px(xW) - 5} y={py(yC) - 5} width={(xE - xW) * S + 10} height={10} fill={pal.wallExt} />
                  <rect x={px(xW) - 5} y={py(yE) - 5} width={(xE - xW) * S + 10} height={10} fill={pal.wallExt} />
                  {/* P1 Twin-Legged Curved Concrete Carport Arch (Full West Leg + Short Front East Pier @ y=7' for 64" RHD Sedan Swing!) */}
                  <rect x={px((env.carport_west_inner_ft ?? 1.67) - 1.0)} y={py(yA - 3.6)} width={1.0 * S} height={(yC - (yA - 3.6)) * S} fill={pal.wallExt} rx="2" />
                  <rect x={px(Math.min(xE - 3.5, walkX - 0.85))} y={py(yA - 3.6)} width={0.95 * S} height={4.6 * S} fill={pal.wallExt} rx="2" />
                  <line x1={px((env.carport_west_inner_ft ?? 1.67) - 1.0)} y1={py(yA - 3.6)} x2={px(Math.min(xE - 2.55, walkX + 0.1))} y2={py(yA - 3.6)} stroke={pal.wallExt} strokeWidth="2.2" strokeDasharray="6 3" />
                  <text x={px((xW + walkX) * 0.5)} y={py(yA - 3.9)} textAnchor="middle" fill={pal.doorStroke} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">
                    P1 CARPORT ARCH PORTAL (OPEN EAST BEHIND {fmtLen(7.0, unit)} FOR RHD)
                  </text>
                </g>
              ) : (
                <g>
                  <rect x={px(xW) - 5} y={py(yA)} width={10} height={(sheet === 'roof' ? yD - yA : yE - yA) * S} fill={pal.wallExt} />
                  <rect x={px(xE) - 5} y={py(yA)} width={10} height={(sheet === 'roof' ? yD - yA : yE - yA) * S} fill={pal.wallExt} />
                  <rect x={px(xW) - 5} y={py(yA) - 5} width={(xE - xW) * S + 10} height={10} fill={pal.wallExt} />
                  <rect x={px(xW) - 5} y={py(sheet === 'roof' ? yD : yE) - 5} width={(xE - xW) * S + 10} height={10} fill={pal.wallExt} />
                  {sheet === 'f1' && <line x1={px(xW - 1.2)} y1={py(yA - 3.6)} x2={px((xW + xE) * 0.52)} y2={py(yA - 3.6)} stroke="#c2410c" strokeWidth="4.2" strokeDasharray="6 2" />}
                  {sheet === 'f2' && <line x1={px((xW + xE) * 0.44)} y1={py(yA - 3.5)} x2={px((xW + xE) * 0.66)} y2={py(yA - 3.5)} stroke="#c2410c" strokeWidth="4.2" strokeDasharray="6 2" />}
                  {sheet === 'roof' && <line x1={px((xW + xE) * 0.5)} y1={py(yA - 2.4)} x2={px(xE + 0.3)} y2={py(yA - 2.4)} stroke="#c2410c" strokeWidth="4.2" strokeDasharray="6 2" />}
                </g>
              )}

              {/* Interior 5" Partitions */}
              {sheet === 'gf' && (
                <g>
                  <rect x={px(xW)} y={py(yD - laundryH) - 3} width={laundryW * S} height={6} fill={pal.wallInt} />
                  <rect x={px(xW + laundryW) - 3} y={py(yD - laundryH)} width={6} height={laundryH * S} fill={pal.wallInt} />
                  <rect x={px(xW)} y={py(yD) - 3} width={(xE - xW) * S} height={6} fill={pal.wallInt} />
                  <rect x={px(xSp) - 3} y={py(yD)} width={6} height={(yE - yD) * S} fill={pal.wallInt} />
                  <rect x={px(xSp)} y={py(bathYSplit) - 3} width={(xE - xSp) * S} height={6} fill={pal.wallInt} />
                </g>
              )}
              {sheet === 'f1' && (
                <g>
                  <rect x={px(xW)} y={py(yD) - 3} width={(xE - xW) * S} height={6} fill={pal.wallInt} />
                  <rect x={px(xSp) - 3} y={py(yD)} width={6} height={(yE - yD) * S} fill={pal.wallInt} />
                  <rect x={px(xSp)} y={py(bathYSplit) - 3} width={(xE - xSp) * S} height={6} fill={pal.wallInt} />
                </g>
              )}
              {sheet === 'f2' && (
                <g>
                  <rect x={px(xVoidStart) - 3} y={py(yA)} width={6} height={(yBed3End - yA) * S} fill={pal.wallInt} />
                  <rect x={px(xW)} y={py(yBed3End) - 3} width={(xVoidStart - xW) * S} height={6} fill={pal.wallInt} />
                  <rect x={px(xW + bath3W) - 3} y={py(yBed3End)} width={6} height={(yBath3End - yBed3End) * S} fill={pal.wallInt} />
                  <rect x={px(xW)} y={py(yBath3End) - 3} width={(xSp - xW) * S} height={6} fill={pal.wallInt} />
                  <rect x={px(xSp) - 3} y={py(yBath3End)} width={6} height={(yE - yBath3End) * S} fill={pal.wallInt} />
                  <rect x={px(xW)} y={py(yD) - 3} width={(xE - xW) * S} height={6} fill={pal.wallInt} />
                  <rect x={px(xSp)} y={py(bathYSplit) - 3} width={(xE - xSp) * S} height={6} fill={pal.wallInt} />
                </g>
              )}
              {sheet === 'roof' && (
                <g>
                  <rect x={px(xW)} y={py(yC) - 3} width={(xE - xW) * S} height={6} fill={pal.wallInt} />
                  <rect x={px(xSp) - 3} y={py(yA)} width={6} height={(yC - yA) * S} fill={pal.wallInt} />
                  <rect x={px(xSp)} y={py(yA + rfDressH) - 3} width={(xE - xSp) * S} height={6} fill={pal.wallInt} />
                </g>
              )}

              {/* Aligned 4'-0" East Ribbon Staircase */}
              <g>
                {Array.from({ length: 20 }).map((_, idx) => {
                  const ty = py(yC + 0.4 + idx * ((yD - yC - 0.8) / 19));
                  return <line key={idx} x1={px(xStW + 0.15)} y1={ty} x2={px(xE - 0.65)} y2={ty} stroke={pal.stairStroke} strokeWidth="1.15" />;
                })}
                <text x={px(xStW + 1.9)} y={py((yC + yD) / 2)} textAnchor="middle" fill={pal.stairStroke} fontSize="6.7" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${px(xStW + 1.9)} ${py((yC + yD) / 2)})`}>
                  RIBBON STAIR (4&apos;-0&quot;)
                </text>
              </g>

              {/* Doors, Windows & Fixtures */}
              {openings.windows.map(renderWindow)}
              {openings.doors.map(renderDoor)}
              {sheet === 'gf' && (
                <>
                  {renderBed((xW + xSp) / 2, (yD + yE) / 2, 'N')}
                  {renderBath3Zone(xSp, yD, xE - xSp, bathYSplit - yD, 'E')}
                </>
              )}
              {sheet === 'f1' && (
                <>
                  {renderBed((xW + xSp) / 2, (yD + yE) / 2, 'N')}
                  {renderBath3Zone(xSp, yD, xE - xSp, bathYSplit - yD, 'E')}
                </>
              )}
              {sheet === 'f2' && (
                <>
                  {renderBed((xW + xVoidStart) / 2, (yA + yBed3End) / 2, 'E')}
                  {renderBath3Zone(xW, yBed3End, bath3W, yBath3End - yBed3End, 'W')}
                  {renderBed((xW + xSp) / 2, (yBath3End + yD) / 2, 'E')}
                  {renderBed((xW + xSp) / 2, (yD + yE) / 2, 'N')}
                  {renderBath3Zone(xSp, yD, xE - xSp, bathYSplit - yD, 'E')}
                  {renderBath3Zone(xSp, bathYSplit, xE - xSp, yE - bathYSplit, 'E')}
                </>
              )}
              {sheet === 'roof' && (
                <>
                  {renderBed((xW + xSp) / 2, (yA + yC) / 2, 'E')}
                  {renderBath3Zone(xSp, yA + rfDressH, xE - xSp, yC - (yA + rfDressH), 'E')}
                </>
              )}

              {/* Sub-Plinth MEP Overlay on GF */}
              {sheet === 'gf' && showMep && mep && (
                <g>
                  <rect x={px(mep.septic_tank.x)} y={py(mep.septic_tank.y)} width={mep.septic_tank.w * S} height={mep.septic_tank.h * S} rx="3" fill={pal.septicFill} fillOpacity="0.6" stroke={pal.septicStroke} strokeWidth="1.6" strokeDasharray="5 2" />
                  <circle cx={px(mep.soak_pit.cx)} cy={py(mep.soak_pit.cy)} r={mep.soak_pit.r * S} fill={pal.septicFill} fillOpacity="0.65" stroke={pal.septicStroke} strokeWidth="1.6" strokeDasharray="3 2" />
                  <text x={px(mep.soak_pit.cx)} y={py(mep.soak_pit.cy) + 2} textAnchor="middle" fill={pal.septicStroke} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">
                    SOAK PIT 5&apos;Ø
                  </text>
                  <rect x={px(mep.ugr.x)} y={py(mep.ugr.y)} width={mep.ugr.w * S} height={mep.ugr.h * S} rx="3" fill={pal.ugrFill} fillOpacity="0.62" stroke={pal.ugrStroke} strokeWidth="1.6" strokeDasharray="5 2" />
                  <text x={px(mep.ugr.x + mep.ugr.w / 2)} y={py(mep.ugr.y + mep.ugr.h / 2)} textAnchor="middle" fill={pal.ugrStroke} fontSize="6.6" fontWeight="800" fontFamily="JetBrains Mono">
                    UGR 10,160L
                  </text>
                </g>
              )}

              {/* GF Vehicles + Explicit 3-Zone RHD Open-Door Clearances */}
              {sheet === 'gf' && (
                <g>
                  <rect x={px(veh.parking_layout.corolla_cross.x)} y={py(veh.parking_layout.corolla_cross.y)} width={veh.parking_layout.corolla_cross.w * S} height={veh.parking_layout.corolla_cross.l * S} rx="8" fill={pal.carFill1} fillOpacity="0.86" stroke={pal.carStroke1} strokeWidth="1.7" />
                  <text x={px(veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w / 2)} y={py(veh.parking_layout.corolla_cross.y + veh.parking_layout.corolla_cross.l / 2)} textAnchor="middle" fill={pal.carText} fontSize="7.6" fontWeight="800" fontFamily="JetBrains Mono">
                    COROLLA CROSS
                  </text>
                  <rect x={px(veh.parking_layout.family_sedan.x)} y={py(veh.parking_layout.family_sedan.y)} width={veh.parking_layout.family_sedan.w * S} height={veh.parking_layout.family_sedan.l * S} rx="8" fill={pal.carFill2} fillOpacity="0.86" stroke={pal.carStroke2} strokeWidth="1.7" />
                  <text x={px(veh.parking_layout.family_sedan.x + veh.parking_layout.family_sedan.w / 2)} y={py(veh.parking_layout.family_sedan.y + veh.parking_layout.family_sedan.l / 2)} textAnchor="middle" fill={pal.carText} fontSize="7.6" fontWeight="800" fontFamily="JetBrains Mono">
                    FAMILY SEDAN
                  </text>

                  {showSwept && (
                    <g>
                      <rect x={px((env.carport_west_inner_ft ?? 1.67) + 0.1)} y={py(veh.parking_layout.corolla_cross.y + 8.2)} width="34" height="13" rx="3" fill="#065f46" />
                      <text x={px((env.carport_west_inner_ft ?? 1.67) + 0.1) + 17} y={py(veh.parking_layout.corolla_cross.y + 8.2) + 9} textAnchor="middle" fill="#ffffff" fontSize="6.6" fontWeight="800" fontFamily="JetBrains Mono">
                        {fmtGapIn(veh.side_wall_gap_in, unit)}
                      </text>
                      <rect x={px((veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w + veh.parking_layout.family_sedan.x) / 2) - 20} y={py(veh.parking_layout.corolla_cross.y + 5.8)} width="40" height="14" rx="3" fill="#065f46" />
                      <text x={px((veh.parking_layout.corolla_cross.x + veh.parking_layout.corolla_cross.w + veh.parking_layout.family_sedan.x) / 2)} y={py(veh.parking_layout.corolla_cross.y + 6.75)} textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="800" fontFamily="JetBrains Mono">
                        {fmtGapIn(veh.center_door_gap_in, unit)}
                      </text>
                      <rect x={px(veh.parking_layout.family_sedan.x + veh.parking_layout.family_sedan.w + 0.35)} y={py(veh.parking_layout.family_sedan.y + 8.2)} width="54" height="14" rx="3" fill="#065f46" />
                      <text x={px(veh.parking_layout.family_sedan.x + veh.parking_layout.family_sedan.w + 0.35) + 27} y={py(veh.parking_layout.family_sedan.y + 8.2) + 9.5} textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="800" fontFamily="JetBrains Mono">
                        OPEN {fmtGapIn(veh.east_sedan_gap_in ?? 64, unit)}
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* Room Dimension Tags */}
              {activeRooms
                .filter((r) => !r.id.includes('stair') && r.id !== 'rf_oht' && r.id !== 'gf_apron' && r.id !== 'gf_parking' && !r.id.includes('wbalc') && r.id !== 'gf_hall_s')
                .map((r) => {
                  const title = r.label.replace(/\s*\(\d+\s*sf\)$/i, '').slice(0, r.w < 8.6 ? 14 : 24);
                  const areaVal = r.area_sqft ?? Math.round(r.w * r.h);
                  const cx = px(r.x + r.w / 2);
                  const cy = py(r.y + r.h / 2);
                  if (r.w <= 4.3) {
                    return (
                      <text key={`t-${r.id}`} x={cx} y={cy} textAnchor="middle" fill={pal.textMain} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(90 ${cx} ${cy})`}>
                        {title}
                      </text>
                    );
                  }
                  const pw = r.w < 8.6 ? Math.min(r.w * S - 6, 82) : Math.min(r.w * S - 8, 134);
                  return (
                    <g key={`t-${r.id}`}>
                      <rect x={cx - pw / 2} y={cy - 10.5} width={pw} height={21} rx="4" fill={pal.bg} fillOpacity="0.9" stroke={whitePaper ? '#cbd5e1' : 'none'} strokeWidth="0.6" />
                      <text x={cx} y={cy - 2} textAnchor="middle" fill={pal.textMain} fontSize={r.w < 8.6 ? 6.1 : 7.4} fontWeight="800">
                        {title}
                      </text>
                      <text x={cx} y={cy + 7.5} textAnchor="middle" fill={pal.doorStroke} fontSize={r.w < 8.6 ? 5.5 : 6.6} fontWeight="700" fontFamily="JetBrains Mono">
                        {fmtLen(r.w, unit, true)}×{fmtLen(r.h, unit, true)} ({fmtArea(areaVal, unit)})
                      </text>
                    </g>
                  );
                })}

              {/* Interactive 11-Column Structural Grid Squares */}
              {state.geometry.columns.map((col) => {
                const isPool = col.grid === 'D' || col.grid === 'E';
                const isSpine = col.line.includes('Spine');
                const fill = isPool ? '#d97706' : isSpine ? '#059669' : '#ea580c';
                const isHov = hoveredCol?.id === col.id;
                return (
                  <g
                    key={col.id}
                    onMouseEnter={() => setHoveredCol(col)}
                    onMouseLeave={() => setHoveredCol(null)}
                    className="cursor-pointer"
                  >
                    <rect x={px(col.x_ft) - (isHov ? 7.5 : 5.5)} y={py(col.y_ft) - (isHov ? 7.5 : 5.5)} width={isHov ? 15 : 11} height={isHov ? 15 : 11} fill={fill} stroke={whitePaper ? '#0f172a' : '#ffffff'} strokeWidth={isHov ? 2 : 1.1} />
                    <text x={px(col.x_ft)} y={py(col.y_ft) - 8.5} textAnchor="middle" fill={pal.textMain} fontSize="6.6" fontWeight="800" fontFamily="JetBrains Mono">
                      {col.id}
                    </text>
                  </g>
                );
              })}

              {/* Title Block */}
              <g transform="translate(26, 876)">
                <rect x="0" y="0" width="512" height="42" rx="6" fill={pal.gridBubble} stroke={pal.dimLine} strokeWidth="1.1" />
                <text x="16" y="18" fill={pal.textMain} fontSize="8.6" fontWeight="800" fontFamily="JetBrains Mono">
                  THE MONSOON WAVE RESIDENCE · FARIDPUR (P1 ARCHITECTURAL LOCK)
                </text>
                <text x="16" y="32" fill={pal.textSub} fontSize="7.4" fontFamily="JetBrains Mono">
                  SHEET {SHEETS.find((s) => s.id === sheet)?.code} · {sheet.toUpperCase()} PLAN · {unit.toUpperCase()} · 11-COL BNBC ZONE 2
                </text>
              </g>
            </svg>
          ) : sheet === 'elevation' ? (
            /* SHEET A-05: 1:1 P1 NORTH FRONT ARCHITECTURAL ELEVATION */
            <svg viewBox="0 0 700 620" className="mx-auto w-full max-w-[700px]">
              <defs>
                <pattern id="brickJaliHatch" width="8" height="6" patternUnits="userSpaceOnUse">
                  <rect width="8" height="6" fill="#c2410c" fillOpacity="0.18" />
                  <rect x="0.5" y="0.5" width="5" height="2.2" fill="#b91c1c" fillOpacity="0.74" />
                  <rect x="4.5" y="3.3" width="3.5" height="2.2" fill="#991b1b" fillOpacity="0.74" />
                  <rect x="0" y="3.3" width="2" height="2.2" fill="#991b1b" fillOpacity="0.74" />
                </pattern>
              </defs>
              <rect width="700" height="620" fill={pal.bg} />

              {[
                { y: 540, lbl: `±${fmtLen(0, unit)} LANE` },
                { y: 516, lbl: `+${fmtLen(3.0, unit)} PLINTH` },
                { y: 428, lbl: `+${fmtLen(14.0, unit)} 1F (${fmtLen(heights.gf, unit)})` },
                { y: 332, lbl: `+${fmtLen(26.0, unit)} 2F (${fmtLen(heights.f1, unit)})` },
                { y: 240, lbl: `+${fmtLen(37.5, unit)} 3F (${fmtLen(heights.f2, unit)})` },
                { y: 152, lbl: `+${fmtLen(48.5, unit)} ROOF (${fmtLen(heights.roof_pavilion, unit)})` },
              ].map((d) => (
                <g key={d.lbl}>
                  <line x1="88" y1={d.y} x2="555" y2={d.y} stroke={pal.dimLine} strokeWidth="0.7" strokeDasharray="5 3" opacity="0.55" />
                  <text x="562" y={d.y + 3} fill={pal.textMain} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono">{d.lbl}</text>
                </g>
              ))}

              <line x1="60" y1="540" x2="650" y2="540" stroke={pal.wallExt} strokeWidth="2.4" />
              <text x="158" y="42" textAnchor="middle" fill={pal.textSub} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">◀ EAST (LEFT IN P1)</text>
              <text x="488" y="42" textAnchor="middle" fill={pal.doorStroke} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">WEST MAIN-ROAD SIDE (RIGHT IN P1) ▶</text>

              {/* Low-Profile 2-Row 20°S Solar Crown + Cantilevered Floating Dark/Teak Roof Canopy */}
              <polygon points="184,114 494,114 484,128 194,128" fill="#0f2c59" fillOpacity="0.88" stroke={pal.wallExt} strokeWidth="1.4" />
              <text x="339" y="106" textAnchor="middle" fill="#0284c7" fontSize="8" fontWeight="800" fontFamily="JetBrains Mono">
                2-ROW 20° TRUE-SOUTH 6.38 kW SOLAR (9,826 kWh/yr · OHT CONCEALED REAR)
              </text>
              <rect x="164" y="132" width="356" height="14" fill="#1e293b" stroke={pal.wallExt} strokeWidth="1.4" />
              <rect x="174" y="146" width="336" height="8" fill="#b45309" fillOpacity="0.68" />

              {/* 3F Glazing + Right Curved Crescent */}
              <rect x="190" y="154" width="308" height="86" fill={pal.voidFill} fillOpacity="0.62" stroke={pal.wallExt} strokeWidth="1.6" />
              {[255, 320, 385, 445].map((mx) => (
                <line key={mx} x1={mx} y1="154" x2={mx} y2="240" stroke={pal.wallExt} strokeWidth="1.4" />
              ))}
              <path d="M 358,240 Q 438,254 514,240 L 514,226 Q 438,236 358,226 Z" fill={pal.gridBubble} stroke={pal.wallExt} strokeWidth="1.8" />
              <path d="M 366,226 Q 438,234 508,226 L 508,200 Q 438,206 366,200 Z" fill={pal.voidFill} fillOpacity="0.45" stroke={pal.winStroke} strokeWidth="1.2" />

              {/* Main 1F-2F Board-Formed Concrete Envelope & Concave East Arches */}
              <rect x="150" y="240" width="354" height="188" fill={pal.gridBubble} stroke={pal.wallExt} strokeWidth="1.8" />
              <path d="M 162,332 L 162,252 L 292,252 Q 332,252 332,292 L 332,332 Z" fill={pal.voidFill} fillOpacity="0.6" stroke={pal.wallExt} strokeWidth="2.2" />
              <path d="M 162,428 L 162,344 L 292,344 Q 332,344 332,384 L 332,428 Z" fill={pal.voidFill} fillOpacity="0.6" stroke={pal.wallExt} strokeWidth="2.2" />
              <rect x="378" y="256" width="114" height="76" fill={pal.voidFill} fillOpacity="0.55" stroke={pal.wallExt} strokeWidth="1.5" />

              {/* P1 Exact S-Curve Perforated Terracotta Brick Wave */}
              <path
                d="M 150,210 L 328,210 C 378,210 388,288 410,334 C 428,370 462,388 532,388 L 532,428 L 352,428 C 316,428 310,350 288,302 C 266,254 228,244 150,244 Z"
                fill="url(#brickJaliHatch)"
                stroke="#9a3412"
                strokeWidth="2.2"
              />
              <text x="236" y="231" textAnchor="middle" fill="#9a3412" fontSize="7.4" fontWeight="800" fontFamily="JetBrains Mono">3F BRICK CREST</text>
              <text x="444" y="412" textAnchor="middle" fill="#9a3412" fontSize="7.4" fontWeight="800" fontFamily="JetBrains Mono">1F CARPORT BRICK PARAPET</text>

              {/* GF Glazed Foyer + Twin-Legged Curved Concrete Carport U-Arch + RHD Cars */}
              <rect x="150" y="428" width="102" height="88" fill={pal.septicFill} fillOpacity="0.4" stroke={pal.doorStroke} strokeWidth="1.6" />
              <text x="201" y="472" textAnchor="middle" fill={pal.doorStroke} fontSize="7.5" fontWeight="800" fontFamily="JetBrains Mono">GLAZED FOYER</text>
              <text x="201" y="484" textAnchor="middle" fill="#047857" fontSize="6.6" fontWeight="700" fontFamily="JetBrains Mono">OPEN WALKWAY</text>

              <path d="M 252,516 L 252,462 Q 252,428 286,428 L 498,428 Q 532,428 532,462 L 532,516 L 512,516 L 512,468 Q 512,444 486,444 L 298,444 Q 272,444 272,468 L 272,516 Z" fill={pal.gridBubble} stroke={pal.wallExt} strokeWidth="2.2" />
              <rect x="292" y="476" width="82" height="38" rx="8" fill={pal.carFill2} stroke={pal.carStroke2} strokeWidth="1.5" />
              <text x="333" y="499" textAnchor="middle" fill={pal.carText} fontSize="7.4" fontWeight="800" fontFamily="JetBrains Mono">SEDAN (RHD)</text>
              <rect x="404" y="468" width="86" height="46" rx="9" fill={pal.carFill1} stroke={pal.carStroke1} strokeWidth="1.5" />
              <text x="447" y="495" textAnchor="middle" fill={pal.carText} fontSize="7.4" fontWeight="800" fontFamily="JetBrains Mono">COROLLA CROSS</text>

              <rect x="522" y="472" width="38" height="68" fill="#92400e" fillOpacity="0.72" stroke={pal.wallExt} strokeWidth="1.5" />
              <rect x="108" y="472" width="38" height="68" fill="#92400e" fillOpacity="0.72" stroke={pal.wallExt} strokeWidth="1.5" />
              <text x="541" y="466" textAnchor="middle" fill={pal.textSub} fontSize="6.8" fontWeight="700" fontFamily="JetBrains Mono">BI-FOLD GATE</text>

              <g transform="translate(88, 566)">
                <rect x="0" y="0" width="524" height="40" rx="6" fill={pal.gridBubble} stroke={pal.dimLine} strokeWidth="1.1" />
                <text x="16" y="17" fill={pal.textMain} fontSize="8.8" fontWeight="800" fontFamily="JetBrains Mono">
                  SHEET A-05 · NORTH FRONT ARCHITECTURAL ELEVATION (1:1 MATCH TO APPROVED P1 HERO)
                </text>
                <text x="16" y="31" fill={pal.textSub} fontSize="7.5" fontFamily="JetBrains Mono">
                  THE MONSOON WAVE RESIDENCE · FARIDPUR · RAISED 11&apos;/12&apos;/11.5&apos;/11&apos; · BOARD-FORMED CONCRETE &amp; TERRACOTTA JALI
                </text>
              </g>
            </svg>
          ) : (
            /* SHEET A-06: LONGITUDINAL SECTION + SUB-PLINTH MEP */
            <svg viewBox="0 0 740 495" className="mx-auto w-full">
              <rect width="740" height="495" fill={pal.bg} />
              <line x1="20" y1="382" x2="720" y2="382" stroke={pal.dimLine} strokeWidth="2.2" />
              <text x="54" y="399" fill={pal.textSub} fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono">{fmtLen(8.0, unit)} LANE (±0.0)</text>
              <text x="570" y="399" fill="#0284c7" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono">SOUTH (SSE 170° WIND)</text>

              {/* Sub-Plinth Chambers */}
              <rect x="112" y="410" width="68" height="46" rx="4" fill={pal.septicFill} stroke={pal.septicStroke} strokeWidth="1.6" strokeDasharray="4 2" />
              <text x="146" y="436" textAnchor="middle" fill={pal.septicStroke} fontSize="7.6" fontWeight="800" fontFamily="JetBrains Mono">SOAK 5&apos;Ø</text>
              <rect x="196" y="410" width="132" height="46" rx="4" fill={pal.septicFill} stroke={pal.septicStroke} strokeWidth="1.8" />
              <text x="262" y="436" textAnchor="middle" fill={pal.septicStroke} fontSize="7.8" fontWeight="800" fontFamily="JetBrains Mono">SEPTIC 6,880 L</text>
              <rect x="404" y="410" width="138" height="46" rx="4" fill={pal.ugrFill} stroke={pal.ugrStroke} strokeWidth="1.8" />
              <text x="473" y="436" textAnchor="middle" fill={pal.ugrStroke} fontSize="7.8" fontWeight="800" fontFamily="JetBrains Mono">UGR 10,160 L (&gt;12&apos;)</text>

              {/* Raised Floors */}
              {[
                { y: 292, h: 66, left: `GF (${fmtLen(heights.gf, unit)}) · RHD 2-CAR CARPORT`, right: 'FOYER · LAUNDRY · BED 1', elev: `+${fmtLen(3.0, unit)}` },
                { y: 220, h: 72, left: `1F (${fmtLen(heights.f1, unit)}) · TV LIVING & 11' KITCHEN`, right: 'BED 2 · 3-ZONE BATH 2', elev: `+${fmtLen(14.0, unit)}` },
                { y: 151, h: 69, left: `2F (${fmtLen(heights.f2, unit)}) · BED 3 MASTER`, right: 'BED 4 · BED 5 · 3 BATHS', elev: `+${fmtLen(26.0, unit)}` },
                { y: 85, h: 66, left: `3F (${fmtLen(heights.roof_pavilion, unit)}) · BED 6 PENTHOUSE`, right: 'SKY LOUNGE', elev: `+${fmtLen(37.5, unit)}` },
              ].map((fl) => (
                <g key={fl.elev}>
                  <rect x="162" y={fl.y} width={fl.y < 100 ? 290 : 458} height={fl.h} fill={pal.roomFill} stroke={pal.wallExt} strokeWidth="1.8" />
                  <text x="172" y={fl.y + fl.h / 2 + 4} fill={pal.textMain} fontSize="8.6" fontWeight="800" fontFamily="JetBrains Mono">{fl.left}</text>
                  <text x="412" y={fl.y + fl.h / 2 + 4} fill={pal.textMain} fontSize="8.4" fontWeight="700" fontFamily="JetBrains Mono">{fl.right}</text>
                  <text x="642" y={fl.y + fl.h} fill={pal.textSub} fontSize="9" fontWeight="700" fontFamily="JetBrains Mono">{fl.elev}</text>
                </g>
              ))}

              {/* 23'-6" Open-Ceiling Lounge Void */}
              <rect x="336" y="151" width="66" height="141" fill={pal.voidFill} fillOpacity="0.72" stroke="#0284c7" strokeDasharray="5 3" strokeWidth="1.8" />
              <text x="369" y="222" textAnchor="middle" fill="#0284c7" fontSize="8.2" fontWeight="800" fontFamily="JetBrains Mono" transform="rotate(-90 369 222)">
                {dblH}&apos; OPEN LOUNGE (102 sf)
              </text>

              {/* Pool & Solar */}
              <rect x="470" y="109" width="144" height="42" fill={pal.poolFill} stroke="#0284c7" strokeWidth="2" />
              <text x="542" y="134" textAnchor="middle" fill="#0369a1" fontSize="9" fontWeight="800" fontFamily="JetBrains Mono">
                POOL ({state.physics.structural.pool_deflection_ratio})
              </text>
              <line x1="150" y1="62" x2="455" y2="78" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
              <text x="302" y="50" textAnchor="middle" fill="#b45309" fontSize="8.6" fontWeight="800" fontFamily="JetBrains Mono">
                2-ROW 20° TRUE-SOUTH 6.38 kW SOLAR + REAR-CORE 4,500L OHT
              </text>
            </svg>
          )}
        </div>
      </div>

      {/* Right Column: Live RHD Kinematics, Sub-Plinth MEP, 11-Col Inspector & Space Schedule */}
      <div className="flex flex-col gap-3.5 lg:col-span-4">
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Car className="h-4 w-4 text-emerald-400" /> RHD 2-Car Ergonomics
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              PASS · 0 SLATS
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-center">
            <div className="rounded-xl bg-white/5 p-2">
              <div className="text-sm font-bold text-emerald-400">{fmtGapIn(veh.side_wall_gap_in, unit)}</div>
              <div className="text-[10px] text-slate-400">West SUV</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2">
              <div className="text-sm font-bold text-emerald-400">{fmtGapIn(veh.center_door_gap_in, unit)}</div>
              <div className="text-[10px] text-slate-400">Center</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2">
              <div className="text-sm font-bold text-emerald-400">{fmtGapIn(veh.east_sedan_gap_in ?? 64, unit)}</div>
              <div className="text-[10px] text-slate-400">East Open</div>
            </div>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
            Front concrete U-arch leg terminates at `7'-0"` — behind it, the East bay opens flush onto the granite walkway so ALL doors open freely.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Droplets className="h-4 w-4 text-sky-400" /> Sub-Plinth Faridpur MEP
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              BNBC PASS
            </span>
          </div>
          <div className="mt-3 space-y-2 font-mono text-xs">
            <div className="flex justify-between"><span className="text-slate-400">3-Ch Septic Tank</span><span className="font-bold text-amber-300">6,880 L (14 occ.)</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Honeycomb Soak Pit</span><span className="font-bold text-amber-300">5&apos;-0&quot; Ø × 10&apos;-0&quot;</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Potable UGR</span><span className="font-bold text-sky-300">10,160 L</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Soak ↔ UGR Gap</span><span className="font-bold text-emerald-400">19.9&apos; (≥ 12.0&apos;)</span></div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Columns3 className="h-4 w-4 text-amber-400" /> 11-Column Grid Inspector
            </span>
            <span className="font-mono text-[10px] text-emerald-300">-2 Grid B Cols Saved</span>
          </div>
          {hoveredCol ? (
            <div className="mt-3 space-y-1.5 rounded-xl bg-white/5 p-3 font-mono text-xs">
              <div className="font-bold text-amber-300">{hoveredCol.id} · {hoveredCol.role}</div>
              <div className="text-slate-300">Size: {hoveredCol.size_in[0]}&quot; × {hoveredCol.size_in[1]}&quot; · Axial Load: {hoveredCol.pu_tons} tons</div>
              <div className="text-emerald-400">Utilization: {Math.round(hoveredCol.util_ratio * 100)}% ({hoveredCol.status})</div>
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-slate-400">
              Hover any column square on the CAD drawing (`A · C · D · E`) to inspect its exact BNBC Zone 2 seismic axial load and section size.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Ruler className="h-4 w-4 text-amber-400" /> Raised Area Schedule
            </span>
            <span className="font-mono text-[10px] uppercase text-sky-400">{unit}</span>
          </div>
          <div className="mt-3 space-y-1.5 font-mono text-xs">
            <div className="flex justify-between"><span className="text-slate-400">Plot Area (3.01 Dec)</span><span className="text-white">{fmtArea(state.geometry.areas.plot_sqft, unit)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">GF (11&apos; Clg)</span><span className="text-white">{fmtArea(state.geometry.areas.gf_enclosed_sqft, unit)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">1F (12&apos; Clg)</span><span className="text-white">{fmtArea(state.geometry.areas.f1_enclosed_sqft, unit)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">2F (11.5&apos; Clg)</span><span className="text-white">{fmtArea(state.geometry.areas.f2_enclosed_sqft, unit)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">3F (11&apos; Clg)</span><span className="text-white">{fmtArea(state.geometry.areas.roof_enclosed_sqft, unit)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Curved Terraces</span><span className="text-emerald-400">+{fmtArea(state.geometry.areas.total_balcony_sqft, unit)}</span></div>
            <div className="mt-2 flex justify-between border-t border-white/10 pt-2 font-bold">
              <span className="text-white">Total Built-Up</span>
              <span className="text-amber-400">{fmtArea(state.geometry.areas.total_builtup_sqft, unit)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
