import { CameraPreset } from './types';

export const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  hero: {
    label: 'P1 Front Hero',
    pos: [35, 22, -116],
    target: [0, 25.5, -2],
    fov: 40,
  },
  street: {
    label: 'Street & Arch',
    pos: [0, 19, -114],
    target: [0, 25.5, -2],
    fov: 40,
  },
  west: {
    label: 'West Main Road',
    pos: [-82, 23, 6],
    target: [-2, 25, 2],
    fov: 40,
  },
  lounge: {
    label: "23.5' Open Lounge",
    pos: [24, 26, -22],
    target: [-2, 22, -6],
    fov: 46,
  },
  stairs: {
    label: 'Ribbon Staircase',
    pos: [34, 27, 4],
    target: [4, 24, 2],
    fov: 44,
  },
  dollhouse: {
    label: '2F Dollhouse',
    pos: [-36, 62, -44],
    target: [0, 24, 2],
    fov: 40,
  },
  roof: {
    label: 'Pool & Solar',
    pos: [-40, 66, 40],
    target: [0, 39, 7],
    fov: 40,
  },
  aerial: {
    label: 'Aerial Context',
    pos: [-68, 50, -72],
    target: [-4, 20, 2],
    fov: 40,
  },
};
