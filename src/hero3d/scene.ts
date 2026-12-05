import { createContext, useContext, type RefObject } from 'react';
import type { FrameState } from './frame';
import type { Lighting } from './lighting';
import type { SamplerStyle } from './style';

/** What every part of the unit needs: its style, the light, and this frame's state. */
export interface SceneInfo {
  style: SamplerStyle;
  lighting: Lighting;
  frameRef: RefObject<FrameState>;
}

export const SceneContext = createContext<SceneInfo | null>(null);

export function useScene(): SceneInfo {
  const scene = useContext(SceneContext);
  if (!scene) throw new Error('useScene must be used inside <SceneContext>');
  return scene;
}
