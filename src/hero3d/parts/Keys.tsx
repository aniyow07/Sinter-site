import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { SECTIONS } from '../../demo/catalog';
import { LAYOUT } from '../layout';
import { useScene } from '../scene';
import { font } from '../style';
import { canvasTexture } from '../textures';
import { L, TOP, X, Z } from '../units';
import { Flat, RoundedBox } from './shapes';

type KeyKind = 'light' | 'dark' | 'red';
const KEY_HEIGHT = 0.13;

function Keycap({ label, x0, x1, y0, y1, kind = 'light' }: { label: string; x0: number; x1: number; y0: number; y1: number; kind?: KeyKind }) {
  const { style } = useScene();
  const c = style.colors;
  const texture = useMemo(() => canvasTexture(Math.round((x1 - x0) * 3), Math.round((y1 - y0) * 3), (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = kind === 'dark' ? c.keyFace : kind === 'red' ? c.keyRed : c.keyText;
    g.font = font(style, 'ui', (kind === 'dark' ? 40 : 34) * 3);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, w / 2, h / 2 + 4, w * 0.9);
  }), [style, c, label, kind, x0, x1, y0, y1]);
  const cx = X((x0 + x1) / 2);
  const cz = Z((y0 + y1) / 2);
  return (
    <>
      <RoundedBox size={[L(x1 - x0), KEY_HEIGHT, L(y1 - y0)]} radius={0.035} position={[cx, TOP + KEY_HEIGHT / 2, cz]}>
        <meshStandardMaterial color={kind === 'dark' ? c.keyDark : c.keyFace} roughness={kind === 'dark' ? 0.5 : 0.55} />
      </RoundedBox>
      <Flat size={[L(x1 - x0) - 0.04, L(y1 - y0) - 0.04]} position={[cx, TOP + KEY_HEIGHT + 0.001, cz]}>
        <meshStandardMaterial map={texture} transparent roughness={0.6} />
      </Flat>
    </>
  );
}

/** Effect keys, section keys with their LEDs, and the side keys. */
export function Keys() {
  const { style, frameRef } = useScene();
  const leds = useRef<THREE.MeshStandardMaterial[]>([]);
  const fx = LAYOUT.fxKeys;
  const sk = LAYOUT.sectionKeys;

  useFrame(() => {
    leds.current.forEach((m, i) => { m.emissiveIntensity = i === frameRef.current.section ? 0.9 : 0; });
  });

  return (
    <>
      {['1 Stutter', '2 Gate', '3 Tape stop'].map((label, i) => (
        <Keycap key={label} label={label} x0={fx.spans[i][0]} x1={fx.spans[i][1]} y0={fx.y0} y1={fx.y1} />
      ))}
      {SECTIONS.map(({ name: label }, i) => (
        <Keycap key={label} label={label} x0={sk.spans[i][0]} x1={sk.spans[i][1]} y0={sk.y0} y1={sk.y1} />
      ))}
      {LAYOUT.sideKeys.map((k) => (
        <Keycap key={k.label} label={k.label} x0={k.x0} x1={k.x1} y0={sk.y0} y1={sk.y1} kind={'kind' in k ? k.kind : 'light'} />
      ))}
      {sk.spans.map(([x0, x1], i) => (
        <RoundedBox key={x0} size={[L(36), 0.03, L(13)]} radius={0.012} position={[X((x0 + x1) / 2), TOP + 0.015, Z(sk.ledY)]}>
          <meshStandardMaterial ref={(m) => { if (m) leds.current[i] = m; }}
            color={style.colors.ledOff} emissive={style.colors.ledOn} emissiveIntensity={0} roughness={0.3} />
        </RoundedBox>
      ))}
    </>
  );
}
