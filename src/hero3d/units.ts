// App pixels (see layout.ts) to three.js world units. The unit's face is the
// app's jam screen, 2000 x 1250 px, centred on the origin.
import { SCREEN } from './layout';

export const S = 0.0045;
export const W = SCREEN.w * S;
export const D = SCREEN.h * S;
export const X = (px: number) => (px - SCREEN.w / 2) * S;
export const Z = (py: number) => (py - SCREEN.h / 2) * S;
export const L = (px: number) => px * S;

export const TOP = 0.25; // height of the face plate
export const FLOOR = -0.25; // the chassis stands on the floor
export const CHASSIS = { w: W + 0.26, h: 0.5, d: D + 0.26 };
export const BASE_TILT = { x: 0, y: -0.34 };
