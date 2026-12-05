// What the unit shows on a given frame: the demo's mix while it plays,
// otherwise a short idle routine so the hero is never static. Its rows are
// the songs chosen in the demo, in the same order.
import { DEMO } from '../demo/catalog';
import { lcdPartLine, type JamStore } from '../demo/jamStore';
import type { Transport } from '../lib/transport';

export type PadState = 'on' | 'queued';

export interface FrameState {
  beat: number;
  /** 0..1 through the beat */
  phase: number;
  /** 1 on the beat, falling to 0 shortly after (0 with reduced motion) */
  hit: number;
  section: number;
  volumes: readonly number[];
  /** pad state by "row,col" */
  lit: ReadonlyMap<string, PadState>;
  lcd: readonly [title: string, part: string];
}

type IdleStep = { pads: [row: number, col: number, state: PadState][]; focus: { row: number; stem: number } };

// A 4-step loop, one change every 2 bars.
const IDLE_STEPS: IdleStep[] = [
  { pads: [[0, 0, 'on'], [2, 1, 'on'], [1, 2, 'on'], [3, 3, 'queued']], focus: { row: 3, stem: 3 } },
  { pads: [[0, 0, 'on'], [2, 1, 'on'], [1, 2, 'on'], [3, 3, 'on']], focus: { row: 3, stem: 3 } },
  { pads: [[2, 0, 'on'], [3, 1, 'on'], [1, 2, 'on'], [3, 3, 'on']], focus: { row: 2, stem: 0 } },
  { pads: [[2, 0, 'on'], [3, 1, 'on'], [1, 2, 'on'], [0, 0, 'queued'], [2, 1, 'queued']], focus: { row: 0, stem: 0 } },
];
const IDLE_SECTION = 0;
const IDLE_VOLUMES = [0.85, 0.75, 0.6, 0.68];
const IDLE_TITLE = DEMO.title;
const BEATS_PER_STEP = 8;

const key = (row: number, col: number) => `${row},${col}`;

export function computeFrame(jam: JamStore, transport: Transport, idleSeconds: number, still: boolean): FrameState {
  const state = jam.get();
  const pos = transport.position();
  if (pos) {
    const lit = new Map<string, PadState>();
    state.active.forEach((song, stem) => {
      const row = song === null ? -1 : state.songs.indexOf(song);
      if (row >= 0) lit.set(key(row, stem), 'on');
    });
    return {
      beat: pos.beat, phase: pos.phase, hit: still ? 0 : Math.max(0, 1 - pos.phase * 2.5),
      section: state.section, volumes: state.volumes, lit, lcd: [DEMO.title, lcdPartLine(state)],
    };
  }
  const beats = (idleSeconds * DEMO.bpm) / 60;
  const beat = Math.floor(beats);
  const phase = beats - beat;
  const step = IDLE_STEPS[Math.floor(beat / BEATS_PER_STEP) % IDLE_STEPS.length];
  // rows without a song (fewer than four chosen) stay dark
  const filled = (row: number) => row < state.songs.length;
  const focusRow = filled(step.focus.row) ? step.focus.row : 0;
  return {
    beat, phase, hit: still ? 0 : Math.max(0, 1 - phase * 2.5),
    section: IDLE_SECTION, volumes: IDLE_VOLUMES,
    lit: new Map(step.pads.filter(([r]) => filled(r)).map(([r, c, s]) => [key(r, c), s])),
    lcd: [IDLE_TITLE, state.songs.length > 0
      ? lcdPartLine({ focus: { song: state.songs[focusRow], stem: step.focus.stem }, section: IDLE_SECTION })
      : 'Choose the songs'],
  };
}

export const padKey = key;
