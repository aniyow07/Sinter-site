import type { Look } from '../look/look';

/** Light and floor for each page look. */
export interface Lighting {
  spot: number;
  ambient: number;
  environment: number;
  /** opacity of the unit's shadow on the floor */
  shadow: number;
  /** warm pool of light under the unit */
  pool: boolean;
  lcdGlow: number;
  /** emissive level of a lit pad between beats */
  padGlow: number;
}

export const LIGHTING: Record<Look, Lighting> = {
  light: { spot: 300, ambient: 0.45, environment: 0.45, shadow: 0.22, pool: false, lcdGlow: 0.35, padGlow: 0.15 },
  dark: { spot: 420, ambient: 0.05, environment: 0.25, shadow: 0.55, pool: true, lcdGlow: 0.9, padGlow: 0.4 },
};
