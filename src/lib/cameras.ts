import { CameraPreset } from './types';

/**
 * Curated 35mm Architectural Camera Presets — framed tightly like real architectural photography
 * (hero matches P1's exact East-North street-level upward 35mm angle!).
 */
export const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  hero: {
    label: 'P1 Front Hero',
    pos: [27, 14, -88],
    target: [-0.5, 25.8, -4],
    fov: 44,
  },
  street: {
    label: 'Street & Arch',
    pos: [2, 14.5, -90],
    target: [-0.5, 25.8, -4],
    fov: 44,
  },
  west: {
    label: 'West Main Road',
    pos: [-74, 21, 6],
    target: [-2, 24.5, 2],
    fov: 42,
  },
  lounge: {
    label: "23.5' Open Lounge",
    pos: [23, 25.5, -22],
    target: [-2, 22, -6],
    fov: 46,
  },
  stairs: {
    label: 'Ribbon Staircase',
    pos: [33, 27, 4],
    target: [4, 24, 2],
    fov: 44,
  },
  dollhouse: {
    label: '2F Dollhouse',
    pos: [-24, 72, -26],
    target: [0, 22, 3],
    fov: 38,
  },
  roof: {
    label: 'Pool & Solar',
    pos: [-40, 64, 40],
    target: [0, 39, 7],
    fov: 40,
  },
  aerial: {
    label: 'Aerial Context',
    pos: [-66, 48, -68],
    target: [-4, 20, 2],
    fov: 40,
  },
};
