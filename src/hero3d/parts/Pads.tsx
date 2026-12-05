import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STEMS } from '../../demo/catalog';
import { padKey, type PadState } from '../frame';
import { LAYOUT } from '../layout';
import { useScene } from '../scene';
import { L, TOP, X, Z } from '../units';
import { RoundedBox } from './shapes';

const PAD_Y = TOP + 0.1;

/** The pad well and the song x stem grid of rubber pads; lit pads pulse on the beat. */
export function Pads() {
  const { style, lighting, frameRef } = useScene();
  const p = LAYOUT.pads;
  const w = LAYOUT.well;
  const geometry = useMemo(() => new RoundedBoxGeometry(L(p.w), 0.11, L(p.h), 5, 0.03), [p.w, p.h]);
  const cells = useMemo(() => Array.from({ length: p.rows }, (_, row) => STEMS.map((_, col) => ({ row, col, key: padKey(row, col) }))).flat(), [p.rows]);
  const meshes = useRef<THREE.Mesh[]>([]);
  const shown = useRef<(PadState | 'off')[]>([]);

  useFrame(() => {
    const { lit, hit } = frameRef.current;
    cells.forEach((cell, i) => {
      const mesh = meshes.current[i];
      if (!mesh) return;
      const material = mesh.material as THREE.MeshPhysicalMaterial;
      const state = lit.get(cell.key) ?? 'off';
      if (shown.current[i] !== state) {
        shown.current[i] = state;
        material.color.set(state === 'on' ? style.colors.padOn : state === 'queued' ? style.colors.padQueued : style.colors.padFace);
      }
      const on = state === 'on';
      material.emissiveIntensity = on ? lighting.padGlow + 0.3 * hit : 0;
      mesh.position.y = PAD_Y - (on ? 0.025 * hit * hit : 0);
    });
  });

  return (
    <>
      <RoundedBox size={[L(w.w), 0.045, L(w.h)]} position={[X(w.x + w.w / 2), TOP + 0.0225, Z(w.y + w.h / 2)]}>
        <meshStandardMaterial color={style.colors.well} roughness={0.85} />
      </RoundedBox>
      {cells.map((cell, i) => (
        <mesh key={cell.key} ref={(m) => { if (m) meshes.current[i] = m; }} geometry={geometry} castShadow receiveShadow
          position={[X(p.x0 + cell.col * p.stepX + p.w / 2), PAD_Y, Z(p.y0 + cell.row * p.stepY + p.h / 2)]}>
          <meshPhysicalMaterial color={style.colors.padFace} emissive={style.colors.padOn} emissiveIntensity={0}
            roughness={0.78} sheen={0.5} sheenRoughness={0.7} sheenColor="#888888" />
        </mesh>
      ))}
    </>
  );
}
