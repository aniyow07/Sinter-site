import * as THREE from 'three';

export type Draw = (g: CanvasRenderingContext2D, width: number, height: number) => void;

export interface CanvasTexture extends THREE.CanvasTexture {
  /** Draws the texture again (e.g. when the LCD's text changes). */
  redraw(): void;
}

/** A texture drawn on a 2D canvas; keeps its draw function for redraws. */
export function canvasTexture(width: number, height: number, draw: Draw): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas) as CanvasTexture;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.redraw = () => {
    draw(g, width, height);
    texture.needsUpdate = true;
  };
  texture.redraw();
  return texture;
}

/** Repeatable pseudo-random numbers in 0..1 (mulberry32), so textures come out the same every time. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Vertical brushed-metal streaks over a base colour, like the app's panel. */
export function paintBrushed(g: CanvasRenderingContext2D, width: number, height: number, base: string): void {
  const random = seededRandom(7);
  g.fillStyle = base;
  g.fillRect(0, 0, width, height);
  for (let i = 0; i < width * 1.4; i++) {
    const alpha = 0.035 * random();
    g.fillStyle = random() < 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    g.fillRect(random() * width, 0, 0.6 + random() * 1.2, height);
  }
}
