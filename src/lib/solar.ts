import { SeasonId } from './types';

const LAT_DEG = 23.618;
const LON_DEG = 89.842;
const TZ_UTC = 6.0;

const SEASON_DOY: Record<SeasonId, number> = {
  apr_peak: 105,     // Apr 15 — hottest pre-monsoon heatwave
  jun_solstice: 172, // Jun 21 — Tropic of Cancer zenith & 296° WNW sunset
  sep_monsoon: 264,  // Sep 21 — monsoon peak
  dec_winter: 355,   // Dec 21 — crisp low 42.9° southern winter sun
};

export interface SolarVector {
  x: number;
  y: number;
  z: number;
  altitudeDeg: number;
  azimuthDeg: number;
  isNight: boolean;
}

/**
 * Exact Faridpur (23.618° N, 89.842° E) solar vector mapped into Three.js coordinates:
 * +X = East, +Y = Up, -Z = North, +Z = South.
 */
export function computeFaridpurSun(season: SeasonId, hourLocal: number, radius = 140): SolarVector {
  const doy = SEASON_DOY[season];
  const rad = Math.PI / 180;
  const lat = LAT_DEG * rad;
  const decl = -23.44 * rad * Math.cos(((2 * Math.PI) / 365) * (doy + 10));
  const b = ((2 * Math.PI) / 365) * (doy - 81);
  const eotMin = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const lstm = 15 * TZ_UTC;
  const solarTime = hourLocal + (4 * (LON_DEG - lstm) + eotMin) / 60;
  const hra = (solarTime - 12) * 15 * rad;

  const sinAlt = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(hra);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const cosAlt = Math.max(0.0001, Math.cos(alt));
  const cosAz = (Math.sin(decl) - Math.sin(alt) * Math.sin(lat)) / (cosAlt * Math.cos(lat));
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (hra > 0) az = 2 * Math.PI - az; // afternoon -> West

  const altDeg = alt / rad;
  const azDeg = az / rad;
  const clampedAlt = Math.max(alt, 0.04); // keep sky shader clean near horizon
  const horiz = Math.cos(clampedAlt) * radius;
  const x = Math.sin(az) * horiz;      // +X East, -X West
  const y = Math.sin(clampedAlt) * radius;
  const z = -Math.cos(az) * horiz;     // -Z North, +Z South

  return {
    x,
    y,
    z,
    altitudeDeg: altDeg,
    azimuthDeg: azDeg,
    isNight: altDeg < 1.5,
  };
}
