import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { STEMS } from '../../demo/catalog';
import { LAYOUT } from '../layout';
import { useScene } from '../scene';
import { canvasTexture } from '../textures';
import { L, TOP, X, Z } from '../units';
import { Flat, RoundedBox } from './shapes';

const f = LAYOUT.faders;
/** world z of a fader cap for a level 0..1 (1 = top of the slot) */
const capZ = (level: number) => Z(f.top + f.capH / 2 + (1 - level) * (f.h - f.capH));

/** One volume fader per stem; caps follow the mix. */
export function Faders() {
  const { style, frameRef } = useScene();
  const caps = useRef<THREE.Group[]>([]);
  const line = useMemo(() => canvasTexture(64, 96, (g) => {
    g.clearRect(0, 0, 64, 96);
    g.fillStyle = '#f4f4f2';
    g.fillRect(0, 42, 64, 10);
  }), []);

  useFrame(() => {
    caps.current.forEach((cap, i) => { cap.position.z = capZ(frameRef.current.volumes[i] ?? 0); });
  });

  return STEMS.map((stem, i) => {
    const x = X(f.x0 + i * f.step);
    return (
      <group key={stem.id}>
        <RoundedBox size={[L(10), 0.012, L(f.h)]} radius={0.004} position={[x, TOP + 0.006, Z(f.top + f.h / 2)]}>
          <meshStandardMaterial color="#0e0f10" roughness={0.9} />
        </RoundedBox>
        <group ref={(g) => { if (g) caps.current[i] = g; }} position={[x, 0, capZ(0.8)]}>
          <RoundedBox size={[L(f.capW), 0.24, L(f.capH)]} position={[0, TOP + 0.12, 0]}>
            <meshStandardMaterial color={style.colors.faderCap} roughness={0.45} metalness={0.2} />
          </RoundedBox>
          <Flat size={[L(f.capW - 2), L(f.capH - 2)]} position={[0, TOP + 0.241, 0]}>
            <meshStandardMaterial map={line} transparent roughness={0.6} />
          </Flat>
        </group>
      </group>
    );
  });
}
