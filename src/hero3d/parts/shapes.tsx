import { useMemo, type ReactNode, type Ref } from 'react';
import type * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Vec3 = [number, number, number];

/** A box with rounded edges that casts and receives shadows. */
export function RoundedBox({ size, radius = 0.02, position, meshRef, children }: {
  size: Vec3; radius?: number; position?: Vec3; meshRef?: Ref<THREE.Mesh>; children: ReactNode;
}) {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, h / 2 - 0.001)), [w, h, d, radius]);
  return (
    <mesh ref={meshRef} geometry={geometry} position={position} castShadow receiveShadow>
      {children}
    </mesh>
  );
}

/** A flat rectangle lying face up (for printed parts, labels, the LCD glass). */
export function Flat({ size, position, turn = 0, renderOrder = 0, meshRef, children }: {
  size: [number, number]; position: Vec3; turn?: number; renderOrder?: number; meshRef?: Ref<THREE.Mesh>; children: ReactNode;
}) {
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, turn]} position={position} renderOrder={renderOrder} receiveShadow>
      <planeGeometry args={size} />
      {children}
    </mesh>
  );
}
