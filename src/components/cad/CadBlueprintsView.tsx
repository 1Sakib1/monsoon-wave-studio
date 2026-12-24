'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Car,
  CheckCircle2,
  Columns3,
  Compass,
  Download,
  Eye,
  Printer,
  Ruler,
} from 'lucide-react';
import { ColumnSpec, DesignModelId, DesignState, UnitSystem } from '@/lib/types';
import { MODEL_META } from '@/lib/modelProfiles';
import {
  BimBath,
  BimBed,
  BimCurvedBalcony,
  BimDoor,
  BimRobe,
  BimWall,
  BimWindow,
  buildBimModel,
  FloorKey,
} from '@/lib/bimModel';
import { fmtArea, fmtGapIn, fmtLen } from '@/lib/units';

export type SheetId = 'gf' | 'f1' | 'f2' | 'roof' | 'elevation' | 'section';
type ZoomMode = 'fit' | '125' | '155';

interface CadBlueprintsViewProps {
  state: DesignState;
  modelId: DesignModelId;
  unit: UnitSystem;
  onToggleUnit: (u: UnitSystem) => void;
  initialSheet?: SheetId;
}

const SHEETS: { id: SheetId; code: string; label: string }[] = [
  { id: 'gf', code: 'A-101', label: 'GF · Carport, Foyer & Bed 1' },
  { id: 'f1', code: 'A-102', label: '1F · Lounge & Open Kitchen' },
  { id: 'f2', code: 'A-103', label: '2F · Beds 3-5 & 2 Baths' },
  { id: 'roof', code: 'A-104', label: '3F · Penthouse, Spa & Pool' },
  { id: 'elevation', code: 'A-105', label: 'Front Elevation' },
  { id: 'section', code: 'A-106', label: 'Longitudinal Section' },
];

export const CadBlueprintsView: React.FC<CadBlueprintsViewProps> = ({
  state,
  modelId,
  unit,
  onToggleUnit,
  initialSheet = 'gf',
}) => {
  const [sheet, setSheet] = useState<SheetId>(initialSheet);
  const [whitePaper, setWhitePaper] = useState<boolean>(true);
  const [showMep, setShowMep] = useState<boolean>(true);
  const [showSwept, setShowSwept] = useState<boolean>(true);
  const [showFurniture, setShowFurniture] = useState<boolean>(true);
  const [zoom, setZoom] = useState<ZoomMode>('fit');
  const [hoveredCol, setHoveredCol] = useState<ColumnSpec | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const bim = useMemo(() => buildBimModel(state, modelId), [state, modelId]);
  const { env, parking, gfStair, upperStair, uStair, westStair, poolPos, livingLayout } = bim;
  const isV2 = modelId === 'tropical_pavilion';
  const isV3 = modelId === 'verdant_cframe';
  const isEastTv = livingLayout === 'east_tv';
  const meta = MODEL_META[modelId];
  const mep = state.geometry.mep;
  const dblH = state.geometry.envelope.double_height_lounge_ft ?? (isV3 ? 23.0 : isV2 ? 22.5 : 23.5);

  // High-precision architectural drawing coordinate grid (ARCH-D proportions: 760 x 1060)
  const S = 13.6;
  const ox = 156;
  const oy = 178;
  const px = (xFt: number) => ox + xFt * S;
  const py = (yFt: number) => oy + yFt * S;

  const pal = whitePaper
    ? {
        paper: '#ffffff',
        ink: '#0f172a',
        inkMid: '#334155',
        inkMute: '#64748b',
        gridLine: '#94a3b8',
        wallCut: '#0f172a',
        wallHatch: '#475569',
        wallIntFill: '#cbd5e1',
        roomBg: '#ffffff',
        wetBg: '#f0f9ff',
        balcBg: '#f0fdf4',
        balcStroke: '#15803d',
        voidBg: '#f8fafc',
        poolBg: '#e0f2fe',
        furnStroke: '#475569',
        furnFill: '#f8fafc',
        birFill: '#fefce8',
        birStroke: '#a16207',
        doorInk: '#b45309',
        winInk: '#0369a1',
        dimInk: '#1e293b',
        tickInk: '#b45309',
        stairInk: '#b91c1c',
        qiblaInk: '#047857',
        septicFill: '#fef3c7',
        septicStroke: '#b45309',
        ugrFill: '#e0f2fe',
        ugrStroke: '#0369a1',
        roadFill: '#f1f5f9',
        titleBg: '#f8fafc',
      }
    : {
        paper: '#0a0f18',
        ink: '#f1f5f9',
        inkMid: '#cbd5e1',
        inkMute: '#94a3b8',
        gridLine: '#334155',
        wallCut: '#e2e8f0',
        wallHatch: '#64748b',
        wallIntFill: '#475569',
        roomBg: '#0f1724',
        wetBg: '#0d2030',
        balcBg: '#0a2219',
        balcStroke: '#10b981',
        voidBg: '#0b1826',
        poolBg: '#083344',
        furnStroke: '#64748b',
        furnFill: '#162235',
        birFill: '#29210b',
        birStroke: '#f59e0b',
        doorInk: '#f59e0b',
        winInk: '#38bdf8',
        dimInk: '#cbd5e1',
        tickInk: '#f59e0b',
        stairInk: '#f87171',
        qiblaInk: '#34d399',
        septicFill: '#451a03',
        septicStroke: '#f59e0b',
        ugrFill: '#082f49',
        ugrStroke: '#38bdf8',
        roadFill: '#131c2b',
        titleBg: '#111827',
      };

  const isFloor = sheet !== 'elevation' && sheet !== 'section';
  const activeFloor = isFloor ? bim.floors[sheet as FloorKey] : null;

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const blob = new Blob([svgRef.current.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MonsoonWave_${SHEETS.find((s) => s.id === sheet)?.code ?? sheet}_${unit}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toPts = (pts: [number, number][]) =>
    pts.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(' ');

  const renderBalc = (g: BimCurvedBalcony) => (
    <g key={g.id}>
      <polygon points={toPts(g.poly)} fill={pal.balcBg} fillOpacity="0.88" stroke={pal.balcStroke} strokeWidth="1.35" />
      <polyline points={toPts(g.outerArc)} fill="none" stroke={pal.balcStroke} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );

  /** Professional ISO-128 Architectural Dimension Chain with 45° Architectural Ticks */
  const renderHDim = (yPx: number, x1Ft: number, x2Ft: number, label?: string) => {
    const x1 = px(x1Ft);
    const x2 = px(x2Ft);
    const mid = (x1 + x2) / 2;
    const txt = label ?? fmtLen(Math.abs(x2Ft - x1Ft), unit);
    return (
      <g>
        <line x1={x1} y1={yPx} x2={x2} y2={yPx} stroke={pal.dimInk} strokeWidth="0.85" />
        <line x1={x1} y1={yPx - 7} x2={x1} y2={yPx + 7} stroke={pal.gridLine} strokeWidth="0.65" />
        <line x1={x2} y1={yPx - 7} x2={x2} y2={yPx + 7} stroke={pal.gridLine} strokeWidth="0.65" />
        <line x1={x1 - 3.5} y1={yPx + 3.5} x2={x1 + 3.5} y2={yPx - 3.5} stroke={pal.tickInk} strokeWidth="1.4" />
        <line x1={x2 - 3.5} y1={yPx + 3.5} x2={x2 + 3.5} y2={yPx - 3.5} stroke={pal.tickInk} strokeWidth="1.4" />
        <rect x={mid - 20} y={yPx - 11.5} width="40" height="10" fill={pal.paper} />
        <text x={mid} y={yPx - 3.5} textAnchor="middle" fill={pal.dimInk} fontSize="7.8" fontWeight="700" fontFamily="JetBrains Mono">
          {txt}
        </text>
      </g>
    );
  };

  const renderVDim = (xPx: number, y1Ft: number, y2Ft: number, label?: string) => {
    const y1 = py(y1Ft);
    const y2 = py(y2Ft);
    const mid = (y1 + y2) / 2;
    const txt = label ?? fmtLen(Math.abs(y2Ft - y1Ft), unit);
    return (
      <g>
        <line x1={xPx} y1={y1} x2={xPx} y2={y2} stroke={pal.dimInk} strokeWidth="0.85" />
        <line x1={xPx - 7} y1={y1} x2={xPx + 7} y2={y1} stroke={pal.gridLine} strokeWidth="0.65" />
        <line x1={xPx - 7} y1={y2} x2={xPx + 7} y2={y2} stroke={pal.gridLine} strokeWidth="0.65" />
        <line x1={xPx - 3.5} y1={y1 + 3.5} x2={xPx + 3.5} y2={y1 - 3.5} stroke={pal.tickInk} strokeWidth="1.4" />
        <line x1={xPx - 3.5} y1={y2 + 3.5} x2={xPx + 3.5} y2={y2 - 3.5} stroke={pal.tickInk} strokeWidth="1.4" />
        <text x={xPx - 6} y={mid} textAnchor="middle" fill={pal.dimInk} fontSize="7.8" fontWeight="700" fontFamily="JetBrains Mono" transform={`rotate(-90 ${xPx - 6} ${mid})`}>
          {txt}
        </text>
      </g>
    );
  };

  /** True Cut-Section Wall with 45° Architectural Masonry Poché Hatch */
  const renderWall = (w: BimWall) => {
    const isH = Math.abs(w.y1 - w.y2) < 0.01;
    const tPx = w.thickFt * S;
    if (isH) {
      const xMin = Math.min(w.x1, w.x2);
      const len = Math.abs(w.x2 - w.x1) * S;
      return (
        <rect
          key={w.id}
          x={px(xMin) - (w.exterior ? tPx / 2 : 0)}
          y={py(w.y1) - tPx / 2}
          width={len + (w.exterior ? tPx : 0)}
          height={tPx}
          fill={w.exterior ? 'url(#wallPoche)' : pal.wallIntFill}
          stroke={pal.wallCut}
          strokeWidth={w.exterior ? 1.8 : 1.15}
        />
      );
    }
    const yMin = Math.min(w.y1, w.y2);
    const len = Math.abs(w.y2 - w.y1) * S;
    return (
      <rect
        key={w.id}
        x={px(w.x1) - tPx / 2}
        y={py(yMin) - (w.exterior ? tPx / 2 : 0)}
        width={tPx}
        height={len + (w.exterior ? tPx : 0)}
        fill={w.exterior ? 'url(#wallPoche)' : pal.wallIntFill}
        stroke={pal.wallCut}
        strokeWidth={w.exterior ? 1.8 : 1.15}
      />
    );
  };

  /** Crisp Architectural Door with Clear Wall Break, Leaf, 90° Swing Arc & Tag Bubble */
  const renderDoor = (d: BimDoor) => {
    const r = d.w * S;
    const x0 = px(d.x);
    const y0 = py(d.y);
    if (d.kind === 'double') {
      const hr = r * 0.5;
      const dir = d.swing === 'S' ? 1 : -1;
      return (
        <g key={d.id}>
          <rect x={x0} y={y0 - 6} width={r} height={12} fill={pal.roomBg} />
          <line x1={x0} y1={y0} x2={x0} y2={y0 + dir * hr} stroke={pal.doorInk} strokeWidth="2" />
          <line x1={x0 + r} y1={y0} x2={x0 + r} y2={y0 + dir * hr} stroke={pal.doorInk} strokeWidth="2" />
          <path d={`M ${x0},${y0 + dir * hr} A ${hr} ${hr} 0 0 ${dir > 0 ? 0 : 1} ${x0 + hr},${y0}`} fill="none" stroke={pal.doorInk} strokeWidth="0.95" strokeDasharray="3 2" />
          <path d={`M ${x0 + r},${y0 + dir * hr} A ${hr} ${hr} 0 0 ${dir > 0 ? 1 : 0} ${x0 + hr},${y0}`} fill="none" stroke={pal.doorInk} strokeWidth="0.95" strokeDasharray="3 2" />
          <circle cx={x0 + hr} cy={y0 + dir * (hr * 0.48)} r="7.5" fill={pal.paper} stroke={pal.doorInk} strokeWidth="0.9" />
          <text x={x0 + hr} y={y0 + dir * (hr * 0.48) + 2.5} textAnchor="middle" fill={pal.doorInk} fontSize="6" fontWeight="800" fontFamily="JetBrains Mono">{d.tag}</text>
        </g>
      );
    }
    // Flush Bifold / Accordion Door (Zero Swing Intrusion — Used for Under-Stair Laundry!)
    if (d.kind === 'bifold') {
      const seg = r * 0.25;
      const fold = 8;
      if (d.orient === 'H') {
        const dy = d.swing === 'N' ? -fold : fold;
        return (
          <g key={d.id}>
            <polyline
              points={`${x0},${y0} ${x0 + seg},${y0 + dy} ${x0 + seg * 2},${y0} ${x0 + seg * 3},${y0 + dy} ${x0 + r},${y0}`}
              fill="none"
              stroke={pal.doorInk}
              strokeWidth="1.5"
            />
            <text x={x0 + r * 0.5} y={y0 + dy - 4} textAnchor="middle" fill={pal.doorInk} fontSize="5.4" fontWeight="800" fontFamily="JetBrains Mono">
              {d.tag} BIFOLD
            </text>
          </g>
        );
      }
      return (
        <g key={d.id}>
          <polyline
            points={`${x0},${y0} ${x0 - fold},${y0 + seg} ${x0},${y0 + seg * 2} ${x0 - fold},${y0 + seg * 3} ${x0},${y0 + r}`}
            fill="none"
            stroke={pal.doorInk}
            strokeWidth="1.5"
          />
          <text x={x0 - 15} y={y0 + r * 0.5} textAnchor="middle" fill={pal.doorInk} fontSize="5.4" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${x0 - 15} ${y0 + r * 0.5})`}>
            {d.tag} BIFOLD
          </text>
        </g>
      );
    }
    // WALL-FLUSH HINGING: Opens 90° flat against adjacent wall so zero floor space is wasted!
    if (d.orient === 'H') {
      const dir = d.swing === 'S' ? 1 : -1;
      if (d.hinge === 'end') {
        const hx = x0 + r;
        const sweep = dir > 0 ? 1 : 0;
        return (
          <g key={d.id}>
            <rect x={x0} y={y0 - 5.5} width={r} height={11} fill={pal.roomBg} />
            <line x1={hx} y1={y0} x2={hx} y2={y0 + dir * r} stroke={pal.doorInk} strokeWidth="2.0" />
            <path d={`M ${hx},${y0 + dir * r} A ${r} ${r} 0 0 ${sweep} ${x0},${y0}`} fill="none" stroke={pal.doorInk} strokeWidth="0.9" strokeDasharray="3 2" />
            <text x={x0 + r * 0.52} y={y0 + dir * r * 0.48} textAnchor="middle" fill={pal.doorInk} fontSize="5.8" fontWeight="800" fontFamily="JetBrains Mono">{d.tag}</text>
          </g>
        );
      }
      const sweep = dir > 0 ? 0 : 1;
      return (
        <g key={d.id}>
          <rect x={x0} y={y0 - 5.5} width={r} height={11} fill={pal.roomBg} />
          <line x1={x0} y1={y0} x2={x0} y2={y0 + dir * r} stroke={pal.doorInk} strokeWidth="2.0" />
          <path d={`M ${x0},${y0 + dir * r} A ${r} ${r} 0 0 ${sweep} ${x0 + r},${y0}`} fill="none" stroke={pal.doorInk} strokeWidth="0.9" strokeDasharray="3 2" />
          <text x={x0 + r * 0.48} y={y0 + dir * r * 0.48} textAnchor="middle" fill={pal.doorInk} fontSize="5.8" fontWeight="800" fontFamily="JetBrains Mono">{d.tag}</text>
        </g>
      );
    }
    const dir = d.swing === 'E' ? 1 : -1;
    if (d.hinge === 'end') {
      const hy = y0 + r;
      const sweep = dir > 0 ? 0 : 1;
      return (
        <g key={d.id}>
          <rect x={x0 - 5.5} y={y0} width={11} height={r} fill={pal.roomBg} />
          <line x1={x0} y1={hy} x2={x0 + dir * r} y2={hy} stroke={pal.doorInk} strokeWidth="2.0" />
          <path d={`M ${x0 + dir * r},${hy} A ${r} ${r} 0 0 ${sweep} ${x0},${y0}`} fill="none" stroke={pal.doorInk} strokeWidth="0.9" strokeDasharray="3 2" />
          <text x={x0 + dir * r * 0.45} y={y0 + r * 0.55} textAnchor="middle" fill={pal.doorInk} fontSize="5.8" fontWeight="800" fontFamily="JetBrains Mono">{d.tag}</text>
        </g>
      );
    }
    return (
      <g key={d.id}>
        <rect x={x0 - 5.5} y={y0} width={11} height={r} fill={pal.roomBg} />
        <line x1={x0} y1={y0} x2={x0 + dir * r} y2={y0} stroke={pal.doorInk} strokeWidth="2.0" />
        <path d={`M ${x0 + dir * r},${y0} A ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x0},${y0 + r}`} fill="none" stroke={pal.doorInk} strokeWidth="0.9" strokeDasharray="3 2" />
        <text x={x0 + dir * r * 0.45} y={y0 + r * 0.55} textAnchor="middle" fill={pal.doorInk} fontSize="5.8" fontWeight="800" fontFamily="JetBrains Mono">{d.tag}</text>
      </g>
    );
  };

  /** True Multi-Track Window / Slider / Arch Lancet / Bath Privacy Capsule Cut Symbol + Callout Tag */
  const renderWindow = (w: BimWindow) => {
    const x0 = px(w.x);
    const y0 = py(w.y);
    const lenPx = w.len * S;
    const isLancet = w.kind === 'arch_lancet';
    const isCapsule = w.kind === 'bath_capsule';
    const col = isCapsule || w.kind === 'louver' ? '#0891b2' : isLancet || w.kind === 'casement' ? '#d97706' : pal.winInk;
    return w.orient === 'H' ? (
      <g key={w.id}>
        <rect x={x0} y={y0 - 5.5} width={lenPx} height={11} fill={pal.paper} stroke={col} strokeWidth="1.2" />
        <line x1={x0} y1={y0 - 1.8} x2={x0 + lenPx} y2={y0 - 1.8} stroke={col} strokeWidth="1" />
        <line x1={x0} y1={y0 + 1.8} x2={x0 + lenPx} y2={y0 + 1.8} stroke={col} strokeWidth="1" />
        <text x={x0 + lenPx * 0.5} y={y0 - 8.5} textAnchor="middle" fill={col} fontSize="6" fontWeight="800" fontFamily="JetBrains Mono">{w.tag}</text>
      </g>
    ) : (
      <g key={w.id}>
        <rect x={x0 - 5.5} y={y0} width={11} height={lenPx} fill={pal.paper} stroke={col} strokeWidth={isLancet || isCapsule ? 1.45 : 1.2} />
        {isLancet && (
          <path d={`M ${x0 + 5.5},${y0} L ${x0 + 10.5},${y0 + 3} L ${x0 + 10.5},${y0 + lenPx - 3} L ${x0 + 5.5},${y0 + lenPx}`} fill="none" stroke={col} strokeWidth="1.2" />
        )}
        {isCapsule && (
          <>
            <line x1={x0 - 4} y1={y0 + lenPx * 0.35} x2={x0 + 4} y2={y0 + lenPx * 0.35} stroke={col} strokeWidth="0.9" />
            <line x1={x0 - 4} y1={y0 + lenPx * 0.65} x2={x0 + 4} y2={y0 + lenPx * 0.65} stroke={col} strokeWidth="0.9" />
          </>
        )}
        <line x1={x0 - 1.8} y1={y0} x2={x0 - 1.8} y2={y0 + lenPx} stroke={col} strokeWidth="1" />
        <line x1={x0 + 1.8} y1={y0} x2={x0 + 1.8} y2={y0 + lenPx} stroke={col} strokeWidth="1" />
        <text x={x0 + (isLancet ? 16 : -9.5)} y={y0 + lenPx * 0.5} textAnchor="middle" fill={col} fontSize="5.7" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${x0 + (isLancet ? 16 : -9.5)} ${y0 + lenPx * 0.5})`}>{w.tag}</text>
      </g>
    );
  };

  /** Architectural Built-In Robe (BIR) CAD Symbol: Recessed Cabinet + Hanger Rail + Diagonal Hangers */
  const renderRobe = (r: BimRobe) => {
    const x = px(r.x);
    const y = py(r.y);
    const w = r.w * S;
    const h = r.h * S;
    const isHoriz = w >= h;
    return (
      <g key={r.id}>
        <rect x={x} y={y} width={w} height={h} fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1.15" />
        {isHoriz ? (
          <>
            <line x1={x + 4} y1={y + h * 0.5} x2={x + w - 4} y2={y + h * 0.5} stroke={pal.birStroke} strokeWidth="0.85" strokeDasharray="4 2" />
            {Array.from({ length: Math.max(3, Math.floor(r.w)) }).map((_, i) => {
              const hx = x + 10 + i * ((w - 20) / Math.max(2, Math.floor(r.w) - 1));
              return <line key={i} x1={hx - 3} y1={y + 4} x2={hx + 3} y2={y + h - 4} stroke={pal.birStroke} strokeWidth="0.65" opacity="0.7" />;
            })}
            <text x={x + w / 2} y={y + h / 2 + 2.5} textAnchor="middle" fill={pal.birStroke} fontSize="6.2" fontWeight="800" fontFamily="JetBrains Mono">
              {r.label} ({fmtLen(r.w, unit, true)})
            </text>
          </>
        ) : (
          <>
            <line x1={x + w * 0.5} y1={y + 4} x2={x + w * 0.5} y2={y + h - 4} stroke={pal.birStroke} strokeWidth="0.85" strokeDasharray="4 2" />
            <text x={x + w / 2} y={y + h / 2} textAnchor="middle" fill={pal.birStroke} fontSize="6.2" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${x + w / 2} ${y + h / 2})`}>
              {r.label} ({fmtLen(r.h, unit, true)})
            </text>
          </>
        )}
      </g>
    );
  };

  /** Qibla-Verified Architectural Bed CAD Block (Headboard strictly NORTH -> Feet SOUTH!) */
  const renderBed = (b: BimBed) => {
    const bw = b.w * S;
    const bl = b.l * S;
    const cx = px(b.cx);
    const cy = py(b.cy);
    return (
      <g key={b.id} transform={`translate(${cx},${cy})`}>
        {/* Bed Frame & Nightstands */}
        <rect x={-bw / 2} y={-bl / 2} width={bw} height={bl} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.25" />
        <rect x={-bw / 2} y={-bl / 2} width={bw} height={8} fill={pal.doorInk} fillOpacity="0.45" stroke={pal.furnStroke} strokeWidth="0.9" />
        {/* Dual Pillows on NORTH end */}
        <rect x={-bw / 2 + 5} y={-bl / 2 + 11} width={bw / 2 - 8} height={14} rx="2.5" fill={pal.paper} stroke={pal.furnStroke} strokeWidth="0.9" />
        <rect x={3} y={-bl / 2 + 11} width={bw / 2 - 8} height={14} rx="2.5" fill={pal.paper} stroke={pal.furnStroke} strokeWidth="0.9" />
        {/* Folded Duvet Line */}
        <line x1={-bw / 2} y1={-bl / 2 + 31} x2={bw / 2} y2={-bl / 2 + 31} stroke={pal.furnStroke} strokeWidth="0.9" strokeDasharray="4 2" />
        <rect x={-bw / 2 - 15} y={-bl / 2 + 2} width={12} height={14} rx="1.5" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="0.85" />
        <rect x={bw / 2 + 3} y={-bl / 2 + 2} width={12} height={14} rx="1.5" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="0.85" />
        {/* Clean Architectural Bed Label */}
        <text x="0" y={bl / 2 - 14} textAnchor="middle" fill={pal.inkMid} fontSize="5.8" fontWeight="700" fontFamily="JetBrains Mono">
          {b.sizeLabel} BED
        </text>
      </g>
    );
  };

  /** Qibla-Verified 3-Zone Bathroom CAD Block (WC strictly N or S facing + Walk-In Shower + Vanity + PS) */
  const renderBath = (bt: BimBath) => {
    const [wcx, wcy] = bt.wcPos;
    const [vx, vy, vw, vh] = bt.vanityRect;
    const wxPx = px(wcx);
    const wyPx = py(wcy);
    const rot = bt.wcFacing === 'S' ? 0 : 180; // 0 = cistern on North, bowl points South; 180 = cistern South, bowl points North!
    return (
      <g key={bt.id}>
        {/* Walk-in Glass Shower w/ Diagonal Drainage Slope & Floor Drain */}
        {bt.showerRect && (
          <g>
            <rect x={px(bt.showerRect[0])} y={py(bt.showerRect[1])} width={bt.showerRect[2] * S} height={bt.showerRect[3] * S} fill={pal.poolBg} fillOpacity="0.45" stroke={pal.winInk} strokeWidth="1.2" />
            <line x1={px(bt.showerRect[0])} y1={py(bt.showerRect[1])} x2={px(bt.showerRect[0] + bt.showerRect[2])} y2={py(bt.showerRect[1] + bt.showerRect[3])} stroke={pal.winInk} strokeWidth="0.6" strokeDasharray="3 2" />
            <line x1={px(bt.showerRect[0] + bt.showerRect[2])} y1={py(bt.showerRect[1])} x2={px(bt.showerRect[0])} y2={py(bt.showerRect[1] + bt.showerRect[3])} stroke={pal.winInk} strokeWidth="0.6" strokeDasharray="3 2" />
            <circle cx={px(bt.showerRect[0] + bt.showerRect[2] * 0.5)} cy={py(bt.showerRect[1] + bt.showerRect[3] * 0.5)} r="3.2" fill={pal.paper} stroke={pal.winInk} strokeWidth="1" />
          </g>
        )}
        {/* Floating Vanity & Oval Ceramic Basin */}
        <rect x={px(vx)} y={py(vy)} width={vw * S} height={vh * S} rx="1.5" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.05" />
        <ellipse cx={px(vx + vw * 0.5)} cy={py(vy + vh * 0.5)} rx={Math.min(7, vw * S * 0.34)} ry={Math.min(10, vh * S * 0.34)} fill={pal.paper} stroke={pal.winInk} strokeWidth="0.95" />
        {/* Clean Architectural WC Symbol (Cistern + Elongated Bowl) */}
        <g transform={`translate(${wxPx},${wyPx}) rotate(${rot})`}>
          <rect x="-8" y="-11" width="16" height="7" rx="1.5" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1" />
          <ellipse cx="0" cy="4" rx="6.5" ry="9" fill={pal.paper} stroke={pal.furnStroke} strokeWidth="1.15" />
        </g>
        {/* Stacked Plumbing Shaft (PS) */}
        {bt.shaftPos && (
          <g>
            <rect x={px(bt.shaftPos[0]) - 6} y={py(bt.shaftPos[1]) - 6} width="12" height="12" fill={pal.paper} stroke={pal.septicStroke} strokeWidth="0.95" />
            <line x1={px(bt.shaftPos[0]) - 6} y1={py(bt.shaftPos[1]) - 6} x2={px(bt.shaftPos[0]) + 6} y2={py(bt.shaftPos[1]) + 6} stroke={pal.septicStroke} strokeWidth="0.7" />
            <text x={px(bt.shaftPos[0])} y={py(bt.shaftPos[1]) + 2} textAnchor="middle" fill={pal.septicStroke} fontSize="5.2" fontWeight="800" fontFamily="JetBrains Mono">PS</text>
          </g>
        )}
      </g>
    );
  };

  const plotPoly = `${px(0)},${py(0)} ${px(24.333)},${py(0)} ${px(24.333)},${py(55.667)} ${px(0)},${py(52.0)}`;
  const zoomWidth = zoom === 'fit' ? 'w-full max-w-[790px]' : zoom === '125' ? 'w-[960px]' : 'w-[1180px]';

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-12">
      {/* Main Professional AutoCAD Blueprint Column */}
      <div className="flex flex-col gap-3 lg:col-span-8">
        {/* Toolbar: Sheet Selector, Imperial/Metric, Zoom, White Paper & SVG Export */}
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
                <span className="mr-1 font-mono opacity-80">{s.code}</span>
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#090b10] p-0.5 font-mono text-[11px]">
              <button onClick={() => onToggleUnit('imperial')} className={`rounded-md px-2 py-1 font-bold ${unit === 'imperial' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'}`}>ft / sf</button>
              <button onClick={() => onToggleUnit('metric')} className={`rounded-md px-2 py-1 font-bold ${unit === 'metric' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'}`}>m / m²</button>
            </div>
            <div className="inline-flex rounded-lg border border-white/10 bg-[#090b10] p-0.5 font-mono text-[11px]">
              {(['fit', '125', '155'] as ZoomMode[]).map((z) => (
                <button key={z} onClick={() => setZoom(z)} className={`rounded-md px-2 py-1 font-bold ${zoom === z ? 'bg-amber-500 text-slate-950' : 'text-slate-400'}`}>
                  {z === 'fit' ? 'Fit' : `${z}%`}
                </button>
              ))}
            </div>
            <button onClick={() => setWhitePaper((w) => !w)} className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${whitePaper ? 'border-slate-300 bg-white text-slate-900' : 'border-white/15 bg-white/5 text-slate-200'}`}>
              <Printer className="h-3.5 w-3.5" /> {whitePaper ? 'White CAD' : 'Dark CAD'}
            </button>
            {isFloor && (
              <button onClick={() => setShowFurniture((f) => !f)} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold ${showFurniture ? 'bg-white/15 text-amber-200' : 'bg-white/5 text-slate-400'}`}>
                <Eye className="h-3.5 w-3.5" /> Furn
              </button>
            )}
            {sheet === 'gf' && (
              <>
                <button onClick={() => setShowMep((m) => !m)} className={`rounded-lg px-2 py-1.5 text-xs font-semibold ${showMep ? 'bg-sky-500/20 text-sky-300' : 'bg-white/5 text-slate-400'}`}>MEP</button>
                <button onClick={() => setShowSwept((s) => !s)} className={`rounded-lg px-2 py-1.5 text-xs font-semibold ${showSwept ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-400'}`}>RHD</button>
              </>
            )}
            <button onClick={downloadSvg} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25">
              <Download className="h-3.5 w-3.5" /> SVG
            </button>
          </div>
        </div>

        {/* High-Precision ARCH-D Architectural Drawing Sheet */}
        <div className={`overflow-auto rounded-2xl border p-3 shadow-2xl ${whitePaper ? 'border-slate-300 bg-white' : 'border-white/10 bg-[#0a0f18]'}`}>
          {isFloor && activeFloor ? (
            <svg ref={svgRef} viewBox="0 0 760 1120" className={`mx-auto ${zoomWidth}`}>
              <defs>
                {/* 45° Architectural Masonry Poché Wall Hatch */}
                <pattern id="wallPoche" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="6" height="6" fill={whitePaper ? '#e2e8f0' : '#1e293b'} />
                  <line x1="0" y1="0" x2="0" y2="6" stroke={pal.wallHatch} strokeWidth="1.6" />
                </pattern>
                {/* Subtle Engineering Drawing Grid */}
                <pattern id="cadDotGrid" width={S} height={S} patternUnits="userSpaceOnUse">
                  <path d={`M ${S} 0 L 0 0 0 ${S}`} fill="none" stroke={pal.gridLine} strokeWidth="0.25" opacity="0.25" />
                </pattern>
              </defs>

              {/* Paper Background + Outer Double Architectural Sheet Border */}
              <rect width="760" height="1120" fill={pal.paper} />
              <rect x="14" y="14" width="732" height="1092" fill="none" stroke={pal.ink} strokeWidth="2.2" />
              <rect x="20" y="20" width="720" height="1080" fill="none" stroke={pal.ink} strokeWidth="0.8" />
              <rect x={px(-2)} y={py(-9)} width={29 * S} height={68 * S} fill="url(#cadDotGrid)" />

              {/* 1. STRUCTURAL GRID LINES (Dash-Dot) + CIRCULAR ARCHITECTURAL GRID BUBBLES (1, 2, 3 & A, C, D, E) */}
              {[
                { id: '1', x: env.xW },
                { id: '2', x: env.xSp },
                { id: '3', x: env.xE },
              ].map((g) => (
                <g key={`gx-${g.id}`}>
                  <line x1={px(g.x)} y1={48} x2={px(g.x)} y2={py(56.5)} stroke={pal.gridLine} strokeWidth="0.7" strokeDasharray="10 3 2 3" opacity="0.65" />
                  <circle cx={px(g.x)} cy={38} r="11" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.2" />
                  <text x={px(g.x)} y={41.5} textAnchor="middle" fill={pal.ink} fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">{g.id}</text>
                </g>
              ))}
              {[
                { id: 'A', y: env.yA },
                { id: 'C', y: env.yC },
                { id: 'D', y: env.yD },
                { id: 'E', y: env.yE },
              ].map((g) => (
                <g key={`gy-${g.id}`}>
                  <line x1={52} y1={py(g.y)} x2={px(26.5)} y2={py(g.y)} stroke={pal.gridLine} strokeWidth="0.7" strokeDasharray="10 3 2 3" opacity="0.65" />
                  <circle cx={40} cy={py(g.y)} r="11" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.2" />
                  <text x={40} y={py(g.y) + 3.5} textAnchor="middle" fill={pal.ink} fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">{g.id}</text>
                </g>
              ))}

              {/* 2. 4-SIDED CONTINUOUS ARCHITECTURAL DIMENSION CHAINS (45° Ticks — Top, Left, Right!) */}
              {/* Top overall plot frontage + structural grid bays */}
              {renderHDim(64, 0, 24.333, `PLOT ${fmtLen(24.333, unit)}`)}
              {renderHDim(84, 0, env.xW)}
              {renderHDim(84, env.xW, env.xSp)}
              {renderHDim(84, env.xSp, env.xE)}
              {renderHDim(84, env.xE, 24.333)}
              {/* Left overall West boundary + bay chain */}
              {renderVDim(74, 0, 52.0, `WEST ${fmtLen(52.0, unit)}`)}
              {renderVDim(98, 0, env.yA)}
              {renderVDim(98, env.yA, env.yC)}
              {renderVDim(98, env.yC, env.yD)}
              {renderVDim(98, env.yD, env.yE)}
              {/* Right overall East boundary */}
              {renderVDim(px(27.2), 0, 55.667, `EAST ${fmtLen(55.667, unit)}`)}

              {/* 3. 8'-0" NORTH ACCESS LANE & TRAPEZOIDAL 3.01-DECIMAL PROPERTY BOUNDARY */}
              <rect x={px(-2.2)} y={py(-6.8)} width={28.8 * S} height={6.5 * S} fill={pal.roadFill} stroke={pal.gridLine} strokeDasharray="5 3" strokeWidth="0.9" />
              <text x={px(12.2)} y={py(-3.3)} textAnchor="middle" fill={pal.ink} fontSize="9.2" fontWeight="800" fontFamily="JetBrains Mono">
                {fmtLen(8.0, unit)} NORTH ACCESS LANE (BRANCHING EAST FROM 16&apos; CONNECTING WEST MAIN ROAD)
              </text>
              <polygon points={plotPoly} fill="none" stroke={pal.doorInk} strokeWidth="1.6" strokeDasharray="8 3 2 3" />

              {/* 4. PURPOSEFUL EXTERIOR-EXTENDING CURVED BALCONIES (ZERO 1F BALCONY BEHIND TV!) */}
              {activeFloor.balconies.map(renderBalc)}

              {/* 5. ROOM ZONE SHADING (Subtle architectural tones for wet areas, void & pool) */}
              {activeFloor.rooms.map((r) => {
                const fill =
                  r.kind === 'bath'
                    ? pal.wetBg
                    : r.kind === 'pool'
                    ? pal.poolBg
                    : r.kind === 'void'
                    ? pal.voidBg
                    : pal.roomBg;
                return (
                  <rect key={`bg-${r.id}`} x={px(r.x)} y={py(r.y)} width={r.w * S} height={r.h * S} fill={fill} />
                );
              })}

              {/* 2F Open-Ceiling Void Cross-Hatch (V1 23'-6" Atrium / V2 22'-6" Lounge / V3 Central 23'-0" Atrium + Sky-Bridge!) */}
              {(activeFloor.atriumVoid ?? activeFloor.chimneyVoid) && (() => {
                const v = (activeFloor.atriumVoid ?? activeFloor.chimneyVoid)!;
                return (
                  <g>
                    <rect
                      x={px(v.x0)}
                      y={py(v.y0)}
                      width={(v.x1 - v.x0) * S}
                      height={(v.y1 - v.y0) * S}
                      fill={pal.voidBg}
                      stroke={pal.winInk}
                      strokeWidth="1.4"
                      strokeDasharray="6 3"
                    />
                    <line x1={px(v.x0)} y1={py(v.y0)} x2={px(v.x1)} y2={py(v.y1)} stroke={pal.winInk} strokeWidth="0.7" strokeDasharray="5 4" opacity="0.65" />
                    <line x1={px(v.x1)} y1={py(v.y0)} x2={px(v.x0)} y2={py(v.y1)} stroke={pal.winInk} strokeWidth="0.7" strokeDasharray="5 4" opacity="0.65" />
                    {westStair ? (
                      /* V3 West Gallery Sky-Bridge Guardrail along WEST edge of Transverse 23'-0" Atrium */
                      <line x1={px(v.x0)} y1={py(v.y0)} x2={px(v.x0)} y2={py(v.y1)} stroke={pal.winInk} strokeWidth="3.2" />
                    ) : uStair ? (
                      <>
                        {/* V3 Frameless Glass Sky-Bridge Rail along WEST & South-Vestibule edges of Central Atrium */}
                        <line x1={px(v.x0)} y1={py(v.y0)} x2={px(v.x0)} y2={py(v.y1)} stroke={pal.winInk} strokeWidth="3.2" />
                        <line x1={px(v.x0)} y1={py(v.y1)} x2={px(Math.min(v.x1, env.xE - 6.8))} y2={py(v.y1)} stroke={pal.winInk} strokeWidth="3.2" />
                      </>
                    ) : (
                      <line x1={px(v.x0)} y1={py(v.y1)} x2={px(v.x1)} y2={py(v.y1)} stroke={pal.winInk} strokeWidth="3.2" />
                    )}
                  </g>
                );
              })()}

              {/* 6. OPEN-SIDE CARPORT PORTAL (GF: FRONT 3'-1" ARCH ONLY -> 38" UNOBSTRUCTED EAST RHD DRIVER DOOR!) */}
              {sheet === 'gf' && (
                <g>
                  {/* BOTH Grounded Front Portal Piers stop cleanly at y = 6'-2" -> ZERO continuous wall hampering EITHER car's doors! */}
                  <rect x={px(parking.archX0)} y={py(parking.archFrontY)} width={0.9 * S} height={parking.archPortalDepth * S} fill="url(#wallPoche)" stroke={pal.wallCut} strokeWidth="1.6" />
                  <rect x={px(parking.archX1 - 0.9)} y={py(parking.archFrontY)} width={0.9 * S} height={parking.archPortalDepth * S} fill="url(#wallPoche)" stroke={pal.wallCut} strokeWidth="1.6" />
                  <line x1={px(parking.archX0)} y1={py(parking.archFrontY)} x2={px(parking.archX1)} y2={py(parking.archFrontY)} stroke={pal.wallCut} strokeWidth="1.6" strokeDasharray="6 3" />
                  <line x1={px(parking.archX1)} y1={py(parking.archFrontY + parking.archPortalDepth)} x2={px(parking.archX1)} y2={py(env.yC)} stroke={pal.gridLine} strokeWidth="1.1" strokeDasharray="5 3" />
                  <text x={px((parking.archX0 + parking.archX1) * 0.5)} y={py(parking.archFrontY - 0.5)} textAnchor="middle" fill={pal.doorInk} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">
                    {isV3
                      ? "SLIM BRONZE-WOOD CANOPY (2'-8\" PIERS · 38\" EAST DRIVER + 65\" WEST OPEN!)"
                      : isV2
                      ? "OPEN-SIDE FLAT CANOPY (2'-6\" PIERS · 38\" EAST DRIVER + 65\" WEST OPEN!)"
                      : "OPEN-SIDE ARCH PORTAL (3'-1\" DEEP · 38\" EAST DRIVER + 65\" WEST OPEN!)"}
                  </text>
                  {/* RIGHT-SIDE (WEST) Open Stepping-Stone Granite Walkway */}
                  {Array.from({ length: 8 }).map((_, i) => (
                    <rect key={`st-${i}`} x={px(parking.walkwayX + 0.3)} y={py(1.8 + i * 2.45)} width={(parking.walkwayW - 0.6) * S} height={1.45 * S} rx="1.5" fill={pal.roadFill} stroke={pal.inkMid} strokeWidth="0.85" />
                  ))}
                  <text x={px(parking.walkwayX + parking.walkwayW * 0.5)} y={py(11.6)} textAnchor="middle" fill={pal.qiblaInk} fontSize="5.8" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${px(parking.walkwayX + parking.walkwayW * 0.5)} ${py(11.6)})`}>
                    RIGHT WALKWAY (WEST)
                  </text>
                </g>
              )}
              {!isV2 && !isV3 && sheet === 'f1' && <line x1={px(parking.archX0)} y1={py(parking.archFrontY)} x2={px(parking.archX1)} y2={py(parking.archFrontY)} stroke="#c2410c" strokeWidth="3.8" strokeDasharray="6 2" />}
              {!isV2 && !isV3 && sheet === 'f2' && <line x1={px((env.xW + env.xE) * 0.35)} y1={py(parking.archFrontY)} x2={px((env.xW + env.xE) * 0.58)} y2={py(parking.archFrontY)} stroke="#c2410c" strokeWidth="3.8" strokeDasharray="6 2" />}
              {!isV2 && !isV3 && sheet === 'roof' && <line x1={px(env.xW - 0.4)} y1={py(parking.archFrontY)} x2={px((env.xW + env.xE) * 0.5)} y2={py(parking.archFrontY)} stroke="#c2410c" strokeWidth="3.8" strokeDasharray="6 2" />}

              {/* 7. CUT EXTERIOR (10" HATCHED) & INTERIOR (5") WALLS + ACOUSTIC SLIDING GLASS DIVIDERS FROM BIM SSOT */}
              {activeFloor.walls.map(renderWall)}
              {activeFloor.glassDividers.map((div) => (
                <g key={div.id}>
                  <rect
                    x={px(div.x1)}
                    y={py(div.y1) - 3.5}
                    width={(div.x2 - div.x1) * S}
                    height={7}
                    fill={pal.poolBg}
                    stroke={pal.winInk}
                    strokeWidth="1.4"
                  />
                  <line x1={px(div.x1)} y1={py(div.y1)} x2={px(div.x2)} y2={py(div.y1)} stroke={pal.winInk} strokeWidth="1.2" strokeDasharray="7 3" />
                  <text x={px(div.x1 + 4.6)} y={py(div.y1) - 6.5} textAnchor="middle" fill={pal.winInk} fontSize="5.3" fontWeight="800" fontFamily="JetBrains Mono">
                    {div.label}
                  </text>
                </g>
              ))}

              {/* 8. BESPOKE PER-FLOOR ARCHITECTURAL STAIRCASE (V3 3'-6" WEST GALLERY STAIR vs V1/V2 EAST L-STAIR & RIBBON STAIR!) */}
              {westStair ? (
                <g>
                  {/* V3 WEST MAIN-ROAD 19-STEP FLOATING GALLERY STAIRCASE LANTERN */}
                  <rect
                    x={px(westStair.x0)}
                    y={py(westStair.y0)}
                    width={(westStair.x1 - westStair.x0) * S}
                    height={(westStair.y1 - westStair.y0) * S}
                    fill={sheet === 'roof' ? pal.voidBg : 'none'}
                    stroke={pal.stairInk}
                    strokeWidth="1.35"
                  />
                  {Array.from({ length: westStair.steps }).map((_, idx) => {
                    const ty = py(westStair.y0 + idx * ((westStair.y1 - westStair.y0) / westStair.steps));
                    const op = sheet === 'gf' && idx >= 10 ? 0.35 : sheet === 'roof' ? 0.55 : 1;
                    return (
                      <line
                        key={`wg-${idx}`}
                        x1={px(westStair.x0)}
                        y1={ty}
                        x2={px(westStair.x1)}
                        y2={ty}
                        stroke={pal.stairInk}
                        strokeWidth="1.05"
                        opacity={op}
                      />
                    );
                  })}
                  <line
                    x1={px((westStair.x0 + westStair.x1) * 0.5)}
                    y1={py(sheet === 'roof' ? westStair.y1 - 0.7 : westStair.y0 + 0.7)}
                    x2={px((westStair.x0 + westStair.x1) * 0.5)}
                    y2={py(sheet === 'roof' ? westStair.y0 + 0.9 : westStair.y1 - 0.9)}
                    stroke={pal.ink}
                    strokeWidth="1.3"
                  />
                  {sheet === 'roof' ? (
                    <polygon
                      points={`${px((westStair.x0 + westStair.x1) * 0.5)},${py(westStair.y0 + 0.35)} ${px((westStair.x0 + westStair.x1) * 0.5) - 3.2},${py(westStair.y0 + 1.25)} ${px((westStair.x0 + westStair.x1) * 0.5) + 3.2},${py(westStair.y0 + 1.25)}`}
                      fill={pal.ink}
                    />
                  ) : (
                    <polygon
                      points={`${px((westStair.x0 + westStair.x1) * 0.5)},${py(westStair.y1 - 0.35)} ${px((westStair.x0 + westStair.x1) * 0.5) - 3.2},${py(westStair.y1 - 1.25)} ${px((westStair.x0 + westStair.x1) * 0.5) + 3.2},${py(westStair.y1 - 1.25)}`}
                      fill={pal.ink}
                    />
                  )}
                  <text
                    x={px((westStair.x0 + westStair.x1) * 0.5)}
                    y={py((westStair.y0 + westStair.y1) * 0.5)}
                    textAnchor="middle"
                    fill={pal.stairInk}
                    fontSize="5.4"
                    fontWeight="800"
                    fontFamily="JetBrains Mono"
                    transform={`rotate(-90 ${px((westStair.x0 + westStair.x1) * 0.5)} ${py((westStair.y0 + westStair.y1) * 0.5)})`}
                  >
                    {sheet === 'roof' ? 'DN 19R (WEST GALLERY)' : 'UP 19R (WEST GALLERY)'}
                  </text>
                </g>
              ) : uStair ? (
                <g>
                  {/* V3 WEST MAIN-ROAD 20-STEP SWITCHBACK U-TURN STAIRCASE LANTERN */}
                  <rect
                    x={px(uStair.x0)}
                    y={py(uStair.y0)}
                    width={(uStair.x1 - uStair.x0) * S}
                    height={(uStair.y1 - uStair.y0) * S}
                    fill={sheet === 'roof' ? pal.voidBg : sheet === 'gf' ? 'none' : pal.roomBg}
                    stroke={pal.stairInk}
                    strokeWidth="1.35"
                  />
                  {/* Center Glass Spine Divider between Flight 1 (East) & Flight 2 (West) */}
                  <line x1={px(uStair.midX)} y1={py(uStair.y0)} x2={px(uStair.midX)} y2={py(uStair.landY0)} stroke={pal.stairInk} strokeWidth="1.6" />
                  {/* Panoramic West Half-Landing (180-deg Turn) */}
                  <rect
                    x={px(uStair.x0)}
                    y={py(uStair.landY0)}
                    width={(uStair.x1 - uStair.x0) * S}
                    height={(uStair.y1 - uStair.landY0) * S}
                    fill={sheet === 'gf' ? 'none' : pal.voidBg}
                    stroke={pal.stairInk}
                    strokeWidth="1.25"
                  />
                  {/* Flight 1 (East half: N -> S) & Flight 2 (West half: S -> N) Treads */}
                  {Array.from({ length: uStair.stepsPerFlight }).map((_, i) => {
                    const ty = py(uStair.y0 + i * ((uStair.landY0 - uStair.y0) / uStair.stepsPerFlight));
                    const op = sheet === 'gf' && i >= 4 ? 0.35 : sheet === 'roof' ? 0.58 : 1;
                    return (
                      <g key={`ust-${i}`}>
                        <line x1={px(uStair.midX)} y1={ty} x2={px(uStair.x1)} y2={ty} stroke={pal.stairInk} strokeWidth="1.0" opacity={op} />
                        <line x1={px(uStair.x0)} y1={ty} x2={px(uStair.midX)} y2={ty} stroke={pal.stairInk} strokeWidth="1.0" opacity={op} />
                      </g>
                    );
                  })}
                  {/* Architectural U-Turn Path Arrow (East N->S, Turn West, West S->N) */}
                  {(() => {
                    const f1Cx = px((uStair.midX + uStair.x1) * 0.5);
                    const f2Cx = px((uStair.x0 + uStair.midX) * 0.5);
                    const yTop = py(uStair.y0 + 0.55);
                    const yTurn = py((uStair.landY0 + uStair.y1) * 0.5);
                    return (
                      <g>
                        <polyline
                          points={`${f1Cx},${yTop} ${f1Cx},${yTurn} ${f2Cx},${yTurn} ${f2Cx},${yTop}`}
                          fill="none"
                          stroke={pal.ink}
                          strokeWidth="1.25"
                        />
                        {sheet === 'roof' ? (
                          <polygon points={`${f1Cx},${yTop - 3} ${f1Cx - 3},${yTop + 5} ${f1Cx + 3},${yTop + 5}`} fill={pal.ink} />
                        ) : (
                          <polygon points={`${f2Cx},${yTop - 3} ${f2Cx - 3},${yTop + 5} ${f2Cx + 3},${yTop + 5}`} fill={pal.ink} />
                        )}
                      </g>
                    );
                  })()}
                  <text
                    x={px((uStair.x0 + uStair.x1) * 0.5)}
                    y={py(uStair.y0 - 0.65)}
                    textAnchor="middle"
                    fill={pal.stairInk}
                    fontSize="5.4"
                    fontWeight="800"
                    fontFamily="JetBrains Mono"
                  >
                    {sheet === 'roof' ? 'DN 20R (U-STAIR)' : 'UP 20R (WEST U-STAIR)'}
                  </text>
                </g>
              ) : sheet === 'gf' ? (
                <g>
                  {/* GF Flight 1 (West -> East along solid North foyer wall, with 2 flared sculptural starter treads!) */}
                  <rect x={px(gfStair.f1X0)} y={py(gfStair.f1Y0)} width={(gfStair.f1X1 - gfStair.f1X0) * S} height={(gfStair.f1Y1 - gfStair.f1Y0) * S} fill={pal.roomBg} stroke={pal.stairInk} strokeWidth="1.25" />
                  {/* Flared starter treads stepping South into Reception Foyer */}
                  <rect x={px(gfStair.f1X0)} y={py(gfStair.f1Y1)} width={((gfStair.f1X1 - gfStair.f1X0) / gfStair.f1Steps) * S} height={1.15 * S} fill={pal.birFill} stroke={pal.stairInk} strokeWidth="1.1" />
                  <rect x={px(gfStair.f1X0 + (gfStair.f1X1 - gfStair.f1X0) / gfStair.f1Steps)} y={py(gfStair.f1Y1)} width={((gfStair.f1X1 - gfStair.f1X0) / gfStair.f1Steps) * S} height={0.55 * S} fill={pal.birFill} stroke={pal.stairInk} strokeWidth="1.1" />
                  {Array.from({ length: gfStair.f1Steps }).map((_, i) => {
                    const tx = px(gfStair.f1X0 + i * ((gfStair.f1X1 - gfStair.f1X0) / gfStair.f1Steps));
                    return <line key={`gf1-${i}`} x1={tx} y1={py(gfStair.f1Y0)} x2={tx} y2={py(gfStair.f1Y1)} stroke={pal.stairInk} strokeWidth="1.05" />;
                  })}
                  {/* NE Corner Quarter-Landing */}
                  <rect x={px(gfStair.f2X0)} y={py(gfStair.f1Y0)} width={(gfStair.f2X1 - gfStair.f2X0) * S} height={(gfStair.f1Y1 - gfStair.f1Y0) * S} fill={pal.voidBg} stroke={pal.stairInk} strokeWidth="1.35" />
                  <text x={px((gfStair.f2X0 + gfStair.f2X1) * 0.5)} y={py((gfStair.f1Y0 + gfStair.f1Y1) * 0.5) + 2} textAnchor="middle" fill={pal.stairInk} fontSize="5.4" fontWeight="800" fontFamily="JetBrains Mono">LANDING</text>
                  {/* GF Flight 2 (North -> South along East glass window — translucent over Under-Stair Laundry!) */}
                  <rect x={px(gfStair.f2X0)} y={py(gfStair.f2Y0)} width={(gfStair.f2X1 - gfStair.f2X0) * S} height={(gfStair.f2Y1 - gfStair.f2Y0) * S} fill="none" stroke={pal.stairInk} strokeWidth="1.25" />
                  {Array.from({ length: gfStair.f2Steps }).map((_, i) => {
                    const ty = py(gfStair.f2Y0 + i * ((gfStair.f2Y1 - gfStair.f2Y0) / gfStair.f2Steps));
                    return <line key={`gf2-${i}`} x1={px(gfStair.f2X0)} y1={ty} x2={px(gfStair.f2X1)} y2={ty} stroke={pal.stairInk} strokeWidth="1.0" opacity={i >= 2 ? 0.38 : 1} />;
                  })}
                  {/* Architectural UP Direction Path Arrow (W->E then Turn N->S) */}
                  <polyline
                    points={`${px(gfStair.f1X0 + 0.5)},${py((gfStair.f1Y0 + gfStair.f1Y1) * 0.5)} ${px((gfStair.f2X0 + gfStair.f2X1) * 0.5)},${py((gfStair.f1Y0 + gfStair.f1Y1) * 0.5)} ${px((gfStair.f2X0 + gfStair.f2X1) * 0.5)},${py(gfStair.f2Y1 - 0.8)}`}
                    fill="none"
                    stroke={pal.ink}
                    strokeWidth="1.25"
                  />
                  <polygon
                    points={`${px((gfStair.f2X0 + gfStair.f2X1) * 0.5)},${py(gfStair.f2Y1 - 0.25)} ${px((gfStair.f2X0 + gfStair.f2X1) * 0.5) - 3.2},${py(gfStair.f2Y1 - 1.1)} ${px((gfStair.f2X0 + gfStair.f2X1) * 0.5) + 3.2},${py(gfStair.f2Y1 - 1.1)}`}
                    fill={pal.ink}
                  />
                  <text x={px((gfStair.f1X0 + gfStair.f1X1) * 0.5)} y={py(gfStair.f1Y1 + 1.0)} textAnchor="middle" fill={pal.stairInk} fontSize="5.6" fontWeight="800" fontFamily="JetBrains Mono">
                    UP 19R (L-STAIR)
                  </text>
                </g>
              ) : (
                <g>
                  {/* UPPER FLOORS (1F/2F/3F): SOARING 3'-7" FLOATING EAST RIBBON STAIR (y = 17.8 -> 33.8 — 3'-9" CLEAR OF BATH DOORS!) */}
                  <rect
                    x={px(upperStair.x0)}
                    y={py(sheet === 'roof' ? env.yC : upperStair.y0)}
                    width={(upperStair.x1 - upperStair.x0) * S}
                    height={(upperStair.y1 - (sheet === 'roof' ? env.yC : upperStair.y0)) * S}
                    fill={sheet === 'roof' ? pal.voidBg : 'none'}
                    stroke={pal.stairInk}
                    strokeWidth="1.25"
                  />
                  {Array.from({ length: sheet === 'roof' ? 14 : upperStair.steps }).map((_, idx) => {
                    const yStart = sheet === 'roof' ? env.yC : upperStair.y0;
                    const count = sheet === 'roof' ? 14 : upperStair.steps;
                    const ty = py(yStart + idx * ((upperStair.y1 - yStart) / count));
                    return <line key={`up-${idx}`} x1={px(upperStair.x0)} y1={ty} x2={px(upperStair.x1)} y2={ty} stroke={pal.stairInk} strokeWidth="1.05" opacity={sheet === 'roof' ? 0.55 : 1} />;
                  })}
                  <line
                    x1={px((upperStair.x0 + upperStair.x1) * 0.5)}
                    y1={py(sheet === 'roof' ? upperStair.y1 - 0.8 : upperStair.y0 + 0.8)}
                    x2={px((upperStair.x0 + upperStair.x1) * 0.5)}
                    y2={py(sheet === 'roof' ? env.yC + 1.0 : upperStair.y1 - 1.0)}
                    stroke={pal.ink}
                    strokeWidth="1.3"
                  />
                  {sheet === 'roof' ? (
                    <polygon
                      points={`${px((upperStair.x0 + upperStair.x1) * 0.5)},${py(env.yC + 0.45)} ${px((upperStair.x0 + upperStair.x1) * 0.5) - 3.2},${py(env.yC + 1.3)} ${px((upperStair.x0 + upperStair.x1) * 0.5) + 3.2},${py(env.yC + 1.3)}`}
                      fill={pal.ink}
                    />
                  ) : (
                    <polygon
                      points={`${px((upperStair.x0 + upperStair.x1) * 0.5)},${py(upperStair.y1 - 0.35)} ${px((upperStair.x0 + upperStair.x1) * 0.5) - 3.2},${py(upperStair.y1 - 1.25)} ${px((upperStair.x0 + upperStair.x1) * 0.5) + 3.2},${py(upperStair.y1 - 1.25)}`}
                      fill={pal.ink}
                    />
                  )}
                  <text
                    x={px((upperStair.x0 + upperStair.x1) * 0.5)}
                    y={py(sheet === 'roof' ? (env.yC + upperStair.y1) * 0.5 : (upperStair.y0 + upperStair.y1) * 0.5)}
                    textAnchor="middle"
                    fill={pal.stairInk}
                    fontSize="5.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono"
                    transform={`rotate(-90 ${px((upperStair.x0 + upperStair.x1) * 0.5)} ${py(sheet === 'roof' ? (env.yC + upperStair.y1) * 0.5 : (upperStair.y0 + upperStair.y1) * 0.5)})`}
                  >
                    {sheet === 'roof' ? 'DN 19R (GLASS RAIL)' : sheet === 'f1' ? 'UP 19R (CANTILEVER)' : 'UP 19R (BRONZE HARP)'}
                  </text>
                </g>
              )}

              {/* 9. DOORS & WINDOWS WITH ARCHITECTURAL TAGS */}
              {activeFloor.windows.map(renderWindow)}
              {activeFloor.doors.map(renderDoor)}

              {/* 10. BUILT-IN ROBES (BIR), QIBLA-VERIFIED BEDS (FEET SOUTH), N/S BATHS & ROOM FURNITURE */}
              {showFurniture && (
                <g>
                  {activeFloor.robes.map(renderRobe)}
                  {activeFloor.beds.map(renderBed)}
                  {activeFloor.baths.map(renderBath)}

                  {/* GF SMART UNDER-STAIR LAUNDRY NICHE (6'-9" -> 10'-10" Standing Headroom beneath South Stairs!) */}
                  {sheet === 'gf' && activeFloor.underStairLaundry && (() => {
                    const ln = activeFloor.underStairLaundry;
                    return (
                      <g>
                        <rect x={px(ln.x)} y={py(ln.y)} width={ln.w * S} height={ln.h * S} fill={pal.wetBg} fillOpacity="0.88" stroke={pal.winInk} strokeWidth="1.2" strokeDasharray="4 2" />
                        <rect x={px(ln.washerPos[0] - 1.0)} y={py(ln.washerPos[1] - 1.0)} width={2.0 * S} height={2.0 * S} rx="2" fill={pal.paper} stroke={pal.furnStroke} strokeWidth="1.05" />
                        <circle cx={px(ln.washerPos[0])} cy={py(ln.washerPos[1])} r="7.5" fill="none" stroke={pal.winInk} strokeWidth="0.95" />
                        <text x={px(ln.washerPos[0])} y={py(ln.washerPos[1]) + 2} textAnchor="middle" fill={pal.ink} fontSize="5.8" fontWeight="800" fontFamily="JetBrains Mono">W</text>
                        <rect x={px(ln.dryerPos[0] - 1.0)} y={py(ln.dryerPos[1] - 1.0)} width={2.0 * S} height={2.0 * S} rx="2" fill={pal.paper} stroke={pal.furnStroke} strokeWidth="1.05" />
                        <circle cx={px(ln.dryerPos[0])} cy={py(ln.dryerPos[1])} r="7.5" fill="none" stroke={pal.doorInk} strokeWidth="0.95" />
                        <text x={px(ln.dryerPos[0])} y={py(ln.dryerPos[1]) + 2} textAnchor="middle" fill={pal.ink} fontSize="5.8" fontWeight="800" fontFamily="JetBrains Mono">D</text>
                        <rect x={px(ln.tubRect[0])} y={py(ln.tubRect[1])} width={ln.tubRect[2] * S} height={ln.tubRect[3] * S} fill={pal.paper} stroke={pal.winInk} strokeWidth="0.95" />
                        <text
                          x={westStair ? px(westStair.x1 + 0.85) : uStair ? px(uStair.x1 + 1.0) : px(gfStair.f2X0 - 1.7)}
                          y={py(ln.y + ln.h * 0.5)}
                          textAnchor={westStair || uStair ? 'start' : 'end'}
                          fill={pal.winInk}
                          fontSize="5.6"
                          fontWeight="800"
                          fontFamily="JetBrains Mono"
                        >
                          UNDER-STAIR LAUNDRY
                        </text>
                        <text
                          x={westStair ? px(westStair.x1 + 0.85) : uStair ? px(uStair.x1 + 1.0) : px(gfStair.f2X0 - 1.7)}
                          y={py(ln.y + ln.h * 0.5) + 8}
                          textAnchor={westStair || uStair ? 'start' : 'end'}
                          fill={pal.inkMute}
                          fontSize="5.0"
                          fontFamily="JetBrains Mono"
                        >
                          ({ln.clearHeadroomFt})
                        </text>
                      </g>
                    );
                  })()}

                  {/* 1F Grand 12' TV/Prayer Lounge + FULL ARCHITECTURAL OPEN CHEF'S KITCHEN & 6-SEAT DINING (1:1 BIM!) */}
                  {sheet === 'f1' && activeFloor.kitchen && (() => {
                    const k = activeFloor.kitchen;
                    const [rx, ry, rw, rh] = k.rearCounter;
                    const [retX, retY, retW, retH] = k.returnCounter;
                    const [fx, fy, fw, fh] = k.fridgeRect;
                    const [hx, hy, hw, hh] = k.hobRect;
                    const [sx, sy, sw, sh] = k.sinkRect;
                    const [ix, iy, iw, ih] = k.islandRect;
                    const [dx, dy, dw, dh] = k.diningTable;
                    return (
                      <g>
                        {/* 75" TV Media Console + L-Sectional Sofa + Oval Table (V3 East-TV Zero Glare vs V1/V2 West-TV!) */}
                        {isEastTv ? (
                          <g>
                            <rect x={px(env.xE - 1.85)} y={py(env.yA + 2.9)} width={1.35 * S} height={9.4 * S} fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1" />
                            <rect x={px(env.xW + 1.75)} y={py(env.yA + 2.5)} width={2.9 * S} height={8.6 * S} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.15" />
                            <rect x={px(env.xW + 1.75)} y={py(env.yA + 8.4)} width={8.0 * S} height={2.8 * S} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.15" />
                            <ellipse cx={px((env.xW + env.xE) * 0.5 - 0.8)} cy={py(env.yA + 6.6)} rx={1.7 * S} ry={2.6 * S} fill={pal.paper} stroke={pal.furnStroke} strokeWidth="1.05" />
                          </g>
                        ) : (
                          <g>
                            <rect x={px(env.xW + 0.5)} y={py(env.yA + 3.2)} width={1.35 * S} height={9.6 * S} fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1" />
                            <rect x={px(env.xStW - 4.85)} y={py(env.yA + 2.6)} width={2.9 * S} height={8.8 * S} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.15" />
                            <rect x={px(env.xStW - 10.2)} y={py(env.yA + 8.6)} width={8.2 * S} height={2.8 * S} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.15" />
                            <ellipse cx={px(env.xW + 7.8)} cy={py(env.yA + 6.6)} rx={1.8 * S} ry={2.8 * S} fill={pal.paper} stroke={pal.furnStroke} strokeWidth="1.05" />
                          </g>
                        )}
                        {/* Dashed Ceiling Opening Line showing V1 Atrium OR V2 35' Solar Chimney Above! */}
                        {(() => {
                          const v = bim.floors.f2.atriumVoid ?? bim.floors.f2.chimneyVoid;
                          if (!v) return null;
                          return (
                            <rect
                              x={px(v.x0)}
                              y={py(v.y0)}
                              width={(v.x1 - v.x0) * S}
                              height={(v.y1 - v.y0) * S}
                              fill="none"
                              stroke={pal.winInk}
                              strokeWidth="1.1"
                              strokeDasharray="5 3"
                            />
                          );
                        })()}

                        {/* L-Shaped Chef's Kitchen Countertop Run (Rear West + South Oven/Pantry Return) */}
                        <rect x={px(rx)} y={py(ry)} width={rw * S} height={rh * S} fill={pal.furnFill} stroke={pal.inkMid} strokeWidth="1.2" />
                        <rect x={px(retX)} y={py(retY)} width={retW * S} height={retH * S} fill={pal.furnFill} stroke={pal.inkMid} strokeWidth="1.2" />
                        {/* Double-Door Refrigerator (REF) */}
                        <rect x={px(fx)} y={py(fy)} width={fw * S} height={fh * S} fill={pal.roadFill} stroke={pal.ink} strokeWidth="1.3" />
                        <line x1={px(fx)} y1={py(fy)} x2={px(fx + fw)} y2={py(fy + fh)} stroke={pal.gridLine} strokeWidth="0.6" />
                        <line x1={px(fx + fw)} y1={py(fy)} x2={px(fx)} y2={py(fy + fh)} stroke={pal.gridLine} strokeWidth="0.6" />
                        <text x={px(fx + fw / 2)} y={py(fy + fh / 2) + 2.5} textAnchor="middle" fill={pal.ink} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">REF</text>
                        {/* 4-Burner Gas/Induction Cooktop (HOB) */}
                        <rect x={px(hx)} y={py(hy)} width={hw * S} height={hh * S} rx="1.5" fill={pal.paper} stroke={pal.ink} strokeWidth="1.1" />
                        {[
                          [hx + hw * 0.3, hy + hh * 0.28, 3.8],
                          [hx + hw * 0.72, hy + hh * 0.28, 3.2],
                          [hx + hw * 0.3, hy + hh * 0.72, 3.2],
                          [hx + hw * 0.72, hy + hh * 0.72, 4.2],
                        ].map(([bx, by, br], idx) => (
                          <circle key={idx} cx={px(bx)} cy={py(by)} r={br} fill="none" stroke={pal.doorInk} strokeWidth="1.15" />
                        ))}
                        {/* Double-Bowl Stainless Kitchen Sink (SINK) */}
                        <rect x={px(sx)} y={py(sy)} width={sw * S} height={sh * S} rx="1.5" fill={pal.wetBg} stroke={pal.winInk} strokeWidth="1.1" />
                        <rect x={px(sx + 0.2)} y={py(sy + 0.2)} width={(sw - 0.4) * S} height={(sh * 0.44) * S} rx="1.5" fill={pal.paper} stroke={pal.winInk} strokeWidth="0.85" />
                        <rect x={px(sx + 0.2)} y={py(sy + sh * 0.52)} width={(sw - 0.4) * S} height={(sh * 0.42) * S} rx="1.5" fill={pal.paper} stroke={pal.winInk} strokeWidth="0.85" />
                        <circle cx={px(sx + sw * 0.5)} cy={py(sy + sh * 0.24)} r="1.6" fill={pal.winInk} />
                        <circle cx={px(sx + sw * 0.5)} cy={py(sy + sh * 0.73)} r="1.6" fill={pal.winInk} />
                        {/* Built-In Oven / Pantry Tower on South Return */}
                        {(() => {
                          const isEastKit = rx > (env.xW + env.xE) * 0.5;
                          const oxOven = isEastKit ? retX + 0.15 : retX + retW - 2.6;
                          const owOven = isEastKit ? 1.8 : 2.4;
                          return (
                            <g>
                              <rect x={px(oxOven)} y={py(retY + 0.2)} width={owOven * S} height={(retH - 0.4) * S} fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1" />
                              <text x={px(oxOven + owOven * 0.5)} y={py(retY + retH / 2) + 2} textAnchor="middle" fill={pal.birStroke} fontSize="5.4" fontWeight="800" fontFamily="JetBrains Mono">OVEN</text>
                            </g>
                          );
                        })()}

                        {/* Quartz / Fluted-Oak Breakfast Island + Sleek Barstools */}
                        <rect x={px(ix)} y={py(iy)} width={iw * S} height={ih * S} rx="2" fill={pal.paper} stroke={pal.ink} strokeWidth="1.45" />
                        <text x={px(ix + iw / 2)} y={py(iy + ih / 2)} textAnchor="middle" fill={pal.inkMid} fontSize={ih < 5.5 ? 5.2 : 6.2} fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${px(ix + iw / 2)} ${py(iy + ih / 2)})`}>
                          {ih < 5.5 ? 'OAK ISLAND' : 'WATERFALL ISLAND'}
                        </text>
                        {k.stools.map(([stx, sty], idx) => (
                          <circle key={`stool-${idx}`} cx={px(stx)} cy={py(sty)} r="5.5" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.05" />
                        ))}

                        {/* 6-Seat Formal Family Dining Table + 6 Architectural Dining Chairs */}
                        <rect x={px(dx)} y={py(dy)} width={dw * S} height={dh * S} rx="2.5" fill={pal.furnFill} stroke={pal.inkMid} strokeWidth="1.25" />
                        <text
                          x={px(dx + dw / 2)}
                          y={py(dy + dh / 2) + (dw > dh ? 2.2 : 0)}
                          textAnchor="middle"
                          fill={pal.inkMid}
                          fontSize={dw > dh ? 5.6 : 6.2}
                          fontWeight="800"
                          fontFamily="JetBrains Mono"
                          transform={dw > dh ? undefined : `rotate(-90 ${px(dx + dw / 2)} ${py(dy + dh / 2)})`}
                        >
                          6-SEAT DINING
                        </text>
                        {k.diningChairs.map(([chx, chy], idx) => (
                          <rect key={`ch-${idx}`} x={px(chx) - 5} y={py(chy) - 5.5} width="10" height="11" rx="2" fill={pal.paper} stroke={pal.furnStroke} strokeWidth="0.95" />
                        ))}

                        {/* 1F Under-Stair Sculpted Teak Display Plinth */}
                        {activeFloor.underStairBench && (
                          <g>
                            <rect
                              x={px(activeFloor.underStairBench.x)}
                              y={py(activeFloor.underStairBench.y)}
                              width={activeFloor.underStairBench.w * S}
                              height={activeFloor.underStairBench.h * S}
                              fill={pal.birFill}
                              fillOpacity="0.6"
                              stroke={pal.birStroke}
                              strokeWidth="0.9"
                              strokeDasharray="3 2"
                            />
                          </g>
                        )}
                      </g>
                    );
                  })()}

                  {/* 2F Built-In Architectural Study / Dressing Nook */}
                  {sheet === 'f2' && activeFloor.studyNook && (() => {
                    const sn = activeFloor.studyNook;
                    const isEastSide = sn.x > env.xSp;
                    return (
                      <g>
                        <rect x={px(sn.x)} y={py(sn.y)} width={sn.w * S} height={sn.h * S} rx="2" fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1.2" />
                        <line x1={px(isEastSide ? sn.x + sn.w - 0.35 : sn.x + 0.35)} y1={py(sn.y + 0.3)} x2={px(isEastSide ? sn.x + sn.w - 0.35 : sn.x + 0.35)} y2={py(sn.y + sn.h - 0.3)} stroke={pal.birStroke} strokeWidth="0.7" strokeDasharray="3 2" />
                        <circle cx={px(isEastSide ? sn.x - 0.8 : sn.x + sn.w + 0.75)} cy={py(sn.y + sn.h * 0.5)} r="6.0" fill={pal.paper} stroke={pal.furnStroke} strokeWidth="1.05" />
                        <text x={px(sn.x + sn.w * 0.5)} y={py(sn.y + sn.h * 0.5)} textAnchor="middle" fill={pal.birStroke} fontSize="5.0" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${px(sn.x + sn.w * 0.5)} ${py(sn.y + sn.h * 0.5)})`}>
                          {sn.label}
                        </text>
                      </g>
                    );
                  })()}

                  {/* 3F Sky Pool Lounge Bar + Sofa + Rooftop Infinity Pool Water Lines & Resort Sun Loungers */}
                  {sheet === 'roof' && (() => {
                    const pX = poolPos ? poolPos.x : env.xW + 1.2;
                    const pY = poolPos ? poolPos.y : env.yD + 1.6;
                    const pW = state.geometry.pool_ft.w;
                    const pL = state.geometry.pool_ft.l;
                    const isNS = pL > pW;
                    return (
                      <g>
                        {westStair || uStair ? (
                          <>
                            <rect x={px(env.xE - 2.95)} y={py(env.yC + 3.4)} width={2.1 * S} height={6.8 * S} fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1.1" />
                            <rect x={px(env.xSp + 1.0)} y={py(env.yC + 2.8)} width={6.4 * S} height={2.8 * S} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.1" />
                          </>
                        ) : (
                          <>
                            <rect x={px(env.xW + 0.8)} y={py(env.yC + 1.8)} width={2.2 * S} height={7.2 * S} fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1.1" />
                            <rect x={px(env.xW + 5.8)} y={py(env.yC + 2.4)} width={6.8 * S} height={2.8 * S} rx="3" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.1" />
                          </>
                        )}
                        <rect x={px(pX)} y={py(pY)} width={pW * S} height={pL * S} fill={pal.poolBg} stroke={pal.winInk} strokeWidth="2.0" />
                        {isNS
                          ? Array.from({ length: 4 }).map((_, i) => (
                              <line key={i} x1={px(pX + 1.1 + i * 1.35)} y1={py(pY + 0.8)} x2={px(pX + 1.1 + i * 1.35)} y2={py(pY + pL - 0.8)} stroke={pal.winInk} strokeWidth="0.9" strokeDasharray="9 5" opacity="0.7" />
                            ))
                          : Array.from({ length: 4 }).map((_, i) => (
                              <line key={i} x1={px(pX + 0.6)} y1={py(pY + 1.2 + i * 1.7)} x2={px(pX + pW - 0.6)} y2={py(pY + 1.2 + i * 1.7)} stroke={pal.winInk} strokeWidth="0.9" strokeDasharray="9 5" opacity="0.7" />
                            ))}
                        {/* V3 Flush-Step East Pool Entry Steps + 170 sf East-South Resort Sun-Lounger & BBQ Deck */}
                        {poolPos && (
                          <g>
                            {/* 2 External Teak Resort Step-Up Treads + 2 Submerged Pool Entry Steps along East Sun-Deck Edge */}
                            {[0, 1].map((st) => (
                              <rect
                                key={`pstep-ext-${st}`}
                                x={px(pX + pW + 0.95 + st * 1.0)}
                                y={py(pY + 1.0)}
                                width={1.0 * S}
                                height={(pL - 2.0) * S}
                                fill={pal.birFill}
                                stroke={pal.birStroke}
                                strokeWidth="0.9"
                              />
                            ))}
                            {[0, 1].map((st) => (
                              <line
                                key={`pstep-cad-${st}`}
                                x1={px(pX + pW - 0.9 - st * 0.9)}
                                y1={py(pY + 1.2)}
                                x2={px(pX + pW - 0.9 - st * 0.9)}
                                y2={py(pY + pL - 1.2)}
                                stroke={pal.winInk}
                                strokeWidth="0.95"
                              />
                            ))}
                            {[0, 1].map((li) => {
                              const lx = env.xSp + 4.0 + li * 3.35;
                              const ly = env.yD + 3.3;
                              return (
                                <g key={`cad-lng-${li}`}>
                                  <rect x={px(lx)} y={py(ly)} width={2.3 * S} height={6.2 * S} rx="2" fill={pal.furnFill} stroke={pal.furnStroke} strokeWidth="1.05" />
                                  <line x1={px(lx)} y1={py(ly + 1.8)} x2={px(lx + 2.3)} y2={py(ly + 1.8)} stroke={pal.furnStroke} strokeWidth="0.85" />
                                </g>
                              );
                            })}
                            <rect x={px(env.xE - 2.15)} y={py(env.yD + 9.0)} width={1.9 * S} height={4.8 * S} fill={pal.birFill} stroke={pal.birStroke} strokeWidth="1.05" />
                            <text x={px(env.xE - 1.2)} y={py(env.yD + 11.4)} textAnchor="middle" fill={pal.birStroke} fontSize="5.2" fontWeight="800" fontFamily="JetBrains Mono" transform={`rotate(-90 ${px(env.xE - 1.2)} ${py(env.yD + 11.4)})`}>
                              BBQ BAR
                            </text>
                            <text x={px(env.xSp + 6.6)} y={py(env.yD + 11.6)} textAnchor="middle" fill={pal.inkMid} fontSize="6.0" fontWeight="800" fontFamily="JetBrains Mono">
                              EAST SUN-LOUNGER DECK
                            </text>
                            <text x={px(env.xSp + 6.6)} y={py(env.yD + 12.5)} textAnchor="middle" fill={pal.doorInk} fontSize="5.4" fontWeight="700" fontFamily="JetBrains Mono">
                              ({fmtArea(170, unit)} · TEAK STEPS)
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })()}
                </g>
              )}

              {/* 11. GF SUB-PLINTH MEP CHAMBERS + BOTH RHD VEHICLES & EXPLICIT 3-ZONE DOOR CLEARANCES */}
              {sheet === 'gf' && showMep && mep && (
                <g>
                  <rect x={px(mep.septic_tank.x)} y={py(mep.septic_tank.y)} width={mep.septic_tank.w * S} height={mep.septic_tank.h * S} rx="2" fill={pal.septicFill} fillOpacity="0.55" stroke={pal.septicStroke} strokeWidth="1.5" strokeDasharray="5 2" />
                  <circle cx={px(mep.soak_pit.cx)} cy={py(mep.soak_pit.cy)} r={mep.soak_pit.r * S} fill={pal.septicFill} fillOpacity="0.6" stroke={pal.septicStroke} strokeWidth="1.5" strokeDasharray="3 2" />
                  <text x={px(mep.soak_pit.cx)} y={py(mep.soak_pit.cy) + 2} textAnchor="middle" fill={pal.septicStroke} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">SOAK 5&apos;Ø</text>
                  <rect x={px(mep.ugr.x)} y={py(mep.ugr.y)} width={mep.ugr.w * S} height={mep.ugr.h * S} rx="2" fill={pal.ugrFill} fillOpacity="0.58" stroke={pal.ugrStroke} strokeWidth="1.5" strokeDasharray="5 2" />
                  <text x={px(mep.ugr.x + mep.ugr.w / 2)} y={py(mep.ugr.y + mep.ugr.h / 2)} textAnchor="middle" fill={pal.ugrStroke} fontSize="6.5" fontWeight="800" fontFamily="JetBrains Mono">UGR 10,160L</text>
                </g>
              )}

              {sheet === 'gf' && (
                <g>
                  {/* Right-Side (West) Wicket Gate + 8-Leaf Narrow Accordion Drive Gate (0.0" arch/neighbor clash!) */}
                  <line x1={px(0.8)} y1={py(0.45)} x2={px(4.3)} y2={py(0.45)} stroke={pal.qiblaInk} strokeWidth="3.5" />
                  <line x1={px(4.9)} y1={py(0.45)} x2={px(23.5)} y2={py(0.45)} stroke={pal.doorInk} strokeWidth="3.5" />
                  {/* RHD Vehicles synced 1:1 to BIM Parking Plan */}
                  <rect x={px(parking.corollaCross.x)} y={py(parking.corollaCross.y)} width={parking.corollaCross.w * S} height={parking.corollaCross.l * S} rx="9" fill={pal.roadFill} fillOpacity="0.88" stroke={pal.inkMid} strokeWidth="1.6" />
                  <text x={px(parking.corollaCross.x + parking.corollaCross.w / 2)} y={py(parking.corollaCross.y + parking.corollaCross.l / 2)} textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">COROLLA CROSS</text>
                  <rect x={px(parking.familySedan.x)} y={py(parking.familySedan.y)} width={parking.familySedan.w * S} height={parking.familySedan.l * S} rx="9" fill={pal.poolBg} fillOpacity="0.72" stroke={pal.winInk} strokeWidth="1.6" />
                  <text x={px(parking.familySedan.x + parking.familySedan.w / 2)} y={py(parking.familySedan.y + parking.familySedan.l / 2)} textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">FAMILY SEDAN</text>

                  {isV3 && (
                    <g>
                      <rect x={px(env.xW + 0.45)} y={py(env.yC - 2.95)} width={(env.coreW - 0.9) * S} height={2.55 * S} fill={pal.balcBg} fillOpacity="0.6" stroke={pal.qiblaInk} strokeWidth="0.95" strokeDasharray="4 2" />
                      <text x={px((env.xW + env.xE) * 0.5)} y={py(env.yC - 1.5)} textAnchor="middle" fill={pal.qiblaInk} fontSize="5.6" fontWeight="800" fontFamily="JetBrains Mono">
                        3&apos;-0&quot; COVERED ENTRY VERANDA (WEST WALKWAY → D4 FOYER)
                      </text>
                    </g>
                  )}

                  {showSwept && (
                    <g>
                      <rect x={px(parking.walkwayX + 0.2)} y={py(parking.corollaCross.y + 8.5)} width="56" height="14" rx="2.5" fill="#065f46" />
                      <text x={px(parking.walkwayX + 0.2) + 28} y={py(parking.corollaCross.y + 8.5) + 9.5} textAnchor="middle" fill="#fff" fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">OPEN {fmtGapIn(parking.westOpenGapIn, unit)}</text>
                      <rect x={px((parking.corollaCross.x + parking.corollaCross.w + parking.familySedan.x) / 2) - 18} y={py(parking.corollaCross.y + 6.0)} width="36" height="14" rx="2.5" fill="#065f46" />
                      <text x={px((parking.corollaCross.x + parking.corollaCross.w + parking.familySedan.x) / 2)} y={py(parking.corollaCross.y + 7.0)} textAnchor="middle" fill="#fff" fontSize="6.8" fontWeight="800" fontFamily="JetBrains Mono">{fmtGapIn(parking.centerGapIn, unit)}</text>
                      <rect x={px(parking.familySedan.x + parking.familySedan.w + 0.1)} y={py(parking.familySedan.y + 8.5)} width="34" height="13" rx="2.5" fill="#065f46" />
                      <text x={px(parking.familySedan.x + parking.familySedan.w + 0.1) + 17} y={py(parking.familySedan.y + 8.5) + 9} textAnchor="middle" fill="#fff" fontSize="6.6" fontWeight="800" fontFamily="JetBrains Mono">{fmtGapIn(parking.eastWallGapIn, unit)}</text>
                    </g>
                  )}
                </g>
              )}

              {/* 12. ARCHITECTURAL ROOM NAMES & EXACT CLEAR DIMENSIONS */}
              {activeFloor.rooms.map((r) => {
                const cx =
                  r.id === 'r-f2-b3' || (isV3 && r.id === 'r-rf-b6')
                    ? px(r.x + (r.w - 2.25) * 0.5)
                    : isV3 && (r.id === 'r-gf-b1' || r.id === 'r-f1-b2' || r.id === 'r-f2-b4' || r.id === 'r-f2-b5')
                    ? px(r.x + 2.35 + (r.w - 2.35) * 0.5)
                    : r.id === 'r-f2-bt3'
                    ? px(isV3 ? r.x + r.w * 0.5 : r.x + r.w * 0.56)
                    : r.id === 'r-gf-foy'
                    ? px(isV3 ? r.x + r.w * 0.56 : r.x + r.w * 0.38)
                    : r.id === 'r-f1-kit'
                    ? px(isV3 ? env.xSp + 2.3 : r.x + r.w * 0.54)
                    : isV3 && r.id === 'r-rf-lng'
                    ? px(env.xSp + 4.2)
                    : px(r.x + r.w / 2);
                const cy =
                  r.id === 'r-f2-b3'
                    ? py(r.y + (isV3 ? 11.2 : 11.4))
                    : isV3 && r.id === 'r-rf-b6'
                    ? py(r.y + 11.8)
                    : r.id === 'r-f2-b4'
                    ? py(isV3 ? r.y + r.h - 2.0 : r.y + r.h - 3.6)
                    : r.id === 'r-rf-b6'
                    ? py(r.y + r.h - 4.2)
                    : r.kind === 'bedroom'
                    ? py(r.y + r.h - 2.1)
                    : r.id === 'r-gf-bt1' || r.id === 'r-f1-bt2' || r.id === 'r-f2-bt4'
                    ? py(r.y + r.h * 0.52)
                    : isV3 && (r.id === 'r-f2-bt3' || r.id === 'r-rf-bt5')
                    ? py(r.y + 6.0)
                    : isV3 && r.id === 'r-rf-bt6'
                    ? py(r.y + 3.05)
                    : r.id === 'r-gf-foy'
                    ? py(isV3 ? r.y + 4.4 : r.y + 6.4)
                    : r.id === 'r-f1-kit'
                    ? py(isV3 ? r.y + r.h - 1.15 : r.y + r.h - 1.25)
                    : r.id === 'r-f1-liv'
                    ? py(r.y + (isV3 ? 14.5 : 13.6))
                    : isV3 && r.id === 'r-rf-lng'
                    ? py(r.y + 10.6)
                    : py(r.y + r.h / 2);
                const areaSf = Math.round(r.w * r.h);
                const tight = r.w < 7.6 || (r.id === 'r-f2-b3' && r.w < 11.5);
                const boxW =
                  r.id === 'r-f2-b3' || (isV3 && r.id === 'r-rf-b6')
                    ? r.w >= 11.5
                      ? 148
                      : 116
                    : r.id === 'r-f2-void'
                    ? Math.min(r.w * S - 6, isV3 ? 144 : 98)
                    : isV3 && r.id === 'r-rf-pool'
                    ? Math.min(r.w * S - 4, 94)
                    : tight
                    ? Math.min(r.w * S - 6, 86)
                    : Math.min(r.w * S - 8, 162);
                return (
                  <g key={`lbl-${r.id}`} className="pointer-events-none">
                    <rect x={cx - boxW / 2} y={cy - 11} width={boxW} height={22} rx="2" fill={pal.paper} fillOpacity="0.9" stroke={pal.gridLine} strokeWidth="0.6" />
                    <text x={cx} y={cy - 2} textAnchor="middle" fill={pal.ink} fontSize={tight ? 5.6 : 7.3} fontWeight="800" fontFamily="JetBrains Mono">
                      {r.name}
                    </text>
                    <text x={cx} y={cy + 7.5} textAnchor="middle" fill={pal.doorInk} fontSize={tight ? 5.2 : 6.6} fontWeight="700" fontFamily="JetBrains Mono">
                      {fmtLen(r.w, unit, true)} × {fmtLen(r.h, unit, true)} ({fmtArea(areaSf, unit)})
                    </text>
                  </g>
                );
              })}

              {/* 13. COST-OPTIMIZED 11-COLUMN STRUCTURAL GRID SQUARES (C-C2 Concealed Inside Walls on All 4 Floors!) */}
              {state.geometry.columns.map((col) => {
                const isPool = col.grid === 'D' || col.grid === 'E';
                const isSpine = col.line.includes('Spine');
                const isWest = col.line.includes('West');
                const colX = col.id === 'C-C2' ? env.xC2 : isSpine ? env.xSp : isWest ? env.xW : env.xE;
                const colY = col.grid === 'A' ? env.yA : col.grid === 'C' ? env.yC : col.grid === 'D' ? env.yD : env.yE;
                const fill = isPool ? '#d97706' : isSpine ? '#059669' : '#ea580c';
                const isHov = hoveredCol?.id === col.id;
                return (
                  <g key={col.id} onMouseEnter={() => setHoveredCol(col)} onMouseLeave={() => setHoveredCol(null)} className="cursor-pointer">
                    <rect x={px(colX) - (isHov ? 8 : 6)} y={py(colY) - (isHov ? 8 : 6)} width={isHov ? 16 : 12} height={isHov ? 16 : 12} fill={fill} stroke={pal.ink} strokeWidth={isHov ? 2 : 1.1} />
                    <text x={px(colX)} y={py(colY) - 9} textAnchor="middle" fill={pal.ink} fontSize="6.8" fontWeight="800" fontFamily="JetBrains Mono">{col.id}</text>
                  </g>
                );
              })}

              {/* 14. PROFESSIONAL ARCHITECTURAL TRUE NORTH COMPASS ROSE */}
              <g transform="translate(658, 124)">
                <circle cx="0" cy="0" r="28" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.1" />
                <circle cx="0" cy="0" r="23" fill="none" stroke={pal.gridLine} strokeWidth="0.6" strokeDasharray="3 2" />
                <line x1="-32" y1="0" x2="32" y2="0" stroke={pal.gridLine} strokeWidth="0.6" />
                <line x1="0" y1="-32" x2="0" y2="32" stroke={pal.gridLine} strokeWidth="0.6" />
                {/* Classic Split Architectural North Pointer */}
                <polygon points="0,-24 -7,8 0,2" fill={pal.ink} />
                <polygon points="0,-24 7,8 0,2" fill={pal.paper} stroke={pal.ink} strokeWidth="1.1" />
                <text x="0" y="-34" textAnchor="middle" fill={pal.ink} fontSize="10" fontWeight="800" fontFamily="JetBrains Mono">N</text>
                <text x="0" y="38" textAnchor="middle" fill={pal.inkMute} fontSize="6" fontWeight="700" fontFamily="JetBrains Mono">TRUE NORTH</text>
              </g>

              {/* 15. PROFESSIONAL ISO/BNBC DOOR & WINDOW SCHEDULE + ARCHITECTURAL TITLE BLOCK */}
              <g transform="translate(28, 972)">
                <rect x="0" y="0" width="704" height="118" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.4" />
                {/* Left Column: Opening & Finish Schedule */}
                <line x1="256" y1="0" x2="256" y2="118" stroke={pal.ink} strokeWidth="1" />
                <text x="12" y="18" fill={pal.ink} fontSize="7.5" fontWeight="800" fontFamily="JetBrains Mono">DOOR, WINDOW &amp; FINISH SCHEDULE</text>
                <line x1="12" y1="23" x2="244" y2="23" stroke={pal.gridLine} strokeWidth="0.7" />
                <text x="12" y="36" fill={pal.inkMid} fontSize="6.5" fontFamily="JetBrains Mono">D2: 3&apos;-4&quot;×7&apos;-6&quot; Solid Teak · D3: 2&apos;-6&quot;×7&apos;-0&quot; Bath</text>
                <text x="12" y="49" fill={pal.inkMid} fontSize="6.5" fontFamily="JetBrains Mono">D4: 5&apos;-6&quot; Double Glazed · D5: Flush Teak Bifold</text>
                <text x="12" y="62" fill={pal.inkMid} fontSize="6.3" fontFamily="JetBrains Mono">W2A–D: Stepped Arch Lancets · LV1: Bath Capsule</text>
                <text x="12" y="75" fill={pal.birStroke} fontSize="6.5" fontWeight="700" fontFamily="JetBrains Mono">BIR: 2&apos;-0&quot; Flush Built-In Robe (All Bedrooms)</text>
                <rect x="12" y="84" width="232" height="24" rx="2" fill={pal.paper} stroke={pal.gridLine} strokeWidth="0.9" />
                <text x="20" y="95" fill={pal.ink} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">GENERAL NOTES · BNBC 2020 / DAG 3727</text>
                <text x="20" y="104" fill={pal.inkMute} fontSize="5.8" fontFamily="JetBrains Mono">10&quot; AAC · 75mm PUF Shade Roof · Wall-Flush Doors</text>

                {/* Middle Column: Project Identity & Scale Bar */}
                <line x1="560" y1="0" x2="560" y2="118" stroke={pal.ink} strokeWidth="1" />
                <text x="268" y="22" fill={pal.doorInk} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">ARCHITECTURAL WORKING DRAWINGS · 1:1 BIM–3D LOCK</text>
                <text x="268" y="40" fill={pal.ink} fontSize="11.2" fontWeight="800" fontFamily="JetBrains Mono">{meta.name.toUpperCase()} ({meta.badge})</text>
                <text x="268" y="55" fill={pal.inkMid} fontSize="6.4" fontWeight="700" fontFamily="JetBrains Mono">{activeFloor.title}</text>
                <text x="268" y="69" fill={pal.inkMute} fontSize="6.2" fontFamily="JetBrains Mono">
                  GUHALAKSHMIPUR (DAG 3727), FARIDPUR · 3.01 DEC · CLG {fmtLen(activeFloor.clearHeightFt, unit)}
                </text>
                {/* Graphic Architectural Scale Bar */}
                <g transform="translate(268, 84)">
                  <rect x="0" y="0" width={5 * S} height="6" fill={pal.ink} />
                  <rect x={5 * S} y="0" width={5 * S} height="6" fill="none" stroke={pal.ink} strokeWidth="1" />
                  <text x="0" y="18" fill={pal.inkMid} fontSize="6.8" fontFamily="JetBrains Mono">0</text>
                  <text x={5 * S} y="18" textAnchor="middle" fill={pal.inkMid} fontSize="6.8" fontFamily="JetBrains Mono">{unit === 'imperial' ? "5'-0\"" : '1.5 m'}</text>
                  <text x={10 * S} y="18" textAnchor="middle" fill={pal.inkMid} fontSize="6.8" fontFamily="JetBrains Mono">{unit === 'imperial' ? "10'-0\"" : '3.0 m'}</text>
                </g>

                {/* Right Column: Drawing Sheet Stamp */}
                <text x="632" y="24" textAnchor="middle" fill={pal.inkMute} fontSize="7.2" fontWeight="700" fontFamily="JetBrains Mono">SHEET NUMBER</text>
                <text x="632" y="58" textAnchor="middle" fill={pal.ink} fontSize="24" fontWeight="800" fontFamily="JetBrains Mono">{activeFloor.sheetCode}</text>
                <line x1="560" y1="74" x2="704" y2="74" stroke={pal.ink} strokeWidth="0.9" />
                <text x="632" y="90" textAnchor="middle" fill={pal.inkMid} fontSize="6.8" fontWeight="700" fontFamily="JetBrains Mono">UNITS: {unit.toUpperCase()}</text>
                <text x="632" y="106" textAnchor="middle" fill={pal.ink} fontSize="6.6" fontWeight="800" fontFamily="JetBrains Mono">REV 11.0 · BNBC 2020</text>
              </g>
            </svg>
          ) : sheet === 'elevation' && isV3 ? (
            /* SHEET A-105 (V3): VERDANT C-FRAME VILLA NORTH FRONT ELEVATION (KTS SANG / S1.DESIGN HOUSE 143 INSPIRED!) */
            <svg ref={svgRef} viewBox="0 0 740 650" className="mx-auto w-full max-w-[740px]">
              <defs>
                <pattern id="flutedCharcoalHatch" width="6" height="8" patternUnits="userSpaceOnUse">
                  <rect width="6" height="8" fill="#1e293b" fillOpacity="0.92" />
                  <line x1="2" y1="0" x2="2" y2="8" stroke="#475569" strokeWidth="1.4" />
                </pattern>
              </defs>
              <rect width="740" height="650" fill={pal.paper} />
              <rect x="14" y="14" width="712" height="622" fill="none" stroke={pal.ink} strokeWidth="2.2" />
              <rect x="20" y="20" width="700" height="610" fill="none" stroke={pal.ink} strokeWidth="0.8" />
              {[
                { y: 540, lbl: `±${fmtLen(0, unit)} LANE`, ty: 536 },
                { y: 516, lbl: `+${fmtLen(3.0, unit)} PLINTH`, ty: 519 },
                { y: 430, lbl: `+${fmtLen(13.75, unit)} 1F (${fmtLen(env.heights.gf, unit)})`, ty: 433 },
                { y: 336, lbl: `+${fmtLen(25.5, unit)} 2F (${fmtLen(env.heights.f1, unit)})`, ty: 339 },
                { y: 246, lbl: `+${fmtLen(36.75, unit)} 3F (${fmtLen(env.heights.f2, unit)})`, ty: 249 },
                { y: 154, lbl: `+${fmtLen(47.5, unit)} CANOPY (${fmtLen(env.heights.roof, unit)})`, ty: 157 },
              ].map((d) => (
                <g key={d.lbl}>
                  <line x1="78" y1={d.y} x2="565" y2={d.y} stroke={pal.gridLine} strokeWidth="0.75" strokeDasharray="6 3" />
                  <text x="572" y={d.ty} fill={pal.ink} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono">{d.lbl}</text>
                </g>
              ))}
              <line x1="56" y1="540" x2="670" y2="540" stroke={pal.ink} strokeWidth="2.4" />
              <text x="160" y="48" textAnchor="middle" fill={pal.inkMute} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">◀ EAST EDGE (NEIGHBOR LAND)</text>
              <text x="488" y="48" textAnchor="middle" fill={pal.ink} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">WEST EDGE (MAIN ROAD SIDE) ▶</text>

              {/* FLYING THIN-EDGE WOOD-SOFFIT 75mm PUF CANOPY ROOF w/ ORGANIC CURVED TREE OCULUS + SOLAR BEHIND */}
              <polygon points="210,104 388,104 396,118 202,118" fill="#0f2c59" fillOpacity="0.88" stroke={pal.ink} strokeWidth="1.2" />
              <text x="340" y="88" textAnchor="middle" fill={pal.winInk} fontSize="7.3" fontWeight="800" fontFamily="JetBrains Mono">
                FLYING 75mm PUF WOOD-SOFFIT CANOPY (-43T · -৳11.4L) w/ ORGANIC TREE OCULUS + 6.38 kW SOLAR
              </text>
              <polygon points="126,144 552,126 552,138 126,154" fill="#1e293b" stroke={pal.ink} strokeWidth="1.6" />
              <polygon points="132,154 544,138 544,148 132,162" fill="#92400e" fillOpacity="0.82" stroke={pal.ink} strokeWidth="1" />
              {/* Organic Cloud Tree-Oculus Cutout + Sculptural 3F Rooftop Tree Crown on Right (West)! */}
              <ellipse cx="458" cy="144" rx="44" ry="11" fill={pal.paper} stroke={pal.ink} strokeWidth="1.5" />
              <circle cx="452" cy="154" r="22" fill="#15803d" fillOpacity="0.28" stroke="#15803d" strokeWidth="1.3" strokeDasharray="3 2" />
              <circle cx="478" cy="146" r="18" fill="#15803d" fillOpacity="0.28" stroke="#15803d" strokeWidth="1.3" strokeDasharray="3 2" />
              <line x1="460" y1="168" x2="460" y2="218" stroke="#78350f" strokeWidth="3.2" />

              {/* 3F FULL-WIDTH CASCADING GREEN PLANTER TERRACE + FRAMELESS GLASS RAIL + SLIM BLACK-MULLION PENTHOUSE */}
              <rect x="150" y="160" width="232" height="62" fill={pal.poolBg} fillOpacity="0.48" stroke={pal.ink} strokeWidth="1.4" />
              {[186, 222, 258, 294, 330, 362].map((mx) => (
                <line key={`m3-${mx}`} x1={mx} y1="160" x2={mx} y2="222" stroke="#1e293b" strokeWidth="1.2" />
              ))}
              <rect x="142" y="204" width="398" height="26" fill={pal.poolBg} fillOpacity="0.35" stroke={pal.winInk} strokeWidth="1.3" />
              <rect x="142" y="230" width="398" height="16" fill="#cbd5e1" stroke={pal.ink} strokeWidth="1.6" />
              {/* Cascading Greenery Band across 3F */}
              <path d="M 148,232 Q 190,220 232,232 Q 280,222 330,232 Q 390,218 450,232 Q 495,220 534,232" fill="#15803d" fillOpacity="0.32" stroke="#15803d" strokeWidth="1.5" />

              {/* 2F LEFT: VERTICAL-FLUTED MATTE-CHARCOAL FIN BOX w/ SINGLE TALL SLOT WINDOW (SL1) */}
              <rect x="142" y="246" width="144" height="98" fill="url(#flutedCharcoalHatch)" stroke={pal.ink} strokeWidth="2" />
              <rect x="166" y="264" width="26" height="64" fill={pal.poolBg} fillOpacity="0.72" stroke="#e2e8f0" strokeWidth="1.6" />
              <text x="179" y="338" textAnchor="middle" fill="#f8fafc" fontSize="6" fontWeight="800" fontFamily="JetBrains Mono">SL1</text>

              {/* 2F RIGHT: DEEPLY CARVED GREY-STONE PLUMERIA SKY-GARDEN TERRACE w/ SPLAYED INNER WALL */}
              <rect x="286" y="246" width="254" height="90" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.8" />
              <polygon points="286,246 318,260 318,336 286,336" fill="#cbd5e1" stroke={pal.ink} strokeWidth="1.3" />
              <rect x="318" y="256" width="208" height="74" fill={pal.poolBg} fillOpacity="0.35" stroke={pal.ink} strokeWidth="1.2" />
              {/* Living 2F Frangipani / Plumeria Tree Silhouette */}
              <line x1="454" y1="330" x2="454" y2="288" stroke="#78350f" strokeWidth="3.2" />
              <circle cx="442" cy="278" r="20" fill="#15803d" fillOpacity="0.32" stroke="#15803d" strokeWidth="1.4" />
              <circle cx="470" cy="276" r="18" fill="#15803d" fillOpacity="0.32" stroke="#15803d" strokeWidth="1.4" />
              <rect x="292" y="308" width="240" height="24" fill={pal.poolBg} fillOpacity="0.38" stroke={pal.winInk} strokeWidth="1.2" />

              {/* 1F LEFT RECESSED CONCRETE REVEAL + RIGHT ICONIC ROUNDED-CORNER CREAM-TRAVERTINE C-FRAME FUNNEL BOX! */}
              <rect x="148" y="344" width="54" height="84" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.4" />
              <rect x="164" y="356" width="22" height="60" fill={pal.poolBg} fillOpacity="0.65" stroke={pal.ink} strokeWidth="1.2" />
              {/* Rounded-Corner Cream-Travertine C-Frame Outer Box */}
              <rect x="196" y="336" width="344" height="92" rx="18" fill="#efe8da" stroke={pal.ink} strokeWidth="2.2" />
              {/* Splayed Inner Funnel Wall + Folding Wood-Louver Jamb Shutters + Black-Framed Sliders */}
              <polygon points="222,352 252,360 252,406 222,414" fill="#d6cbb8" stroke={pal.ink} strokeWidth="1.2" />
              <rect x="252" y="354" width="24" height="54" fill="#92400e" fillOpacity="0.72" stroke={pal.ink} strokeWidth="1.1" />
              <rect x="276" y="354" width="194" height="54" fill={pal.poolBg} fillOpacity="0.58" stroke={pal.ink} strokeWidth="1.4" />
              <rect x="470" y="354" width="24" height="54" fill="#92400e" fillOpacity="0.72" stroke={pal.ink} strokeWidth="1.1" />
              {/* Overflowing 1F C-Frame Tropical Green Planter Trough */}
              <path d="M 218,412 Q 274,398 330,412 Q 390,396 450,412 Q 492,400 524,412" fill="#15803d" fillOpacity="0.35" stroke="#15803d" strokeWidth="1.5" />

              {/* GF SLIM BRONZE-CHARCOAL WOOD-SOFFIT CANOPY + VERTICAL-SLAT BI-FOLD GATES + BOTH RHD VEHICLES */}
              <rect x="134" y="428" width="414" height="8" fill="#1e293b" stroke={pal.ink} strokeWidth="1.5" />
              <rect x="140" y="436" width="402" height="5" fill="#92400e" fillOpacity="0.82" />
              <rect x="148" y="441" width="14" height="99" fill="#cbd5e1" stroke={pal.ink} strokeWidth="1.4" />
              <rect x="424" y="441" width="14" height="99" fill="#cbd5e1" stroke={pal.ink} strokeWidth="1.4" />
              <rect x="180" y="476" width="84" height="38" rx="8" fill={pal.poolBg} stroke={pal.winInk} strokeWidth="1.5" />
              <text x="222" y="499" textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">SEDAN (RHD)</text>
              <rect x="292" y="468" width="88" height="46" rx="9" fill={pal.roadFill} stroke={pal.inkMid} strokeWidth="1.5" />
              <text x="336" y="495" textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">COROLLA CROSS</text>
              {/* Vertical Timber-Slat Bi-Fold Pedestrian Gate */}
              <rect x="444" y="450" width="84" height="90" fill="#7c4724" fillOpacity="0.22" stroke="#7c4724" strokeWidth="1.4" />
              {Array.from({ length: 8 }).map((_, gi) => (
                <line key={`vg-${gi}`} x1={454 + gi * 10} y1="450" x2={454 + gi * 10} y2="540" stroke="#7c4724" strokeWidth="2.2" />
              ))}
              <text x="486" y="498" textAnchor="middle" fill={pal.ink} fontSize="6.4" fontWeight="800" fontFamily="JetBrains Mono">VERT-SLAT GATE</text>

              <g transform="translate(36, 566)">
                <rect x="0" y="0" width="668" height="52" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.3" />
                <text x="16" y="21" fill={pal.ink} fontSize="9.1" fontWeight="800" fontFamily="JetBrains Mono">SHEET A-105 · V3 VERDANT C-FRAME VILLA NORTH ELEVATION (HOUSE 143 BIOPHILIC INSPIRED)</text>
                <text x="16" y="39" fill={pal.inkMute} fontSize="7.3" fontFamily="JetBrains Mono">CURVED TRAVERTINE C-FRAME · FLUTED CHARCOAL FIN BOX · PLUMERIA TERRACE · ORGANIC OCULUS WOOD CANOPY</text>
              </g>
            </svg>
          ) : sheet === 'elevation' && isV2 ? (
            /* SHEET A-105 (V2): ORTHOGONAL FARIDPUR PAVILION NORTH FRONT ELEVATION (PRESELLO / TOKYO INSPIRED!) */
            <svg ref={svgRef} viewBox="0 0 740 650" className="mx-auto w-full max-w-[740px]">
              <rect width="740" height="650" fill={pal.paper} />
              <rect x="14" y="14" width="712" height="622" fill="none" stroke={pal.ink} strokeWidth="2.2" />
              <rect x="20" y="20" width="700" height="610" fill="none" stroke={pal.ink} strokeWidth="0.8" />
              {[
                { y: 540, lbl: `±${fmtLen(0, unit)} LANE`, ty: 536 },
                { y: 516, lbl: `+${fmtLen(3.0, unit)} PLINTH`, ty: 519 },
                { y: 432, lbl: `+${fmtLen(13.5, unit)} 1F (${fmtLen(env.heights.gf, unit)})`, ty: 435 },
                { y: 340, lbl: `+${fmtLen(25.0, unit)} 2F (${fmtLen(env.heights.f1, unit)})`, ty: 343 },
                { y: 252, lbl: `+${fmtLen(36.0, unit)} 3F (${fmtLen(env.heights.f2, unit)})`, ty: 255 },
                { y: 168, lbl: `+${fmtLen(46.5, unit)} EAVE (${fmtLen(env.heights.roof, unit)})`, ty: 171 },
              ].map((d) => (
                <g key={d.lbl}>
                  <line x1="78" y1={d.y} x2="565" y2={d.y} stroke={pal.gridLine} strokeWidth="0.75" strokeDasharray="6 3" />
                  <text x="572" y={d.ty} fill={pal.ink} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono">{d.lbl}</text>
                </g>
              ))}
              <line x1="56" y1="540" x2="670" y2="540" stroke={pal.ink} strokeWidth="2.4" />
              <text x="160" y="48" textAnchor="middle" fill={pal.inkMute} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">◀ EAST EDGE (NEIGHBOR LAND)</text>
              <text x="488" y="48" textAnchor="middle" fill={pal.ink} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">WEST EDGE (MAIN ROAD SIDE) ▶</text>

              {/* WIDE-EAVE (3'-6") 10° INSULATED HIP SHADE ROOF + FLUSH 6.38 kW SOLAR */}
              <polygon points="124,154 252,110 432,110 558,154" fill="#1e293b" stroke={pal.ink} strokeWidth="2" />
              <polygon points="274,114 410,114 420,132 264,132" fill="#0f2c59" stroke="#94a3b8" strokeWidth="1.2" />
              <rect x="122" y="154" width="438" height="10" fill="#1e293b" stroke={pal.ink} strokeWidth="1.4" />
              <rect x="130" y="164" width="422" height="6" fill="#b45309" fillOpacity="0.82" />
              <text x="340" y="96" textAnchor="middle" fill={pal.winInk} fontSize="7.6" fontWeight="800" fontFamily="JetBrains Mono">
                WIDE-EAVE 75mm PUF 10° HIP SHADE ROOF (-42T · -৳11.5L) + 6.38 kW SOLAR
              </text>

              {/* Main Orthogonal Elevation Shell */}
              <rect x="156" y="170" width="368" height="262" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.8" />
              {/* FAR LEFT (East Corner): Vertical Burma-Teak Batten Screen (1F & 3F) + 2F Matte-Charcoal Fascia Band */}
              {[172, 344].map((by, bi) => (
                <g key={bi}>
                  <rect x="158" y={by} width="46" height="82" fill="#9a3412" fillOpacity="0.22" stroke="#9a3412" strokeWidth="1.2" />
                  {Array.from({ length: 5 }).map((_, si) => (
                    <line key={si} x1={164 + si * 9} y1={by} x2={164 + si * 9} y2={by + 82} stroke="#9a3412" strokeWidth="2" />
                  ))}
                </g>
              ))}
              <rect x="156" y="336" width="50" height="10" fill="#1e293b" stroke={pal.ink} strokeWidth="1.2" />

              {/* CENTER-LEFT (East of Grid-2): 3-Story Matte-Charcoal Framed Vertical Glazed Open-Ceiling Portal! */}
              <rect x="206" y="170" width="74" height="262" fill="#1e293b" stroke={pal.ink} strokeWidth="2" />
              <rect x="216" y="180" width="54" height="244" fill={pal.poolBg} fillOpacity="0.65" stroke={pal.ink} strokeWidth="1.4" />
              <line x1="216" y1="254" x2="270" y2="254" stroke="#b45309" strokeWidth="2.4" />
              <line x1="216" y1="342" x2="270" y2="342" stroke="#b45309" strokeWidth="2.4" />

              {/* RIGHT OF GRID-2 (Aligned 14'-7" / 207 sf Bed 3 & 243 sf Bed 6 Wing): Terracotta Band over BIR-3 + Wide Glazing + NW Balconies */}
              <rect x="282" y="172" width="46" height="258" fill="#b06242" fillOpacity="0.28" stroke={pal.ink} strokeWidth="1.2" />
              <rect x="330" y="172" width="194" height="258" fill={pal.poolBg} fillOpacity="0.32" stroke={pal.ink} strokeWidth="1.2" />
              {[280, 326, 512].map((px0) => (
                <rect key={px0} x={px0} y="170" width="11" height="262" fill="#1e293b" />
              ))}
              {[244, 332, 420].map((by) => (
                <g key={by}>
                  <rect x="338" y={by} width="200" height="10" fill="#1e293b" stroke={pal.ink} strokeWidth="1.2" />
                  <rect x="342" y={by - 32} width="192" height="32" fill={pal.poolBg} fillOpacity="0.45" stroke={pal.winInk} strokeWidth="1.1" />
                </g>
              ))}

              {/* Ground Floor Flat Cantilevered Charcoal Carport Canopy + Right Stepping-Stone Entry */}
              <rect x="136" y="426" width="398" height="12" fill="#1e293b" stroke={pal.ink} strokeWidth="1.8" />
              <rect x="150" y="438" width="14" height="102" fill="#1e293b" />
              <rect x="418" y="438" width="14" height="102" fill="#1e293b" />
              <rect x="184" y="476" width="84" height="38" rx="8" fill={pal.poolBg} stroke={pal.winInk} strokeWidth="1.5" />
              <text x="226" y="499" textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">SEDAN (RHD)</text>
              <rect x="296" y="468" width="88" height="46" rx="9" fill={pal.roadFill} stroke={pal.inkMid} strokeWidth="1.5" />
              <text x="340" y="495" textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">COROLLA CROSS</text>
              <rect x="436" y="438" width="88" height="102" fill={pal.septicFill} fillOpacity="0.35" stroke="#9a3412" strokeWidth="1.6" />
              <text x="480" y="482" textAnchor="middle" fill="#9a3412" fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">TEAK PIVOT</text>
              <text x="480" y="496" textAnchor="middle" fill={pal.qiblaInk} fontSize="6.5" fontWeight="700" fontFamily="JetBrains Mono">WEST WALKWAY</text>

              <g transform="translate(36, 566)">
                <rect x="0" y="0" width="668" height="52" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.3" />
                <text x="16" y="21" fill={pal.ink} fontSize="9.3" fontWeight="800" fontFamily="JetBrains Mono">SHEET A-105 · V2 FARIDPUR PAVILION NORTH ELEVATION (ORTHOGONAL · ZERO CURVED FORMWORK)</text>
                <text x="16" y="39" fill={pal.inkMute} fontSize="7.4" fontFamily="JetBrains Mono">WIDE-EAVE 75mm PUF 10° HIP ROOF · 22&apos;-6&quot; OPEN-CEILING LOUNGE · ALIGNED GRID-2 · TEAK LOUVERS · -৳23.6L SAVINGS</text>
              </g>
            </svg>
          ) : sheet === 'elevation' ? (
            /* SHEET A-105: PROFESSIONAL NORTH FRONT ARCHITECTURAL ELEVATION (1:1 P1 MATCH) */
            <svg ref={svgRef} viewBox="0 0 740 650" className="mx-auto w-full max-w-[740px]">
              <defs>
                <pattern id="brickJaliHatch" width="8" height="6" patternUnits="userSpaceOnUse">
                  <rect width="8" height="6" fill="#c2410c" fillOpacity="0.18" />
                  <rect x="0.5" y="0.5" width="5" height="2.2" fill="#b91c1c" fillOpacity="0.74" />
                  <rect x="4.5" y="3.3" width="3.5" height="2.2" fill="#991b1b" fillOpacity="0.74" />
                  <rect x="0" y="3.3" width="2" height="2.2" fill="#991b1b" fillOpacity="0.74" />
                </pattern>
              </defs>
              <rect width="740" height="650" fill={pal.paper} />
              <rect x="14" y="14" width="712" height="622" fill="none" stroke={pal.ink} strokeWidth="2.2" />
              <rect x="20" y="20" width="700" height="610" fill="none" stroke={pal.ink} strokeWidth="0.8" />

              {[
                { y: 540, lbl: `±${fmtLen(0, unit)} LANE`, ty: 536 },
                { y: 516, lbl: `+${fmtLen(3.0, unit)} PLINTH`, ty: 519 },
                { y: 428, lbl: `+${fmtLen(14.0, unit)} 1F (${fmtLen(env.heights.gf, unit)})`, ty: 431 },
                { y: 332, lbl: `+${fmtLen(26.0, unit)} 2F (${fmtLen(env.heights.f1, unit)})`, ty: 335 },
                { y: 240, lbl: `+${fmtLen(37.5, unit)} 3F (${fmtLen(env.heights.f2, unit)})`, ty: 243 },
                { y: 152, lbl: `+${fmtLen(48.5, unit)} ROOF (${fmtLen(env.heights.roof, unit)})`, ty: 155 },
              ].map((d) => (
                <g key={d.lbl}>
                  <line x1="78" y1={d.y} x2="565" y2={d.y} stroke={pal.gridLine} strokeWidth="0.75" strokeDasharray="6 3" />
                  <text x="572" y={d.ty} fill={pal.ink} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono">{d.lbl}</text>
                </g>
              ))}

              <line x1="56" y1="540" x2="670" y2="540" stroke={pal.ink} strokeWidth="2.4" />
              <text x="160" y="48" textAnchor="middle" fill={pal.inkMute} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">◀ EAST EDGE (NEIGHBOR LAND)</text>
              <text x="488" y="48" textAnchor="middle" fill={pal.ink} fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono">WEST EDGE (MAIN ROAD SIDE) ▶</text>

              <polygon points="196,108 484,108 474,122 206,122" fill="#0f2c59" fillOpacity="0.88" stroke={pal.ink} strokeWidth="1.4" />
              <text x="340" y="98" textAnchor="middle" fill={pal.winInk} fontSize="7.6" fontWeight="800" fontFamily="JetBrains Mono">
                75mm PUF STANDING-SEAM STEEL SHADE ROOF (-38T · -৳10.5L) + SEAM-CLAMPED 6.38 kW SOLAR
              </text>
              {/* Slim Ribbed Standing-Seam Insulated Canopy + Exposed RHS Steel Rafters + Warm Teak Soffit */}
              <rect x="176" y="126" width="332" height="9" fill="#1e293b" stroke={pal.ink} strokeWidth="1.4" />
              {[190, 224, 258, 292, 326, 360, 394, 428, 462, 494].map((rx) => (
                <line key={rx} x1={rx} y1="122" x2={rx} y2="135" stroke="#94a3b8" strokeWidth="1.4" />
              ))}
              <rect x="184" y="135" width="316" height="6" fill="#b45309" fillOpacity="0.78" />
              <rect x="196" y="141" width="292" height="13" fill={pal.poolBg} fillOpacity="0.38" stroke={pal.ink} strokeWidth="1.1" />

              <rect x="196" y="154" width="292" height="86" fill={pal.poolBg} fillOpacity="0.55" stroke={pal.ink} strokeWidth="1.6" />
              {[256, 316, 376, 434].map((mx) => <line key={mx} x1={mx} y1="154" x2={mx} y2="240" stroke={pal.ink} strokeWidth="1.3" />)}
              <path d="M 188,240 Q 256,254 324,240 L 324,226 Q 256,236 188,226 Z" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.8" />
              <path d="M 194,226 Q 256,234 316,226 L 316,200 Q 256,206 194,200 Z" fill={pal.poolBg} fillOpacity="0.45" stroke={pal.winInk} strokeWidth="1.2" />

              {/* Mirrored P1 Massing: RIGHT-SIDE (West) Walkway + LEFT/CENTER Grounded Carport U-Arch Seated on Grade! */}
              <rect x="190" y="240" width="344" height="188" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.8" />
              <path d="M 352,332 L 352,292 Q 352,252 392,252 L 522,252 L 522,332 Z" fill={pal.poolBg} fillOpacity="0.55" stroke={pal.ink} strokeWidth="2.2" />
              <path d="M 352,428 L 352,384 Q 352,344 392,344 L 522,344 L 522,428 Z" fill={pal.poolBg} fillOpacity="0.55" stroke={pal.ink} strokeWidth="2.2" />
              <rect x="202" y="256" width="104" height="76" fill={pal.poolBg} fillOpacity="0.5" stroke={pal.ink} strokeWidth="1.5" />

              {/* Continuous S-Curve Perforated Terracotta Brick Wave: Seated on East Carport -> Sweeps UP to 3F West! */}
              <path
                d="M 534,210 L 356,210 C 306,210 296,288 274,334 C 256,370 222,388 148,388 L 148,428 L 332,428 C 368,428 374,350 396,302 C 418,254 456,244 534,244 Z"
                fill="url(#brickJaliHatch)"
                stroke="#9a3412"
                strokeWidth="2.2"
              />
              {/* RIGHT-SIDE (West) Open Granite Walkway & Warm Glazed Foyer */}
              <rect x="432" y="428" width="102" height="112" fill={pal.septicFill} fillOpacity="0.35" stroke={pal.doorInk} strokeWidth="1.6" />
              <text x="483" y="476" textAnchor="middle" fill={pal.doorInk} fontSize="7.4" fontWeight="800" fontFamily="JetBrains Mono">GLAZED FOYER</text>
              <text x="483" y="490" textAnchor="middle" fill={pal.qiblaInk} fontSize="6.6" fontWeight="700" fontFamily="JetBrains Mono">RIGHT WALKWAY</text>

              {/* GROUNDED Carport U-Arch (Legs extend ALL THE WAY DOWN to ±0'-0" Grade Line y=540 — ZERO floating!) */}
              <path d="M 148,540 L 148,462 Q 148,428 182,428 L 398,428 Q 432,428 432,462 L 432,540 L 412,540 L 412,468 Q 412,444 386,444 L 194,444 Q 168,444 168,468 L 168,540 Z" fill={pal.titleBg} stroke={pal.ink} strokeWidth="2.2" />
              <rect x="190" y="476" width="82" height="38" rx="8" fill={pal.poolBg} stroke={pal.winInk} strokeWidth="1.5" />
              <text x="231" y="499" textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">SEDAN (RHD)</text>
              <rect x="302" y="468" width="86" height="46" rx="9" fill={pal.roadFill} stroke={pal.inkMid} strokeWidth="1.5" />
              <text x="345" y="495" textAnchor="middle" fill={pal.ink} fontSize="7.2" fontWeight="800" fontFamily="JetBrains Mono">COROLLA CROSS</text>

              <g transform="translate(36, 566)">
                <rect x="0" y="0" width="668" height="52" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.3" />
                <text x="16" y="21" fill={pal.ink} fontSize="9.5" fontWeight="800" fontFamily="JetBrains Mono">SHEET A-105 · NORTH FRONT ELEVATION (RIGHT WALKWAY · GROUNDED ARCH · P1 WAVE)</text>
                <text x="16" y="39" fill={pal.inkMute} fontSize="7.4" fontFamily="JetBrains Mono">THE MONSOON WAVE RESIDENCE · FARIDPUR · 75mm PUF INSULATED SHADE ROOF · GROUNDED ARCH · 11&apos;/12&apos;/11.5&apos;/11&apos;</text>
              </g>
            </svg>
          ) : (
            /* SHEET A-106: LONGITUDINAL SECTION + REAL OFFICIAL SOIL REPORT FOUNDATION (491 SAND PILES + 16" COMPENSATED MAT!) */
            <svg ref={svgRef} viewBox="0 0 740 605" className="mx-auto w-full max-w-[740px]">
              <rect width="740" height="605" fill={pal.paper} />
              <rect x="14" y="14" width="712" height="577" fill="none" stroke={pal.ink} strokeWidth="2.2" />
              <rect x="20" y="20" width="700" height="565" fill="none" stroke={pal.ink} strokeWidth="0.8" />
              <line x1="34" y1="366" x2="706" y2="366" stroke={pal.ink} strokeWidth="2.2" />
              <text x="54" y="381" fill={pal.inkMute} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">{fmtLen(8.0, unit)} LANE (±0.0)</text>
              <text x="552" y="381" fill={pal.winInk} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">SOUTH (SSE 170° WIND)</text>

              {/* REAL OFFICIAL SOIL TEST GROUND WATER TABLE (-2'-0" / 0.62 m!) */}
              <line x1="34" y1="394" x2="706" y2="394" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="8 4" />
              <text x="54" y="405" fill="#0284c7" fontSize="7" fontWeight="800" fontFamily="JetBrains Mono">▼ GWL -2&apos;-0&quot; (0.62 m · BH-01/BH-02)</text>

              {/* 16" COMPENSATED RCC MAT FOUNDATION @ -5'-6" + 491 x 8"Ø x 30'-0" SAND COMPACTION PILES (REPORT FILE NO. 47) */}
              <rect x="142" y="416" width="486" height="18" fill={pal.wallIntFill} stroke={pal.ink} strokeWidth="1.8" />
              <text x="385" y="428" textAnchor="middle" fill={pal.ink} fontSize="7.3" fontWeight="800" fontFamily="JetBrains Mono">
                16&quot; COMPENSATED RCC MAT @ -5&apos;-6&quot; ({meta.netMatTsf} TSF NET w/ PUF SHADE ROOF vs 1.10 TSF IMPROVED)
              </text>
              {/* 30'-0" Sand Compaction Pile Zone in N=1-2 Black Very Soft Clay */}
              <rect x="142" y="434" width="486" height="86" fill={pal.septicFill} fillOpacity="0.35" stroke={pal.septicStroke} strokeWidth="1.2" strokeDasharray="5 3" />
              {Array.from({ length: 24 }).map((_, i) => (
                <line key={i} x1={154 + i * 20} y1="434" x2={154 + i * 20} y2="520" stroke={pal.septicStroke} strokeWidth="3.2" strokeDasharray="4 2" opacity="0.55" />
              ))}
              <rect x="196" y="456" width="378" height="40" rx="4" fill={pal.paper} fillOpacity="0.92" stroke={pal.septicStroke} strokeWidth="1" />
              <text x="385" y="472" textAnchor="middle" fill={pal.septicStroke} fontSize="7.8" fontWeight="800" fontFamily="JetBrains Mono">
                491 × 8&quot;Ø × 30&apos;-0&quot; SAND COMPACTION PILES @ 1&apos;-6&quot; c/c (SOUTH HOME FILE 47)
              </text>
              <text x="385" y="486" textAnchor="middle" fill={pal.inkMid} fontSize="6.8" fontFamily="JetBrains Mono">
                N = 1–2 Black Very Soft Clay to 60&apos; · Anti-Flotation RCC Septic (6,880L) + UGR (10,160L)
              </text>

              {(() => {
                const b1 = bim.floors.gf.rooms.find((r) => r.id === 'r-gf-b1');
                const b6 = bim.floors.roof.rooms.find((r) => r.id === 'r-rf-b6');
                const sArea = b1 ? fmtArea(Math.round(b1.w * b1.h), unit) : '169 sf';
                const pArea = b6 ? fmtArea(Math.round(b6.w * b6.h), unit) : '225 sf';
                const z1F = 3.0 + env.heights.gf;
                const z2F = z1F + env.heights.f1;
                const z3F = z2F + env.heights.f2;
                return [
                  { y: 280, h: 66, left: `GF (${fmtLen(env.heights.gf, unit)}) · CARPORT · FOYER`, right: `UNDER-STAIR LN · BED 1 (${sArea})`, elev: `+${fmtLen(3.0, unit)}` },
                  { y: 208, h: 72, left: `1F (${fmtLen(env.heights.f1, unit)}) · GREAT LOUNGE`, right: `CHEF KITCHEN · BED 2 · BATH 2`, elev: `+${fmtLen(z1F, unit)}` },
                  { y: 139, h: 69, left: `2F (${fmtLen(env.heights.f2, unit)}) · BED 3 & BED 4`, right: `BED 5 (${sArea}) · 2 N/S BATHS`, elev: `+${fmtLen(z2F, unit)}` },
                  { y: 73, h: 66, left: `3F (${fmtLen(env.heights.roof, unit)}) · BED 6 (${pArea})`, right: 'SKY LOUNGE', elev: `+${fmtLen(z3F, unit)}` },
                ].map((fl) => (
                  <g key={fl.elev}>
                    <rect x="150" y={fl.y} width={fl.y < 90 ? 302 : 470} height={fl.h} fill={pal.roomBg} stroke={pal.ink} strokeWidth="1.8" />
                    <text x="158" y={fl.y + fl.h / 2 + 3} fill={pal.ink} fontSize="7.4" fontWeight="800" fontFamily="JetBrains Mono">{fl.left}</text>
                    <text x={fl.y < 90 ? 390 : 400} y={fl.y + fl.h / 2 + 3} fill={pal.inkMid} fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono">{fl.right}</text>
                    <text x="634" y={fl.y + fl.h} fill={pal.inkMute} fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">{fl.elev}</text>
                  </g>
                ));
              })()}

              {/* +3'-0" Flood Plinth Fill */}
              <rect x="150" y="346" width="470" height="20" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.4" />
              <text x="385" y="359" textAnchor="middle" fill={pal.inkMid} fontSize="6.8" fontWeight="800" fontFamily="JetBrains Mono">+3&apos;-0&quot; FLOOD PLINTH · WATERPROOFED ANTI-FLOTATION SEPTIC (NW) &amp; POTABLE UGR (EAST)</text>

              <rect x="326" y="139" width="66" height="141" fill={pal.poolBg} fillOpacity="0.65" stroke={pal.winInk} strokeDasharray="5 3" strokeWidth="1.8" />
              <text x="359" y="210" textAnchor="middle" fill={pal.winInk} fontSize="7.4" fontWeight="800" fontFamily="JetBrains Mono" transform="rotate(-90 359 210)">{isV3 ? "CENTRAL 23'-0\" ATRIUM" : isV2 ? "22'-6\" OPEN CEILING" : `${dblH}' OPEN LOUNGE`}</text>
              <rect x="466" y="97" width="146" height="42" fill={pal.poolBg} stroke={pal.winInk} strokeWidth="2" />
              <text x="539" y="122" textAnchor="middle" fill={pal.winInk} fontSize={isV3 ? 7.4 : 8.8} fontWeight="800" fontFamily="JetBrains Mono">{isV3 ? `WEST LAP POOL (${state.physics.structural.pool_deflection_ratio})` : `POOL (${state.physics.structural.pool_deflection_ratio})`}</text>
              {isV3 && (
                <g>
                  <rect x="620" y="328" width="44" height="18" fill={pal.poolBg} stroke={pal.winInk} strokeWidth="1.5" />
                  <text x="642" y="322" textAnchor="middle" fill={pal.winInk} fontSize="6.0" fontWeight="800" fontFamily="JetBrains Mono">ZEN POOL</text>
                </g>
              )}
              {/* Lightweight 75mm PUF Insulated Shade Roof (V1 Shed / V2 Wide-Eave Hip / V3 Flying Oculus Wood Canopy!) */}
              {isV3 ? (
                <g>
                  <polygon points="126,52 468,68 468,75 126,60" fill="#1e293b" stroke={pal.ink} strokeWidth="1.6" />
                  <ellipse cx="182" cy="59" rx="16" ry="5" fill={pal.paper} stroke="#15803d" strokeWidth="1.2" />
                </g>
              ) : isV2 ? (
                <polygon points="124,72 220,44 388,44 478,72" fill="#1e293b" stroke={pal.ink} strokeWidth="1.6" />
              ) : (
                <polygon points="134,54 468,68 468,74 134,61" fill="#1e293b" stroke={pal.ink} strokeWidth="1.5" />
              )}
              <line x1="134" y1={isV3 ? 73 : isV2 ? 73 : 62} x2="468" y2={isV3 ? 73 : isV2 ? 73 : 75} stroke="#b45309" strokeWidth="2.5" />
              <line x1="180" y1={isV3 ? 48 : isV2 ? 42 : 44} x2="372" y2={isV3 ? 48 : isV2 ? 42 : 54} stroke={pal.doorInk} strokeWidth="4" strokeLinecap="round" />
              <text x="306" y="34" textAnchor="middle" fill={pal.doorInk} fontSize="7.6" fontWeight="800" fontFamily="JetBrains Mono">
                {meta.roofLabel.toUpperCase()} (-{meta.roofWeightSavedTons}T · -৳{meta.roofCostSavedLakh}L) · 6.38 kW SOLAR
              </text>

              <g transform="translate(36, 536)">
                <rect x="0" y="0" width="668" height="36" fill={pal.titleBg} stroke={pal.ink} strokeWidth="1.2" />
                <text x="16" y="22" fill={pal.ink} fontSize="8.4" fontWeight="800" fontFamily="JetBrains Mono">
                  SHEET A-106 · LONGITUDINAL SECTION · 30&apos; SAND COMPACTION PILES + 16&quot; MAT (DAG 3727 SOIL REPORT)
                </text>
              </g>
            </svg>
          )}
        </div>
      </div>

      {/* Right Column: Islamic Qibla Compliance Proof, Maximized Bedroom Schedule, RHD Kinematics & 11-Col Inspector */}
      <div className="flex flex-col gap-3.5 lg:col-span-4">
        {/* Architectural Code & Spatial Verification Card */}
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Compass className="h-4 w-4" /> BNBC 2020 &amp; Spatial Audit
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {bim.qiblaAudit.status}
            </span>
          </div>
          <div className="mt-3 space-y-1.5 font-mono text-xs">
            <div className="flex justify-between"><span className="text-slate-400">Door / Window Clashes</span><span className="font-bold text-emerald-400">{bim.qiblaAudit.doorClashCount} Doors · {bim.qiblaAudit.windowClashCount} Windows</span></div>
            <div className="flex justify-between"><span className="text-slate-400">{isV3 ? 'Grid Spine & Baths' : 'Baths 1/2/4 & Vestibule'}</span><span className="font-bold text-emerald-400">{isV3 ? `West-Spine (${fmtLen(env.xSp, unit)}) · 6 Baths` : `${bim.floors.gf.baths[0] ? Math.round(bim.floors.gf.baths[0].w * bim.floors.gf.baths[0].h) : 62} sf Baths · +55 sf Foyer`}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">GF / 1F / 2F Stairs</span><span className="font-bold text-emerald-400">{isV3 ? 'West Gallery Stair (19R)' : 'L-Lobby · Cantilever · Harp'}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">3F Insulated Shade Roof</span><span className="font-bold text-amber-300">75mm PUF (-{meta.roofWeightSavedTons}T · -৳{meta.roofCostSavedLakh}L)</span></div>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-300">
            {isV3
              ? '100% unique & ultra-livable V3 Courtyard Gallery BIM: Inverted West-Spine grid (ALL 6 full-width 14\'-2"+ King suites, 0.20 TSF net mat), 3\'-6" West Gallery Stair Lantern, 6 luxury baths incl. dedicated 3F Pool Bath 6, and Flush-Step West-Edge Lap Pool.'
              : 'Zero-clash BIM: Column C-C2 concealed in walls across all 4 floors, Bath 1/2/4 shortened South to open a 55 sf arrival vestibule with unobstructed Bed 5 entry, and every window cleared of columns & robes.'}
          </p>
        </div>

        {/* Maximized 6-Bedroom Schedule (Post Walk-In Removal!) */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Ruler className="h-4 w-4 text-amber-400" /> Maximized 6-Bedroom Schedule
            </span>
            <span className="font-mono text-[10px] text-amber-300">FLUSH 2&apos;-0&quot; ROBES</span>
          </div>
          <div className="mt-3 space-y-1.5 font-mono text-xs">
            {[
              { name: 'GF · Bed 1 (Parents)', room: bim.floors.gf.rooms.find((r) => r.id === 'r-gf-b1') },
              { name: '1F · Bed 2 (Guest)', room: bim.floors.f1.rooms.find((r) => r.id === 'r-f1-b2') },
              { name: '2F · Bed 3 (NW Master)', room: bim.floors.f2.rooms.find((r) => r.id === 'r-f2-b3') },
              { name: '2F · Bed 4 (Sunset)', room: bim.floors.f2.rooms.find((r) => r.id === 'r-f2-b4') },
              { name: '2F · Bed 5 (Garden)', room: bim.floors.f2.rooms.find((r) => r.id === 'r-f2-b5') },
              { name: '3F · Bed 6 (Penthouse)', room: bim.floors.roof.rooms.find((r) => r.id === 'r-rf-b6') },
            ].map((b) => (
              <div key={b.name} className="flex justify-between">
                <span className="text-slate-400">{b.name}</span>
                <span className="font-bold text-white">
                  {b.room ? `${fmtLen(b.room.w, unit, true)}×${fmtLen(b.room.h, unit, true)} (${fmtArea(b.room.w * b.room.h, unit)})` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* RHD 2-Car Ergonomics & Sub-Plinth MEP */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Car className="h-4 w-4 text-emerald-400" /> RHD 2-Car &amp; Sub-Plinth MEP
            </span>
            <span className="font-mono text-[10px] font-bold text-emerald-300">BNBC PASS</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-center">
            <div className="rounded-xl bg-white/5 p-2">
              <div className="text-sm font-bold text-emerald-400">{fmtGapIn(parking.westOpenGapIn, unit)}</div>
              <div className="text-[10px] text-slate-400">West Open</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2">
              <div className="text-sm font-bold text-emerald-400">{fmtGapIn(parking.centerGapIn, unit)}</div>
              <div className="text-[10px] text-slate-400">Center</div>
            </div>
            <div className="rounded-xl bg-white/5 p-2">
              <div className="text-sm font-bold text-emerald-400">{fmtGapIn(parking.eastWallGapIn, unit)}</div>
              <div className="text-[10px] text-slate-400">East Driver</div>
            </div>
          </div>
          <div className="mt-3 space-y-1 border-t border-white/10 pt-2.5 font-mono text-[11px]">
            <div className="flex justify-between"><span className="text-slate-400">Septic + Soak Pit</span><span className="text-amber-300">6,880 L + 5&apos;Ø × 10&apos;</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Potable UGR (East)</span><span className="text-sky-300">10,160 L (19.9&apos; Safe)</span></div>
          </div>
        </div>

        {/* Interactive 11-Column Inspector */}
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Columns3 className="h-4 w-4 text-amber-400" /> 11-Column Grid Inspector
            </span>
            <span className="font-mono text-[10px] text-emerald-300">-2 Grid B Cols</span>
          </div>
          {hoveredCol ? (
            <div className="mt-2.5 space-y-1 rounded-xl bg-white/5 p-3 font-mono text-xs">
              <div className="font-bold text-amber-300">{hoveredCol.id} · {hoveredCol.role}</div>
              <div className="text-slate-300">{hoveredCol.size_in[0]}&quot;×{hoveredCol.size_in[1]}&quot; · {hoveredCol.pu_tons} tons</div>
              <div className="text-emerald-400">Util: {Math.round(hoveredCol.util_ratio * 100)}% ({hoveredCol.status})</div>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              Hover any structural column square (`A · C · D · E`) on the blueprint to inspect its BNBC Zone 2 load &amp; section size.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
