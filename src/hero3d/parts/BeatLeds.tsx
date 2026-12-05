import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type * as THREE from 'three';
import { LAYOUT } from '../layout';
import { useScene } from '../scene';
import { L, TOP, X, Z } from '../units';

/** One LED per beat of the bar; the current beat lights and fades. */
export function BeatLeds() {
  const { style, frameRef } = useScene();
  const materials = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const { xs, y, r } = LAYOUT.beatLeds;

  useFrame(() => {
    const { beat, phase } = frameRef.current;
    materials.current.forEach((m, i) => {
      m.emissiveIntensity = beat % xs.length === i ? 2.5 * (1 - phase * 0.5) : 0;
    });
  });

  return xs.map((px, i) => (
    <group key={px} position={[X(px), TOP, Z(y)]}>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[L(r + 4), L(r + 4), 0.02, 32]} />
        <meshStandardMaterial color="#1b1c1d" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.02, 0]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[L(r), 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial ref={(m) => { if (m) materials.current[i] = m; }}
          color={style.colors.ledOff} emissive={style.colors.ledOn} emissiveIntensity={0} roughness={0.2} clearcoat={1} />
      </mesh>
    </group>
  ));
}
