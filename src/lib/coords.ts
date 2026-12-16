/**
 * World-space coordinate helper (1 Three.js unit = 1 architectural foot).
 * Plot: x in [0, 24.333] (West -> East), y in [0, 55.667] (North lane -> South rear).
 * Three.js mapping:
 *   +X = East, -X = West
 *   +Y = Up (elevation ft)
 *   -Z = North (8'-0" lane), +Z = South (garden / pool / SSE breeze)
 * Note: Looking from North street (-Z) toward South (+Z):
 *   Screen LEFT  = +X = EAST (xE = 22.66)
 *   Screen RIGHT = -X = WEST (xW = 2.00)
 */
export const PLOT_CENTER_X = 12.167;
export const PLOT_CENTER_Y = 27.0;
export const PLINTH_Y = 3.0;

export const wx = (xFt: number): number => xFt - PLOT_CENTER_X;
export const wz = (yFt: number): number => yFt - PLOT_CENTER_Y;
