import { UnitSystem } from './types';

export const FT_TO_M = 0.3048;
export const SQFT_TO_SQM = 0.09290304;
export const IN_TO_CM = 2.54;

export function fmtLen(ft: number, unit: UnitSystem, compact = false): string {
  if (unit === 'metric') {
    const m = ft * FT_TO_M;
    return `${m.toFixed(compact ? 1 : 2)}m`;
  }
  const totalIn = Math.round(ft * 12);
  const f = Math.floor(totalIn / 12);
  const i = totalIn % 12;
  if (compact && i === 0) return `${f}'`;
  return `${f}'-${i}"`;
}

export function fmtArea(sqft: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${(sqft * SQFT_TO_SQM).toFixed(1)} m²`;
  }
  return `${Math.round(sqft).toLocaleString()} sf`;
}

export function fmtGapIn(inches: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${Math.round(inches * IN_TO_CM)} cm`;
  }
  return `${Math.round(inches)}"`;
}
