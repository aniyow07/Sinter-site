// The three small drawings in "How it works": split, lock, jam. Plain SVG in
// the sampler's own colours (dark well, rubber lanes, one lit orange).

import type { ReactNode } from 'react';

const ON = 'var(--pad-on)';
const ON_EDGE = 'var(--pad-on-edge)';
const LANE = '#26292b';
const LANE_ON = '#3a2418';
const WAVE = '#6f7578';
const WAVE_HI = '#a7acad';
const LABEL = '#8f9494';

/** Deterministic noise in 0..1, so the drawings are the same on every load. */
function noise(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Shape = (t: number, r: () => number) => number;

/** A waveform as bars mirrored around y. */
function Wave({ x, y, w, h, seed, shape, fill, bars }: { x: number; y: number; w: number; h: number; seed: number; shape: Shape; fill: string; bars: number }) {
  const r = noise(seed);
  const step = w / bars;
  return (
    <g fill={fill}>
      {Array.from({ length: bars }, (_, i) => {
        const a = (Math.max(0.08, shape(i / bars, r)) * h) / 2;
        return <rect key={i} x={x + i * step} y={y - a} width={step * 0.55} height={2 * a} />;
      })}
    </g>
  );
}

function Label({ x, y, children, fill = LABEL, anchor = 'start' }: { x: number; y: number; children: ReactNode; fill?: string; anchor?: 'start' | 'middle' }) {
  return <text x={x} y={y} fill={fill} fontFamily="var(--font-ui)" fontSize="13" textAnchor={anchor}>{children}</text>;
}

const LANES: { name: string; shape: Shape }[] = [
  { name: 'Vocals', shape: (t, r) => (Math.sin(t * 9) > -0.2 ? 0.3 + 0.7 * r() : 0.05) },
  { name: 'Drums', shape: (t, r) => ((t * 32) % 1 < 0.3 ? 0.95 : 0.25 * r()) },
  { name: 'Bass', shape: (t, r) => 0.45 + 0.2 * Math.sin(t * 20) + 0.1 * r() },
  { name: 'Other', shape: (_t, r) => 0.25 + 0.45 * r() },
];

export function SplitDrawing() {
  return (
    <svg viewBox="0 0 360 230" role="img" aria-label="One song split into vocals, drums, bass and other">
      <rect width="118" height="26" fill="var(--tape)" />
      <text x="10" y="18" fontFamily="var(--font-tape)" fontSize="13" fill="var(--tape-ink)">Blue Hour</text>
      <Wave x={130} y={13} w={230} h={22} seed={7} shape={(_t, r) => 0.5 + 0.5 * r()} fill={WAVE_HI} bars={56} />
      {LANES.map((lane, i) => {
        const y = 66 + i * 42;
        const lit = i === 1;
        return (
          <g key={lane.name}>
            <rect y={y - 16} width="360" height="32" rx="3" fill={lit ? LANE_ON : LANE} />
            <Label x={10} y={y + 4} fill={lit ? ON : '#aeb2b2'}>{lane.name}</Label>
            <Wave x={72} y={y} w={280} h={22} seed={11 + i} shape={lane.shape} fill={lit ? ON : WAVE} bars={70} />
          </g>
        );
      })}
    </svg>
  );
}

/** Beat ticks along a lane; every fourth (the bar line) is taller. */
function Beats({ x0, y, step, fill }: { x0: number; y: number; step: number; fill: string }) {
  const ticks = [];
  for (let i = 0; x0 + i * step < 356; i++) {
    const bar = i % 4 === 0;
    ticks.push(<rect key={i} x={x0 + i * step} y={y - (bar ? 11 : 6)} width="3" height={bar ? 22 : 12} />);
  }
  return <g fill={fill}>{ticks}</g>;
}

export function LockDrawing() {
  return (
    <svg viewBox="0 0 360 230" role="img" aria-label="Two songs at different tempos, then lined up on one bar grid">
      <Label x={0} y={12}>Before</Label>
      <rect y="22" width="360" height="26" rx="3" fill={LANE} />
      <Beats x0={10} y={35} step={21} fill={WAVE} />
      <rect y="54" width="360" height="26" rx="3" fill={LANE} />
      <Beats x0={24} y={67} step={26} fill={WAVE_HI} />
      <Label x={0} y={118}>After: one tempo, bar 1 together</Label>
      {[0, 1, 2, 3].map((b) => (
        <g key={b}>
          <rect x={10 + b * 88} y="128" width="1" height="92" fill="#3a3f41" />
          <Label x={14 + b * 88} y={140} fill="#6d7272">{b + 1}</Label>
        </g>
      ))}
      <rect y="146" width="360" height="26" rx="3" fill={LANE} />
      <Beats x0={10} y={159} step={22} fill={WAVE} />
      <rect y="178" width="360" height="26" rx="3" fill={LANE_ON} />
      <Beats x0={10} y={191} step={22} fill={ON} />
    </svg>
  );
}

const LIT = new Set(['0,0', '1,2', '2,1']);

export function JamDrawing() {
  return (
    <svg viewBox="0 0 280 230" role="img" aria-label="A grid of pads, three of them playing">
      {['Voc', 'Dru', 'Bas', 'Oth'].map((n, c) => <Label key={n} x={58 + c * 64} y={12} anchor="middle">{n}</Label>)}
      {['A', 'B', 'C'].map((n, row) => <Label key={n} x={14} y={61 + row * 66} anchor="middle">{n}</Label>)}
      {[0, 1, 2].flatMap((row) => [0, 1, 2, 3].map((c) => {
        const on = LIT.has(`${row},${c}`);
        const x = 32 + c * 64;
        const y = 24 + row * 66;
        return (
          <g key={`${row},${c}`}>
            <rect x={x} y={y + 4} width="56" height="56" rx="3" fill={on ? ON_EDGE : '#1f2223'} />
            <rect x={x} y={y} width="56" height="56" rx="3" fill={on ? ON : 'var(--pad-face)'} />
          </g>
        );
      }))}
    </svg>
  );
}
